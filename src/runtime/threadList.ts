import { ThreadListRuntime } from "@auipage/core";
import type { AuiStore, AuiStoreState, ThreadListItem } from "../store";

/**
 * core 的 Thread 只保证 threadId；title / archived 都是可选的。
 * UI 内部仍用 status 模型，在入口把两种契约归一化。
 */
export function toThreadItem(t: any): ThreadListItem {
    const archived = t?.archived === true || t?.status === "archived";
    return {
        threadId: t?.threadId,
        title: typeof t?.title === "string" ? t.title : undefined,
        status: archived ? "archived" : "regular",
    };
}

/**
 * 生成 core ThreadListRuntime 的 React 版实现
 * 把命令式回调翻译成 zustand store 的状态更新
 */
export function makeThreadListRuntime(store: AuiStore) {
    return new ThreadListRuntime({
        // 初始化会话列表
        init(threads: any[]) {
            const mapped: ThreadListItem[] = (threads || []).map(toThreadItem);
            store.setState({ threads: mapped });
        },

        // 激活某会话
        active(threadId: string | undefined) {
            store.setState({ activeThreadId: threadId });
        },

        // 追加会话
        append(thread: any) {
            const item = toThreadItem(thread);
            store.setState((s: AuiStoreState) => ({ threads: [item, ...s.threads] }));
        },

        // 删除会话
        delete(threadId: string) {
            store.setState((s: AuiStoreState) => ({
                threads: s.threads.filter((t) => t.threadId !== threadId),
            }));
        },

        // 归档
        archive(threadId: string) {
            store.setState((s: AuiStoreState) => ({
                threads: s.threads.map((t) =>
                    t.threadId === threadId
                        ? { ...t, status: "archived" as const }
                        : t
                ),
            }));
        },

        // 取消归档
        unarchive(threadId: string) {
            store.setState((s: AuiStoreState) => ({
                threads: s.threads.map((t) =>
                    t.threadId === threadId
                        ? { ...t, status: "regular" as const }
                        : t
                ),
            }));
        },
    });
}
