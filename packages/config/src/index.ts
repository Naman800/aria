// Public API for @aria/config
// Implements: 07_Engineering/Repository_Architecture.md §9 (Configuration Strategy)

// Contract types — all public interfaces and domain config types
export * from './contracts';

// Concrete schemas for all 6 configuration domains
export * from './schemas';

// Validation utilities
export { validateConfig, describeValidationResult } from './validation';

// Configuration factory
export { createConfig } from './createConfig';

