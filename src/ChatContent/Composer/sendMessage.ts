import type { AuiPage } from "@auipage/core";
import type { AuiStore } from "../../store";

/**
 * 共享的发送逻辑
 * 1. 从 store 拿到 composerValue 并清空输入框
 * 2. 调 aui.sendMessage 触发流式对话
 * 3. 执行中/错误状态由 Provider 订阅 task:start / task:end 维护
 *
 * 上一个任务未完成时直接忽略，不允许重复发送。
 */
export function sendMessage(aui: AuiPage, store: AuiStore) {
    const text = store.getState().composerValue.trim();

    if (!text || aui.isExecuting) return;

    store.setState({ composerValue: "" });

    aui.sendMessage({
        role: "user",
        content: [{ type: "text", text }],
    })
        .catch((err) => {
            // 取消是正常路径，不当作错误；其余错误写进 store，供界面展示
            if (err === "已取消") return;
            const message =
                typeof err === "string" ? err : (err && err.message) || "发送失败";
            store.setState((s) => ({
                error: message,
                composerValue: s.composerValue || text,
            }));
        });
}
