import { MessageHistoryAdapter } from "@auipage/react";
import { $remote } from "./tool";

// 对话内容历史
export default new MessageHistoryAdapter({

    // 加载历史消息：过滤掉历史里已经标记为 cancelled 的轮次
    async load(threadId) {
        const groups = (await $remote.get(`/api/threads/${threadId}/messages`)) as any[];
        return (groups || []).filter((group) => group?.status !== "cancelled");
    },

    // 新增消息入库：cancelled 轮次不落库；stopped 保留，因为内容已经产出
    async append(threadId, messages) {
        if (messages?.status === "cancelled") {
            return { success: true, skipped: true } as any;
        }
        return $remote.post(`/api/threads/${threadId}/messages`, messages) as any;
    }

});