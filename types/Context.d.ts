import type { AuiPage } from '@auipage/core';
import type { AuiStore } from './store';

export interface AuiContextValue {
    aui: AuiPage;
    store: AuiStore;
}

export declare function useAuiContext(): AuiContextValue;
