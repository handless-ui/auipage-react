import type { ThreadListItem } from '../store';

export interface ThreadListItemContextValue {
    thread: ThreadListItem;
}

export declare function useThreadListItem(): ThreadListItemContextValue;
