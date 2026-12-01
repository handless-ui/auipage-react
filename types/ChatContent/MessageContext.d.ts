import type { ChatMessage } from '../store';

export interface MessageContextValue {
    message: ChatMessage;
}

export declare function useMessageContext(): MessageContextValue;
