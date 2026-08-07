export type SessionState = 'DISCONNECTED' | 'CONNECTING' | 'AUTHENTICATING' | 'CONNECTED' | 'RECONNECTING';
export declare class SessionManager {
    private static instance;
    private state;
    private ws;
    private wsUrl;
    private reconnectAttempts;
    private maxReconnectAttempts;
    private constructor();
    static getInstance(): SessionManager;
    getState(): SessionState;
    private setState;
    connect(): void;
    private handleDisconnect;
    disconnect(): void;
}
export declare const sessionManager: SessionManager;
