import React from "react";
import type { ChatContentComposerStopProps } from "../../../types/ChatContent/Composer/Stop";
import { useAuiContext } from "../../Context";

/**
 * Composer 停止按钮
 * 任务执行中调用 aui.stop()：保留已产出内容，把这一轮标记为 stopped。
 */
export default function ChatContentComposerStop(props: ChatContentComposerStopProps) {
    const { aui, store } = useAuiContext();
    const isExecuting = store((s) => s.isExecuting);

    const { className, children, ...rest } = props;
    const disabled = rest.disabled || !isExecuting;
    return (
        <button
            type="button"
            {...rest}
            disabled={disabled}
            data-disabled={disabled || undefined}
            className={["aui-composer-stop", className].filter(Boolean).join(" ")}
            onClick={(e) => {
                e.preventDefault();
                if (aui.isExecuting) aui.stop();
                props.onClick?.(e);
            }}
        >
            {children ?? "停止"}
        </button>
    );
}

ChatContentComposerStop.displayName = "ChatContent.Composer.Stop";
