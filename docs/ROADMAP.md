# Roadmap

## Current work

| Task | Status | Branch or checkpoint |
| --- | --- | --- |
| T23 Frontend delivery and koi rendering | Merged | `checkpoint/t23` |
| T24 Simplify documentation and workflow | Implemented locally | `docs/t24-simplify-workflow` |
| T25 Restore portfolio UX | Discuss with George before implementation | — |

**T24** keeps the [workflow](../AGENTS.md) and this roadmap short. Move completed task details, measurements and superseded decisions to the archive. Keep new entries here to a short scope, status and reference.

**T25** starts from George’s report on China Telecom. The headline appears quickly, then images or controls lag. Discuss earlier image loading, interaction feedback and whether an entrance animation would help. Preserve the quick first paint. Scope and acceptance criteria are still open.

## Current decisions

- Keep one production deployment on Vercel Hobby at `georgeluo.dev`, with Functions in Hong Kong (`hkg1`). Prefer free hosting. Revisit paid options only if they demonstrate a substantial improvement for mainland visitors while preserving global access.
- Serve both languages and all browser assets from the same site. The static portfolio and AI twin share typed public content. Chat and contact share the production `/api/` rate limit.
- Use the [design guide](DESIGN.md) and [approved T18 prototype](../design/refactor/index.html) for UI work. The original Figma captures predate T18.

## Later

- George will provide English and Chinese résumé PDFs for the localized download link.
- Other ideas remain unscheduled, including chat actions, a Python chat service, web editing and résumé generation. Revisit the architecture before adding a CMS or retrieval.
- The [previous open items](archive/T0-T18.md#open-items) include Clerk, Sanity and Figma cleanup. Verify their status before acting.

## History

Consult individual sections only when they bear on the task.

- [T0–T18 releases](archive/T0-T18.md), [decision history](archive/T0-T18.md#decisions) and [early measurements](archive/T0-T18.md#baseline-measurements)
- [T19–T23 performance changes and benchmarks](archive/T19-T23.md)
- [Mainland carrier results](archive/MAINLAND-RESULTS.md) and [test method](MAINLAND-TEST.md)
