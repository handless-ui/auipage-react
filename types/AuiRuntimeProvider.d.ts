import * as React from "react";
import { MessageHistoryAdapter, ThreadListAdapter, ChatTransportAdapter } from "@auipage/core";
import type { ReactTool } from "./defineTool";

export interface AuiRuntimeProviderProps {
    adapter: {
        MessageHistory: MessageHistoryAdapter;
        ThreadList: ThreadListAdapter;
        ChatTransport: ChatTransportAdapter;
    };
    /** 前端工具（React 版 defineTool 的产物） */
    tools?: ReactTool[];
    /** 主动结束 / 取消时等待当前分片落定的兜底时长（毫秒），默认 5000 */
    stopTimeout?: number;
    children?: React.ReactNode;
}
