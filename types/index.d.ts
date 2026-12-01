import * as React from 'react'

import type { AuiRuntimeProviderProps } from './AuiRuntimeProvider';

export {
    AuiPage,
    ChatContentRuntime,
    ChatTransportAdapter,
    ThreadListRuntime,
    generator,
    MessageHistoryAdapter,
    ThreadListAdapter,
    toModelMessages
} from '@auipage/core';
export type {
    AuiEndBy,
    AuiTaskStatus,
    TaskEndPayload
} from '@auipage/core';

export declare class AuiRuntimeProvider extends React.Component<AuiRuntimeProviderProps, any> { }

export { defineTool } from './defineTool';
export type {
    DefineToolOptions,
    ReactTool,
    ToolControl,
    ToolRenderProps
} from './defineTool';

export { useAuiContext } from './Context';
export type { AuiContextValue } from './Context';
export { useMessageContext } from './ChatContent/MessageContext';
export type { MessageContextValue } from './ChatContent/MessageContext';
export { useThreadListItem } from './ThreadList/ItemContext';
export type { ThreadListItemContextValue } from './ThreadList/ItemContext';

export type {
    AuiStoreState,
    AuiTaskViewStatus,
    ChatContentPart,
    ToolCallPart,
    ChatMessage,
    ThreadListItem
} from './store';

export * as ChatContent from "./ChatContent";
export * as ThreadList from "./ThreadList";
