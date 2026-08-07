# Package Boundaries

**Implements**: `07_Engineering/Repository_Architecture.md`

This directory contains the single-responsibility packages that make up the Aria ecosystem.

## Hierarchy & Rules
1. **Contracts** (`packages/contracts`) sits at the very bottom. It contains no runtime logic. Every package may depend on it.
2. **Core, Events, Config, Logger, Utils** sit above Contracts. They must not have circular dependencies amongst themselves.
3. **Apps** (`apps/aria-runtime`, `apps/aria-studio`) sit at the top. They consume these packages. Packages NEVER import from apps.

Any new package must strictly document which design specifications it fulfills according to Documentation-Driven Development (DDD).
