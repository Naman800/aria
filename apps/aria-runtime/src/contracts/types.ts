/**
 * Runtime contract types.
 *
 * Implements: 06_Runtime/Runtime_Architecture.md §4 (Runtime Lifecycle)
 *
 * All types in this file are pure interfaces — zero runtime logic.
 */

import type { ILogger } from '@aria/logger';
import type { IEventBus } from '@aria/contracts';
import type { RuntimeConfig, EnvironmentConfig, SpeechConfig } from '@aria/config';

// ---------------------------------------------------------------------------
// Lifecycle state
// ---------------------------------------------------------------------------

/**
 * The four states the Runtime can occupy.
 * Transitions: idle → starting → running → stopping → idle
 */
export type RuntimeState = 'idle' | 'starting' | 'running' | 'stopping';

// ---------------------------------------------------------------------------
// Runtime context — the assembled dependency graph
// ---------------------------------------------------------------------------

/**
 * RuntimeContext holds all infrastructure instances assembled by the Runtime.
 * It is passed to future subsystems via dependency injection.
 *
 * No subsystem creates its own logger or event bus — they receive these
 * instances from the RuntimeContext.
 */
export interface RuntimeContext {
  readonly logger: ILogger;
  readonly eventBus: IEventBus;
  readonly config: Readonly<RuntimeConfig>;
  readonly env: Readonly<EnvironmentConfig>;
  readonly speechConfig: Readonly<SpeechConfig>;
}

// ---------------------------------------------------------------------------
// Public Runtime interface
// ---------------------------------------------------------------------------

/** The minimal public contract of the Aria Runtime Bootstrap. */
export interface IRuntime {
  /** Current lifecycle state. */
  readonly state: RuntimeState;

  /**
   * Starts the runtime.
   * Validates config → creates logger → creates event bus →
   * registers lifecycle listeners → emits runtime:started.
   *
   * @throws {RuntimeInitError} if startup fails.
   */
  start(): Promise<void>;

  /**
   * Gracefully shuts down the runtime.
   * Emits runtime:shutdown → disposes resources → removes listeners.
   */
  stop(reason?: string): Promise<void>;

  /**
   * Provides access to the assembled dependency graph.
   * Only available after `start()` resolves successfully.
   *
   * @throws if called before start() or after stop().
   */
  getContext(): RuntimeContext;
}

// ---------------------------------------------------------------------------
// Factory options
// ---------------------------------------------------------------------------

/**
 * Options passed to `createRuntime()`.
 * Applications are responsible for loading raw config from their
 * environment — the runtime only consumes typed, validated config.
 */
export interface RuntimeOptions {
  /**
   * Raw runtime configuration. Will be validated by @aria/config
   * during `start()`. If validation fails, start() rejects.
   */
  rawRuntimeConfig: unknown;

  /**
   * Raw environment configuration. Will be validated by @aria/config
   * during `start()`.
   */
  rawEnvConfig?: unknown;

  /**
   * Raw speech configuration. Will be validated by @aria/config
   * during `start()`.
   */
  rawSpeechConfig: unknown;

  /**
   * Override logger options. By default the runtime creates a
   * ConsoleTransport logger at 'info' level.
   */
  loggerOptions?: import('@aria/logger').LoggerOptions;
}

// ---------------------------------------------------------------------------
// Error types
// ---------------------------------------------------------------------------

/** Thrown when the Runtime fails to initialise. */
export class RuntimeInitError extends Error {
  constructor(message: string, public readonly cause?: unknown) {
    super(message);
    this.name = 'RuntimeInitError';
  }
}
