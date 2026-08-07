import { studioEventBus } from './StudioEventBus';
import { v4 as uuidv4 } from 'uuid';
export class SessionManager {
    static instance;
    state = 'DISCONNECTED';
    ws = null;
    wsUrl = 'ws://localhost:4000/ws';
    reconnectAttempts = 0;
    maxReconnectAttempts = 5;
    constructor() { }
    static getInstance() {
        if (!SessionManager.instance) {
            SessionManager.instance = new SessionManager();
        }
        return SessionManager.instance;
    }
    getState() {
        return this.state;
    }
    setState(newState) {
        this.state = newState;
        // Dispatch system event for UI to react
        studioEventBus.dispatch({
            id: uuidv4(),
            type: 'runtime.status_change',
            domain: 'runtime',
            timestamp: Date.now(),
            source: 'SessionManager',
            payload: { state: newState }
        });
    }
    connect() {
        if (this.state === 'CONNECTED' || this.state === 'CONNECTING')
            return;
        this.setState('CONNECTING');
        try {
            this.ws = new WebSocket(this.wsUrl);
            this.ws.onopen = () => {
                this.reconnectAttempts = 0;
                this.setState('AUTHENTICATING');
                // Simulate auth
                setTimeout(() => {
                    this.setState('CONNECTED');
                    studioEventBus.dispatch({
                        id: uuidv4(),
                        type: 'runtime.connected',
                        domain: 'runtime',
                        timestamp: Date.now(),
                        source: 'SessionManager',
                        payload: { version: '1.0.0', uptime: 0 }
                    });
                }, 200);
            };
            this.ws.onmessage = (event) => {
                try {
                    const parsed = JSON.parse(event.data);
                    if (parsed && parsed.type) {
                        studioEventBus.dispatch(parsed);
                    }
                }
                catch (e) {
                    console.error('Failed to parse WS message:', e);
                }
            };
            this.ws.onclose = () => {
                this.handleDisconnect();
            };
            this.ws.onerror = () => {
                // onerror will also trigger onclose, handled there
            };
        }
        catch (err) {
            this.handleDisconnect();
        }
    }
    handleDisconnect() {
        this.ws = null;
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.setState('RECONNECTING');
            this.reconnectAttempts++;
            const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 10000);
            setTimeout(() => this.connect(), delay);
        }
        else {
            this.setState('DISCONNECTED');
            studioEventBus.dispatch({
                id: uuidv4(),
                type: 'runtime.disconnected',
                domain: 'runtime',
                timestamp: Date.now(),
                source: 'SessionManager',
                payload: undefined
            });
        }
    }
    disconnect() {
        this.maxReconnectAttempts = 0; // Prevent auto-reconnect
        if (this.ws) {
            this.ws.close();
        }
        this.setState('DISCONNECTED');
    }
}
export const sessionManager = SessionManager.getInstance();
