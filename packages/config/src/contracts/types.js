/**
 * All shared types for the @aria/config package.
 *
 * Implements: 07_Engineering/Repository_Architecture.md §9 (Configuration Strategy)
 *
 * IMPORTANT: This file contains ONLY type definitions — zero runtime logic.
 */
// ---------------------------------------------------------------------------
// Config error
// ---------------------------------------------------------------------------
/** Thrown by `createConfig` when strict mode is on and validation errors exist. */
export class ConfigValidationError extends Error {
    issues;
    constructor(issues, message) {
        super(message ?? `Configuration validation failed with ${issues.length} error(s).`);
        this.issues = issues;
        this.name = 'ConfigValidationError';
    }
}
