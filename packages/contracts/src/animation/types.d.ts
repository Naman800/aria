export declare enum AnimationPriority {
    BACKGROUND = 0,
    IDLE = 10,
    GESTURE = 20,
    EMOTION = 30,
    SPEECH = 40,
    SAFETY = 90,
    SYSTEM = 100
}
export type BehaviorState = 'Idle' | 'Listening' | 'Thinking' | 'Speaking' | 'Laughing' | 'Teasing' | 'Surprised' | 'Confused' | 'Happy' | 'Sad' | 'Angry' | 'Excited' | 'Celebrating' | 'Sleeping' | 'Loading' | 'Transitioning';
export type GestureType = 'Wave' | 'ThumbsUp' | 'Shrug' | 'Point' | 'Nod' | 'ShakeHead';
export interface AttentionTarget {
    type: 'Viewer' | 'Chat' | 'Screen' | 'Away' | 'Random';
    coordinates?: {
        x: number;
        y: number;
    };
}
export interface AnimationIntent {
    action: string;
    intensity: number;
    durationMs?: number;
    target?: AttentionTarget;
}
export interface AnimationSequence {
    id: string;
    intents: AnimationIntent[];
    priority: AnimationPriority;
    interruptible: boolean;
    cooldownMs?: number;
}
export interface AnimationTimelineFrame {
    timestampMs: number;
    intents: AnimationIntent[];
}
export interface AnimationPackage {
    timeline: AnimationTimelineFrame[];
    behaviorState: BehaviorState;
    metadata: {
        energyLevel: number;
        isSpeaking: boolean;
    };
}
export interface FrameClockState {
    deltaTime: number;
    totalRuntime: number;
    frameNumber: number;
    currentFPS: number;
    averageFPS: number;
    frameBudget: number;
}
export interface RuntimeDiagnostics {
    frameTime: number;
    averageFPS: number;
    cpuTime: number;
    physicsTime: number;
    mixerTime: number;
    expressionTime: number;
    controllerCount: number;
    memoryUsage: number;
    drawCalls: number;
    droppedFrames: number;
}
