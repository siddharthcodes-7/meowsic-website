# Footer GitHub Link & Release Push — Review Pass

## Findings by Severity
- **Blocker**: None.
- **Major**: None.
- **Minor**:
  - `SupportSection.tsx` intentionally keeps `BUY_ME_A_COFFEE_URL` as-is (`https://buymeacoffee.com/suryasiddharth`) per user instruction.
  - Unmodified vendor `src/components/liquid-glass/liquid-glass-logo.tsx` continues to emit 4 non-blocking ESLint warnings during `next build`.
- **Nit**: None.
