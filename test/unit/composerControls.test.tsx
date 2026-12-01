import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { AuiContext } from "../../src/Context";
import { createAuiStore } from "../../src/store";
import * as ChatContent from "../../src/ChatContent";

afterEach(cleanup);

function mountControl(
    Control: React.ComponentType<any>,
    executing: boolean,
    aui: Record<string, unknown>,
    onClick?: () => void
) {
    const store = createAuiStore();
    store.setState({ isExecuting: executing });
    return render(
        <AuiContext.Provider value={{ store, aui: aui as any }}>
            <Control onClick={onClick}>操作</Control>
        </AuiContext.Provider>
    );
}

describe("Composer.Stop / Composer.Cancel", () => {
    it("Stop 执行中调用 aui.stop，并只转发一次用户 onClick", () => {
        const stop = vi.fn(() => true);
        const onClick = vi.fn();
        const { container } = mountControl(
            ChatContent.Composer.Stop,
            true,
            { isExecuting: true, stop },
            onClick
        );

        const button = container.querySelector("button")!;
        fireEvent.click(button);

        expect(stop).toHaveBeenCalledTimes(1);
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(button.className).toContain("aui-composer-stop");
        expect(button.disabled).toBe(false);
    });

    it("Cancel 执行中调用 aui.cancel，并只转发一次用户 onClick", () => {
        const cancel = vi.fn(() => true);
        const onClick = vi.fn();
        const { container } = mountControl(
            ChatContent.Composer.Cancel,
            true,
            { isExecuting: true, cancel },
            onClick
        );

        const button = container.querySelector("button")!;
        fireEvent.click(button);

        expect(cancel).toHaveBeenCalledTimes(1);
        expect(onClick).toHaveBeenCalledTimes(1);
        expect(button.className).toContain("aui-composer-cancel");
        expect(button.disabled).toBe(false);
    });

    it("非执行中两个按钮都禁用，且不调用 aui", () => {
        const stop = vi.fn(() => true);
        const cancel = vi.fn(() => true);
        const first = mountControl(ChatContent.Composer.Stop, false, { isExecuting: false, stop });
        const second = mountControl(ChatContent.Composer.Cancel, false, { isExecuting: false, cancel });

        const stopButton = first.container.querySelector("button")!;
        const cancelButton = second.container.querySelector("button")!;
        fireEvent.click(stopButton);
        fireEvent.click(cancelButton);

        expect(stopButton.disabled).toBe(true);
        expect(cancelButton.disabled).toBe(true);
        expect(stop).not.toHaveBeenCalled();
        expect(cancel).not.toHaveBeenCalled();
    });
});
