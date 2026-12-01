import { describe, expect, it, vi } from "vitest";
import { createAuiStore } from "../../src/store";
import { makeThreadListRuntime, toThreadItem } from "../../src/runtime/threadList";
import { makeChatContentRuntime, toChatContentPart } from "../../src/runtime/chatContent";
import { beginTask, finishTask, textOf } from "../../src/runtime/taskLifecycle";
import { sendMessage } from "../../src/ChatContent/Composer/sendMessage";

describe("ThreadListRuntime 契约归一化", () => {
    it("只给 threadId 时也能变成可点击的普通会话", () => {
        expect(toThreadItem({ threadId: "t-1" })).toEqual({
            threadId: "t-1",
            title: undefined,
            status: "regular",
        });
    });

    it("同时识别 archived 布尔和 status=archived", () => {
        const store = createAuiStore();
        const runtime = makeThreadListRuntime(store);
        runtime.init([
            { threadId: "a" },
            { threadId: "b", title: "已经归档", archived: true },
            { threadId: "c", title: "旧字段", status: "archived" },
        ] as any);

        expect(store.getState().threads).toEqual([
            { threadId: "a", title: undefined, status: "regular" },
            { threadId: "b", title: "已经归档", status: "archived" },
            { threadId: "c", title: "旧字段", status: "archived" },
        ]);
    });

    it("append 走同一套归一化，且新会话排在最前", () => {
        const store = createAuiStore();
        const runtime = makeThreadListRuntime(store);
        runtime.append({ threadId: "old", title: "旧会话" } as any);
        runtime.append({ threadId: "new", archived: true } as any);
        runtime.append({ threadId: "newer", status: "archived" } as any);

        expect(store.getState().threads.map((t) => [t.threadId, t.status])).toEqual([
            ["newer", "archived"],
            ["new", "archived"],
            ["old", "regular"],
        ]);
    });
});

describe("历史 tool-call 归一化", () => {
    it("缺少 id 时按位置生成稳定且互不相同的 id", () => {
        const raw = { type: "tool-call", name: "getWeather", args: { city: "南京" }, status: "success", result: "晴" };
        const first = toChatContentPart(raw, {}, "0-0");
        const second = toChatContentPart(raw, {}, "0-1");

        expect(first).toMatchObject({ id: "getWeather-0-0", args: { city: "南京" } });
        expect(second).toMatchObject({ id: "getWeather-0-1", args: { city: "南京" } });
        expect((first as any).id).not.toBe((second as any).id);
    });

    it("args 缺省时补成空对象", () => {
        const part = toChatContentPart({ type: "tool-call", name: "noArgs" }, {}, "1-0");
        expect((part as any).args).toEqual({});
    });

    it("历史 init 会过滤 loading 且给每条消息稳定 id", () => {
        const store = createAuiStore();
        const runtime = makeChatContentRuntime(store);

        runtime.init([
            { role: "user", content: [{ type: "text", text: "你好" }] },
            { role: "assistant", content: [{ type: "loading", text: "思考中" }] },
            { role: "assistant", content: [{ type: "text", text: "在的" }] },
        ] as any[]);

        const messages = store.getState().messages;
        expect(messages).toHaveLength(2);
        expect(messages[0].id).toBe("init-0");
        expect(messages[1].id).toBe("init-2");
        expect(messages[1].parts).toEqual([{ type: "text", text: "在的" }]);
    });
});

describe("实时工具句柄透传", () => {
    it("render 工具进入 executing 时把 taskId / stop / cancel 写进 part", async () => {
        const store = createAuiStore();
        const render = () => null;
        const stop = vi.fn(() => true);
        const cancel = vi.fn(() => true);
        const runtime = makeChatContentRuntime(store, [
            { description: { function: { name: "ask" } }, render } as any,
        ]);

        const stream: any = runtime.append("assistant", {
            type: "tool-call",
            id: "call-1",
            name: "ask",
            args: { q: "?" },
        });
        const waiting = stream({
            render,
            taskId: "task-9",
            stop,
            cancel,
            status: "success",
            result: "ok",
        });

        const part: any = store.getState().messages[0].parts[0];
        expect(part).toMatchObject({
            phase: "executing",
            taskId: "task-9",
            status: "success",
            result: "ok",
            render,
        });
        expect(part.stop).toBe(stop);
        expect(part.cancel).toBe(cancel);

        part.call("用户选择");
        await expect(waiting).resolves.toBe("用户选择");
    });
});

