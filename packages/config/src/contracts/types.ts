/**
 * All shared types for the @aria/config package.
 *
 * Implements: 07_Engineering/Repository_Architecture.md §9 (Configuration Strategy)
 *
 * IMPORTANT: This file contains ONLY type definitions — zero runtime logic.
 */

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

/** The six discrete configuration categories documented in Repository_Architecture.md §9. */
export type ConfigCategory =
  | 'project'
  | 'creatorPreferences'
  | 'runtime'
  | 'model'
  | 'platformCredentials'
  | 'environment';

/** The severity of a single validation issue. */
export type ValidationSeverity = 'error' | 'warning';

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export interface ValidationIssue {
  /** Dot-separated path to the failing field, e.g. "runtime.voiceProfile" */
  path: string;
  message: string;
  severity: ValidationSeverity;
}

export interface ValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

// ---------------------------------------------------------------------------
// Schema contract
// ---------------------------------------------------------------------------

/**
 * A ConfigSchema<T> describes a strongly typed, self-documenting specification
 * for a configuration object of type T.
 *
 * Packages declare schemas; `createConfig` uses them to validate and apply defaults.
 */
export interface ConfigSchema<T extends object> {
  /** Human-readable name of this configuration domain */
  readonly name: string;
  /** Default values — may be partial; required fields must be provided by caller */
  readonly defaults: Partial<T>;
  /** Validates raw input and returns typed config + issues */
  validate(raw: unknown): ValidationResult;
  /** Applies defaults to a partially supplied object, returning a complete T */
  applyDefaults(partial: Partial<T>): T;
}

// ---------------------------------------------------------------------------
// Factory options
// ---------------------------------------------------------------------------

export interface CreateConfigOptions<T extends object> {
  /** The schema that governs this configuration domain */
  schema: ConfigSchema<T>;
  /** Raw configuration supplied by the calling application */
  raw: unknown;
  /**
   * When true, `createConfig` throws a `ConfigValidationError` if any
   * validation error (severity === 'error') is found.
   * Defaults to true.
   */
  strict?: boolean;
}

// ---------------------------------------------------------------------------
// Typed configuration domains (Repository_Architecture.md §9)
// ---------------------------------------------------------------------------

/** Core repository / project settings (rarely changes). */
export interface ProjectConfig {
  /** Semantic version of the project, e.g. "1.0.0" */
  version: string;
  /** Human-readable project name */
  name: string;
}

/** Creator Preferences — stream schedules, UI layouts.
 *  Managed by Aria Studio; the Runtime reads these as read-only context. */
export interface CreatorPreferencesConfig {
  /** IANA timezone string, e.g. "Asia/Kolkata" */
  timezone: string;
  /** Preferred stream language code, e.g. "en" */
  language: string;
  /** Default stream duration in minutes */
  defaultStreamDurationMinutes: number;
}

export interface AvatarConfig {
  renderer: 'live2d' | 'pixi';
  character?: string;
  outfit?: string;
}

/**
 * Runtime Config — loaded by aria-runtime at startup.
 * Determines which model asset and voice profile to activate.
 */
export interface RuntimeConfig {
  /** Relative or absolute path to the Live2D model directory */
  modelPath: string;
  /** Identifier of the voice profile to load */
  voiceProfile: string;
  /** Target frames-per-second for the Animation Runtime */
  targetFps: number;
  /** Whether to run in headless (no-window) mode, e.g. for CI */
  headless: boolean;
  /** Avatar rendering skin settings */
  avatar?: AvatarConfig;
}

/**
 * Model Config — maps Live2D blendshape capability profiles.
 * Loaded alongside the model asset.
 */
export interface ModelConfig {
  /** Unique identifier for the model */
  modelId: string;
  /** Display name of the model */
  displayName: string;
  /** Supported expression identifiers, e.g. ["happy", "sad", "surprised"] */
  expressions: string[];
  /** Supported motion identifiers */
  motions: string[];
  /**
   * Blendshape capability map: blendshape name → supported toggle.
   * Allows the Performance Director to know what the model can do.
   */
  blendshapeCapabilities: Record<string, boolean>;
}

/**
 * Platform Credentials — sensitive API keys and tokens.
 * NEVER logged, NEVER committed. Loaded from a secure local source.
 */
export interface PlatformCredentialsConfig {
  // LLM
  geminiApiKey?: string;
  geminiBaseUrl?: string;
  groqApiKey?: string;
  groqBaseUrl?: string;
  glmApiKey?: string;
  glmBaseUrl?: string;
  openRouterApiKey?: string;
  openRouterBaseUrl?: string;
  openCodeZenApiKey?: string;
  openCodeZenBaseUrl?: string;
  nvidiaApiKey?: string;
  nvidiaBaseUrl?: string;
  ollamaHost?: string;

  // Speech
  elevenLabsApiKey?: string;

  // Streaming
  youtubeApiKey?: string;
  youtubeOAuth?: string;
  twitchClientId?: string;
  twitchClientSecret?: string;
  twitchToken?: string;
  obsHost?: string;
  obsPort?: string;
  obsPassword?: string;
}

/**
 * Environment Config — Dev vs Prod toggles.
 * Controls verbosity, mock data, and feature flags.
 */
export interface EnvironmentConfig {
  /** "development" | "production" | "test" */
  nodeEnv: 'development' | 'production' | 'test';
  /** Enables verbose debug output in all subsystems */
  debugMode: boolean;
  /**
   * When true, the runtime uses mock data instead of live platform connections.
   * Useful for local development without API keys.
   */
  useMockData: boolean;
}

// ---------------------------------------------------------------------------
// Config error
// ---------------------------------------------------------------------------

/** Thrown by `createConfig` when strict mode is on and validation errors exist. */
export class ConfigValidationError extends Error {
  constructor(
    public readonly issues: ValidationIssue[],
    message?: string,
  ) {
    super(message ?? `Configuration validation failed with ${issues.length} error(s).`);
    this.name = 'ConfigValidationError';
  }
}

export interface VoiceSettingsConfig {
  id: string;
  speed: number;
  language: string;
  sampleRate: number;
}

export interface SpeechConfig {
  provider: string;
  host: string;
  port: number;
  voice: VoiceSettingsConfig;
}
