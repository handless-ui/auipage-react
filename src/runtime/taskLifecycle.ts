import type { TaskEndPayload } from "@auipage/core";
import type { AuiStore } from "../store";

/**
 * 任务开始：记录本轮开始前的消息长度，供取消回滚使用。
 * 返回快照长度，Provider 保存在 ref 里。
 */
export function beginTask(store: AuiStore): number {
    const startLength = store.getState().messages.length;
    store.setState({
        isExecuting: true,
        taskStatus: "running",
        endBy: undefined,
        error: null,
    });
    return startLength;
}

/** 从 core 的 ChatContentMessage 里取纯文本，用于取消后还原输入框 */
export function textOf(message: any): string {
    if (!message) return "";
    if (typeof message.content === "string") return message.content;
    return (message.content ?? [])
        .filter((part: any) => part?.type === "text" && typeof part.text === "string")
        .map((part: any) => part.text)
        .join("");
}

/**
 * 任务结束：四态统一落到 store。
 * cancelled 额外把本轮消息回滚到 beginTask 的快照长度，并还原用户原文。
 */
export function finishTask(
    store: AuiStore,
    payload: TaskEndPayload,
    startLength: number
): void {
    const state = store.getState();

    if (payload.status === "cancelled") {
        store.setState({
            isExecuting: false,
            taskStatus: payload.status,
            endBy: payload.by,
            error: null,
            messages: state.messages.slice(0, startLength),
            composerValue: state.composerValue || textOf(payload.message),
            contentVersion: state.contentVersion + 1,
        });
        return;
    }

    store.setState({
        isExecuting: false,
        taskStatus: payload.status,
        endBy: payload.by,
        error: payload.status === "error" ? "任务执行失败" : null,
    });
}