describe("task 四态落到 store", () => {
    it("beginTask 记录消息快照；complete / stopped / error 各自更新状态", () => {
        const store = createAuiStore();
        store.setState({
            messages: [
                { id: "m1", role: "user", parts: [{ type: "text", text: "你好" }] },
            ],
        } as any);

        const start = beginTask(store);
        expect(start).toBe(1);
        expect(store.getState()).toMatchObject({ isExecuting: true, taskStatus: "running", error: null });

        finishTask(store, {
            taskId: "t",
            threadId: "th",
            message: { role: "user", content: [{ type: "text", text: "你好" }] },
            status: "complete",
        } as any, start);
        expect(store.getState()).toMatchObject({
            isExecuting: false,
            taskStatus: "complete",
            error: null,
        });
        expect(store.getState().messages).toHaveLength(1);

        finishTask(store, { status: "stopped", by: "user" } as any, start);
        expect(store.getState()).toMatchObject({ taskStatus: "stopped", endBy: "user" });

        finishTask(store, { status: "error", by: "tool" } as any, start);
        expect(store.getState()).toMatchObject({
            taskStatus: "error",
            endBy: "tool",
            error: "任务执行失败",
        });
    });

    it("cancelled 回滚到快照、还原原文并保留已有输入", () => {
        const store = createAuiStore();
        store.setState({
            messages: [
                { id: "m1", role: "user", parts: [{ type: "text", text: "旧消息" }] },
            ],
            composerValue: "用户后来打的字",
        } as any);

        const start = beginTask(store);
        store.setState({
            messages: [
                ...store.getState().messages,
                { id: "m2", role: "assistant", parts: [{ type: "text", text: "临时回复" }] },
            ],
        } as any);

        finishTask(store, {
            status: "cancelled",
            by: "user",
            message: { role: "user", content: [{ type: "text", text: "原始问题" }] },
        } as any, start);

        expect(store.getState().messages.map((m) => m.id)).toEqual(["m1"]);
        expect(store.getState().composerValue).toBe("用户后来打的字");
        expect(store.getState()).toMatchObject({ taskStatus: "cancelled", isExecuting: false });
    });

    it("取消时输入框为空才回填原文", () => {
        const store = createAuiStore();
        const start = beginTask(store);
        finishTask(store, {
            status: "cancelled",
            message: { role: "user", content: [{ type: "text", text: "原始问题" }] },
        } as any, start);

        expect(store.getState().composerValue).toBe("原始问题");
        expect(textOf({ content: "纯字符串" })).toBe("纯字符串");
    });
});

describe("sendMessage", () => {
    it("空输入 / 执行中都不发送", () => {
        const store = createAuiStore();
        const aui = { isExecuting: false, sendMessage: vi.fn() } as any;
        sendMessage(aui, store);
        expect(aui.sendMessage).not.toHaveBeenCalled();

        store.setState({ composerValue: "hi" });
        aui.isExecuting = true;
        sendMessage(aui, store);
        expect(aui.sendMessage).not.toHaveBeenCalled();
        expect(store.getState().composerValue).toBe("hi");
    });

    it("发送后清空输入；失败时写错误并回填", async () => {
        const store = createAuiStore();
        store.setState({ composerValue: "hi" });
        const aui = {
            isExecuting: false,
            sendMessage: vi.fn().mockRejectedValue(new Error("网络断了")),
        } as any;

        sendMessage(aui, store);
        expect(aui.sendMessage).toHaveBeenCalledWith({
            role: "user",
            content: [{ type: "text", text: "hi" }],
        });
        expect(store.getState().composerValue).toBe("");

        await new Promise((r) => setTimeout(r, 0));
        expect(store.getState()).toMatchObject({
            error: "网络断了",
            composerValue: "hi",
        });
    });

    it("取消字符串不写错误", async () => {
        const store = createAuiStore();
        store.setState({ composerValue: "hi" });
        const aui = {
            isExecuting: false,
            sendMessage: vi.fn().mockRejectedValue("已取消"),
        } as any;

        sendMessage(aui, store);
        await new Promise((r) => setTimeout(r, 0));
        expect(store.getState().error).toBeNull();
    });
});
