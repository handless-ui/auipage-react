import React, { useMemo } from "react";
import type { ChatContentMessagesProps } from "../../types/ChatContent/Messages";
import { useAuiContext } from "../Context";
import { MessageContext } from "./MessageContext";
import type { ChatMessage } from "../store";

interface MessageItemProps {
    message: ChatMessage;
    children?: (props: { message: ChatMessage }) => React.ReactNode;
}

/** 单条消息：稳定 MessageContext 的值，避免每次渲染都让全部 Parts 重挂 */
function MessageItem({ message, children }: MessageItemProps) {
    const value = useMemo(() => ({ message }), [message]);
    return (
        <MessageContext.Provider value={value}>
            {children ? children({ message }) : null}
        </MessageContext.Provider>
    );
}

/**
 * 消息列表渲染
 * 订阅 store.messages，按顺序调用 children render-prop 渲染每条 message
 * 同时为每条 message 注入 MessageContext，供 Parts 等子组件自动消费
 */
export default function ChatContentMessages(props: ChatContentMessagesProps) {
    const { store } = useAuiContext();
    const messages = store((s) => s.messages);
    const children = props.children as
        | ((props: { message: ChatMessage }) => React.ReactNode)
        | undefined;

    const { className, ...rest } = props as any;
    return (
        <div {...rest} className={["aui-chat-content-messages", className].filter(Boolean).join(" ")}>
            {messages.map((m) => (
                <MessageItem key={m.id} message={m} children={children} />
            ))}
        </div>
    );
}

ChatContentMessages.displayName = "ChatContent.Messages";
