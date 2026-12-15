# Engineering guidance

- Prefer maintained upstream libraries, native configuration and ecosystem conventions. Do not write wrappers, glue code, custom scripts or replacement infrastructure when an established solution meets the requirement. Ask for approval before introducing a bespoke replacement when no suitable solution exists.
- Keep public interfaces small, typed and composable. Prefer pure domain logic, explicit dependencies and composition over inheritance. No speculative abstraction, duplicated state, circular dependencies or alpha compatibility shims.
- Use stable TypeScript, strict typing, native ESM, Node LTS and pnpm. Prefer package exports over custom resolution; Biome, Vitest and targeted Playwright where appropriate. Use standard GitHub Actions and dependency updates. Keep tests proportional: focused tests and type checks first, no redundant builds or exhaustive parity checks.
- Deliver vertical slices; stop when the requested behavior is implemented and reasonably verified. Record material architecture decisions once, in short ADRs. Keep documentation and code aligned.
- Do not copy private campaign data, proprietary assets, credentials or personal infrastructure configuration from the prototype. Verify licenses and attribution before reusing code or content.
- No AI dependency for ordinary runtime behavior. No automatic deployment or publishing without a release decision.

## Repository boundary

Keep renderer, transport and D&D out of domain logic. Server-side visibility must prevent secret data transmission. Use Net Forge only after compatibility is demonstrated; do not invent a parallel simulation stack. Use the same authoritative operation path for GUI, CLI and scripts.
