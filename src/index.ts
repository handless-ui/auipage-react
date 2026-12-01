import { ChatTransportAdapter, generator } from "@auipage/core";
import { MessageHistoryAdapter } from "@auipage/core";
import { ThreadListAdapter } from "@auipage/core";

import AuiRuntimeProvider from "./AuiRuntimeProvider";
import * as ChatContent from "./ChatContent";
import * as ThreadList from "./ThreadList";
import { defineTool } from "./defineTool";

export {
    AuiPage,
    ChatContentRuntime,
    ThreadListRuntime,
    toModelMessages,
} from "@auipage/core";
export type { AuiEndBy, AuiTaskStatus, TaskEndPayload } from "@auipage/core";

export type {
    DefineToolOptions,
    ReactTool,
    ToolControl,
    ToolRenderProps,
} from "./defineTool";
export type {
    AuiStoreState,
    AuiTaskViewStatus,
    ChatContentPart,
    ToolCallPart,
    ChatMessage,
    ThreadListItem,
} from "./store";

export { useAuiContext } from "./Context";
export type { AuiContextValue } from "./Context";
export { useMessageContext } from "./ChatContent/MessageContext";
export type { MessageContextValue } from "./ChatContent/MessageContext";
export { useThreadListItem } from "./ThreadList/ItemContext";
export type { ThreadListItemContextValue } from "./ThreadList/ItemContext";

export {
    ChatTransportAdapter,
    generator,
    MessageHistoryAdapter,
    ThreadListAdapter,
    AuiRuntimeProvider,
    ChatContent,
    ThreadList,
    defineTool,
};
