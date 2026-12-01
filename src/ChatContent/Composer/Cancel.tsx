import React from "react";
import type { ChatContentComposerCancelProps } from "../../../types/ChatContent/Composer/Cancel";
import { useAuiContext } from "../../Context";

/**
 * Composer 取消按钮
 * 任务执行中调用 aui.cancel()：中断底层请求，回滚本轮界面，
 * 并把这一轮标记为 cancelled；sendMessage 会以「已取消」reject。
 */
export default function ChatContentComposerCancel(props: ChatContentComposerCancelProps) {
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
            className={["aui-composer-cancel", className].filter(Boolean).join(" ")}
            onClick={(e) => {
                e.preventDefault();
                if (aui.isExecuting) aui.cancel();
                props.onClick?.(e);
            }}
        >
            {children ?? "取消"}
        </button>
    );
}

ChatContentComposerCancel.displayName = "ChatContent.Composer.Cancel";
