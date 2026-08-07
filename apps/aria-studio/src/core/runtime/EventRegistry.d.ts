export type EventDomain = 'runtime' | 'emotion' | 'memory' | 'speech' | 'animation' | 'stream' | 'llm' | 'plugin' | 'workspace' | 'browser' | 'vision' | 'computer' | 'notification';
export interface AriaStudioEvent<T = any> {
    id: string;
    type: string;
    domain: EventDomain;
    timestamp: number;
    source: string;
    payload: T;
}
export interface RuntimeConnectedPayload {
    version: string;
    uptime: number;
}
export interface RuntimeHealthPayload {
    cpu: number;
    ram: number;
    fps: number;
}
export interface RuntimeErrorPayload {
    code: string;
    message: string;
    stack?: string;
    severity: 'warning' | 'error' | 'critical';
}
export interface StreamChatPayload {
    author: string;
    message: string;
    isMod: boolean;
}
export interface StreamSuperchatPayload {
    author: string;
    amount: number;
    currency: string;
    message: string;
}
export interface EmotionChangedPayload {
    valence: number;
    arousal: number;
    activeEmotion: string;
}
export type KnownEventPayloads = {
    'runtime.status_change': {
        state: string;
    };
    'runtime.connected': RuntimeConnectedPayload;
    'runtime.disconnected': void;
    'runtime.health': RuntimeHealthPayload;
    'runtime.warning': RuntimeErrorPayload;
    'runtime.error': RuntimeErrorPayload;
    'emotion.changed': EmotionChangedPayload;
    'stream.started': {
        platform: string;
    };
    'stream.ended': void;
    'stream.chat': StreamChatPayload;
    'stream.superchat': StreamSuperchatPayload;
    'llm.request_started': {
        promptId: string;
    };
    'llm.token_stream': {
        token: string;
    };
    'llm.request_finished': {
        duration: number;
        usage: any;
    };
    'browser.started': {
        profile: string;
    };
    'browser.closed': void;
    'browser.crashed': {
        reason: string;
    };
    'browser.state_changed': {
        state: any;
    };
    'tab.created': {
        tabId: string;
        url: string;
    };
    'tab.closed': {
        tabId: string;
    };
    'tab.changed': {
        tabId: string;
        active: boolean;
    };
    'navigation.started': {
        tabId: string;
        url: string;
    };
    'navigation.finished': {
        tabId: string;
        url: string;
    };
    'element.clicked': {
        tabId: string;
        selector: string;
    };
    'download.started': {
        fileId: string;
        filename: string;
    };
    'download.finished': {
        fileId: string;
        path: string;
    };
    'vision.started': void;
    'vision.stopped': void;
    'frame.captured': {
        frameId: string;
        width: number;
        height: number;
    };
    'ocr.completed': {
        textFound: boolean;
        blockCount: number;
    };
    'object.detected': {
        labels: string[];
    };
    'ui.detected': {
        elementCount: number;
    };
    'scene.changed': {
        newScene: string;
    };
    'computer.started': void;
    'computer.stopped': void;
    'emergency.stop': {
        reason: string;
    };
    'action.failed': {
        action: string;
        reason: string;
    };
    'sandbox.violation': {
        attemptedPath: string;
    };
};
