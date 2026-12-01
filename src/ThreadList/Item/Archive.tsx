import React from "react";
import type { ThreadListItemArchiveProps } from "../../../types/ThreadList/Item/Archive";
import { useAuiContext } from "../../Context";
import { useThreadListItem } from "../ItemContext";

/**
 * 归档按钮
 * 点击调 aui.archiveThread(threadId)
 */
export default function ThreadListItemArchive(props: ThreadListItemArchiveProps) {
    const { aui, store } = useAuiContext();
    const isExecuting = store((s) => s.isExecuting);
    const { thread } = useThreadListItem();

    const { className, children, ...rest } = props;
    return (
        <button
            type="button"
            {...rest}
            disabled={rest.disabled || isExecuting}
            data-disabled={rest.disabled || isExecuting || undefined}
            className={["aui-item-archive", className].filter(Boolean).join(" ")}
            onClick={(e) => {
                e.preventDefault();
                if (!aui.isExecuting) aui.archiveThread(thread.threadId);
                props.onClick?.(e);
            }}
        >
            {children}
        </button>
    );
}

ThreadListItemArchive.displayName = "ThreadList.Item.Archive";
