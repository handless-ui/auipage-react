import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { AuiContext } from "../../src/Context";
import { createAuiStore } from "../../src/store";
import Input from "../../src/ChatContent/Composer/Input";

afterEach(cleanup);

describe("Composer.Input 事件转发", () => {
    it("先写 store，再调用用户 onChange", () => {
        const store = createAuiStore();
        const onChange = vi.fn();
        const { container } = render(
            <AuiContext.Provider value={{ store, aui: { isExecuting: false } as any }}>
                <Input onChange={onChange} placeholder="说点什么" />
            </AuiContext.Provider>
        );

        const textarea = container.querySelector("textarea")!;
        fireEvent.change(textarea, { target: { value: "你好" } });

        expect(store.getState().composerValue).toBe("你好");
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(textarea.placeholder).toBe("说点什么");
    });

    it("Ctrl+Enter 发送，并照样转发用户 onKeyDown", () => {
        const store = createAuiStore();
        store.setState({ composerValue: "发送内容" });
        const onKeyDown = vi.fn();
        const send = vi.fn().mockResolvedValue(undefined);

        const { container } = render(
            <AuiContext.Provider value={{ store, aui: { isExecuting: false, sendMessage: send } as any }}>
                <Input onKeyDown={onKeyDown} />
            </AuiContext.Provider>
        );

        fireEvent.keyDown(container.querySelector("textarea")!, {
            key: "Enter",
            ctrlKey: true,
        });

        expect(send).toHaveBeenCalledWith({
            role: "user",
            content: [{ type: "text", text: "发送内容" }],
        });
        expect(store.getState().composerValue).toBe("");
        expect(onKeyDown).toHaveBeenCalledTimes(1);
    });
});
