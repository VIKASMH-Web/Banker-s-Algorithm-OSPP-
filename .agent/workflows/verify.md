---
description: Run typecheck, lint, unit tests, and production build verification
---
// turbo-all
1. Typecheck with TypeScript compiler:
```bash
npx tsc -b --noEmit
```

2. Run linter:
```bash
npm run lint
```

3. Run Vitest unit tests:
```bash
npx vitest run
```

4. Run production build:
```bash
npm run build
```
