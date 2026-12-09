# Frontend Foundation — Formal Acceptance

**Status:** Completed and accepted  
**Baseline tag:** `frontend-foundation-v1.0.0`  
**Accepted inventory:** 54 approved components (deferred ERP engines excluded)

## Approved scopes

| Scope                    | Stage | Status                 |
| ------------------------ | ----- | ---------------------- |
| Application Architecture | 01    | Completed and accepted |
| Design System            | 02    | Completed and accepted |
| Component Registry       | 03    | Completed and accepted |

Corrective pass (a11y, behavioural tests, docs, portal tokens, layout docs) accepted. See [foundation-corrective-acceptance-report.md](./component-registry/foundation-corrective-acceptance-report.md).

## Preserved documentation

- [Architecture](./architecture/overview.md) · [Stage 01 verification](./architecture/stage-01-verification.md)
- [Design system](./design-system/README.md) · [Stage 02 verification](./design-system/stage-02-verification.md) · [V8 parity](./design-system/v8-parity.md)
- [Component registry](./component-registry/README.md) · [Inventory (54)](./component-registry/inventory.md) · [Stage 03 verification](./component-registry/stage-03-verification.md)
- [Accessibility baseline](./component-registry/a11y-baseline.md)
- [Registry discrepancy register](./component-registry/discrepancy-register.md)
- [Design-system discrepancy register](./design-system/discrepancy-register.md)

## Accepted limitations

- Pixel-level visual parity is not certified (token/source parity only).
- Full accessibility certification (manual SR matrices, global fail-on-error) is not claimed.
- Deferred ERP engines remain presentation shells (ActivityTimeline, PriceListDrawer, and related business coupling).

## Related: Functional Foundation

Application-wide technical foundations (state, API, forms, errors, env, providers) are separately accepted under baseline tag `functional-foundation-v1.0.0`. See [functional-foundation/acceptance.md](./functional-foundation/acceptance.md).

## Out of scope (unchanged for this document)

Application screens, authentication workflows, RBAC enforcement, and transactional business modules.
