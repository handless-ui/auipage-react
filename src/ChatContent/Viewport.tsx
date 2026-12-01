import React, { useEffect, useRef } from "react";
import type { ChatContentViewportProps } from "../../types/ChatContent/Viewport";
import { useAuiContext } from "../Context";

/**
 * ChatContent 视口容器
 * 默认带自动滚到底：
 * - 订阅 store.contentVersion（文本增量、工具结果、历史初始化都会自增）
 * - 只有用户本来就在底部时才跟随，避免上滑看历史时被强制拉回
 */
export default function ChatContentViewport(props: ChatContentViewportProps) {
    const { store } = useAuiContext();
    const ref = useRef<HTMLDivElement>(null);
    const atBottom = useRef(true);
    const contentVersion = store((s) => s.contentVersion);

    useEffect(() => {
        const el = ref.current;
        if (!el || !atBottom.current) return;
        el.scrollTop = el.scrollHeight;
    }, [contentVersion]);

    const { className, onScroll, ...rest } = props;
    return (
        <div
            ref={ref}
            {...rest}
            onScroll={(e) => {
                const el = e.currentTarget;
                atBottom.current =
                    el.scrollHeight - el.scrollTop - el.clientHeight <= 24;
                onScroll?.(e);
            }}
            className={["aui-chat-content-viewport", className]
                .filter(Boolean)
                .join(" ")}
        />
    );
}

ChatContentViewport.displayName = "ChatContent.Viewport";
