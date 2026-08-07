# Contributing to Aria

**Implements**: `07_Engineering/Documentation_Driven_Development.md`

All contributions must follow the Documentation-Driven Development (DDD) workflow. 

1. **Design First**: Ensure you have read and understood all relevant markdown specs in `docs/` or `01_Character/`.
2. **Traceability**: All code changes must link back to an approved design document or ADR.
3. **Commit Messages**: We strictly enforce Conventional Commits. Use `feat(core): ...`, `fix(runtime): ...`, etc.
4. **Code Quality**: All PRs must pass `pnpm test`, `pnpm lint`, and `pnpm format:check` before review.
