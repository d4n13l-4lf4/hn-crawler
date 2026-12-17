# Implementation Plan: Title Text Filter

**Branch**: `feature/SC-020` | **Date**: 2026-12-16 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/015-title-text-filter/spec.md`

## Summary

Add an optional `--title-text <text>` crawl option that keeps entries whose titles contain the provided string as a case-sensitive substring. Implement it as a pure application pipeline step, expose the optional value through the crawl request and pipeline factory configuration as `titleWordsText`, and preserve the existing title-word filter and ranking behavior. Create the CLI acceptance scenario and step first but leave Cucumber unrun until the user runs it at the end. Implement and verify the feature through reviewable milestones that each pass the existing quality gates.

## Technical Context

**Language/Version**: TypeScript strict mode; Node.js 26 LTS

**Primary Dependencies**: Existing Commander, native async iterables, Vitest, and Cucumber dependencies; no new dependencies

**Storage**: Existing SQLite usage storage; no schema change is expected because the feature does not require new persisted fields

**Testing**: Cucumber acceptance feature/step updates first and run manually by the user at the end; Vitest unit tests in `tests/unit` with table-driven `it should ... when ...` wording and 100% coverage; `npm run quality` at each code milestone

**Target Platform**: Node.js CLI

**Project Type**: Standalone TypeScript CLI

**Performance Goals**: Evaluate the substring predicate once per candidate entry; candidate set remains limited to the existing first 30 entries

**Constraints**: Preserve `presentation → application → domain`; pipeline step remains pure and composable; do not execute acceptance tests; every implementation review milestone leaves the repository's quality gates green; pause for user review and confirmation at each suitable milestone

**Scale/Scope**: One optional title substring filter composed with the existing optional title-word filter and optional comments/points ranking; no new persistence, output, or dependency behavior

## Constitution Check

| Principle                                  | Status                    | Plan response                                                                                                                                                                                                                                                        |
| ------------------------------------------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hexagonal architecture and dependency rule | PASS                      | CLI parsing remains in presentation; the crawler request and pipeline configuration carry plain optional text; the pure filtering step and pipeline factory remain in application; no infrastructure dependency is added.                                            |
| Test-first development                     | PASS WITH SEQUENCING NOTE | Add acceptance coverage first and do not run Cucumber. Add failing unit coverage before behavior changes. Run `npm run quality` at each implementation milestone. The user executes acceptance at the end.                                                           |
| Pipes and filters with pure functions      | PASS                      | Implement the title substring predicate as an async pipeline filter step and compose only when the value is supplied.                                                                                                                                                |
| Simplicity and YAGNI                       | PASS                      | Reuse existing filter operator, CLI, crawler request, factory and dependency wiring. Add no layer, package, or persistence field.                                                                                                                                    |
| Deterministic domain rules                 | PASS                      | Matching is literal, contiguous, case-sensitive substring matching at any position; omitted text disables this filter, while an explicitly empty value matches every title as specified. Existing candidate bounds and selected operation behavior remain unchanged. |

No architecture conflict blocks planning. The user-specified filename `filter-title-word-text.ts` is grammatically unusual but follows the requested concrete path and the repository's `.step.ts` role suffix; use it as requested unless the user later chooses a different name. The config property `titleWordsText` is likewise used as requested to carry an optional string, despite its pluralized name.

## Project Structure

### Documentation (this feature)

```text
specs/015-title-text-filter/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── cli-command.md
└── tasks.md              # Produced later by $speckit-tasks
```

### Source Code

```text
src/
├── application/
│   ├── pipeline/
│   │   ├── factory/factory.ts
│   │   └── steps/
│   │       ├── filter-title-words.step.ts
│   │       └── filter-title-word-text.ts
│   ├── ports/in/crawler.port.ts
│   └── usecases/crawler.usecase.ts
└── presentation/
    └── cli/crawl.ts

tests/
├── acceptance/
│   ├── features/crawl.feature
│   └── steps/crawl.steps.ts
└── unit/
    ├── application/pipeline/factory/factory.test.ts
    ├── application/pipeline/steps/filter-title-word-text.test.ts
    └── presentation/cli/crawl.test.ts
```

**Structure Decision**: Continue the existing single-project hexagonal structure. The new behavior is an application pipeline step configured through existing application request/factory boundaries and exposed through the current CLI. Tests mirror these source modules; acceptance remains a black-box CLI process test.

## Incremental Delivery and Review Milestones

Each suitable milestone ends with `npm run quality` passing. Stop and request user review after presenting the concrete changed files and verification result for each milestone. Continue only after the user confirms.

### Milestone 1: Acceptance contract (first, acceptance suite not run)

Add acceptance coverage before unit or production changes. Add a scenario that passes a distinctive phrase to `--title-text` and verifies only exact-case substring matches are returned; cover non-matches/different case and include placement anywhere within a title as supported by the configured deterministic acceptance page. Add a step to invoke the CLI with the text flag and assertions against output titles. Use the existing `HN_CRAWLER_WEB_PAGE_BASE_URL` acceptance configuration. Keep acceptance tests unexecuted as requested. Run formatting, lint, typecheck, unit tests/coverage through `npm run quality` to ensure the acceptance-only change leaves existing gates green. Present the scenario and changed step for review.

### Milestone 2: Pure text filter step

Add table-driven unit tests first in `tests/unit/application/pipeline/steps/filter-title-word-text.test.ts` using `it should ... when ...` wording. Cover case-sensitive matching, substring matching at the beginning/middle/end, non-matches, empty text, and empty input. Confirm the new tests fail before implementing `src/application/pipeline/steps/filter-title-word-text.ts`. Implement with the existing `filter` operator and a literal case-sensitive `includes` predicate. Run `npm run quality`, then present the step and tests for review.

### Milestone 3: Factory and crawler request composition

Add table-driven unit cases to the pipeline factory tests before implementation. Extend `PipelineConfig` with optional `titleWordsText?: string`, compose the new step when that property is defined (so `''` remains an explicit value), and preserve existing operation order: selected title filters compose before selected ranking, with source order maintained absent ranking. Thread the property through the application crawler request/factory boundary. Cover text-only filtering, text plus title-word filtering, text plus each ranking option, all filters plus ranking, omission, and empty text. Confirm failures first, implement, then run `npm run quality` and pause for review.

### Milestone 4: CLI option and final unit coverage

Add table-driven CLI unit cases first. Register `--title-text <text>`, pass its exact value (including an explicitly empty string if Commander supplies it) as `titleWordsText`, and verify combination with existing flags and normal command behavior. Do not add unnecessary validation: arbitrary text is literal, and the spec defines empty string as matching all titles. Run `npm run quality` and pause for review.

### Milestone 5: User-run acceptance verification

After the preceding code milestones are approved, provide the manual command and expected behavior for the user to run the acceptance suite against the configured deterministic URL. Do not run Cucumber. Address any user-reported failure as a new reviewable milestone, with unit coverage and quality gates green.

### Documentation drift review

`docs/ARCHITECTURE.md` currently says the CLI can optionally filter by title word count and lists only the title-word filter in its pipeline tree and factory responsibility. This feature expands the documented purpose and pipeline capabilities. Update those descriptions to mention optional case-sensitive title-text filtering and both configurable title filters. `docs/QA.md` already covers unit/acceptance locations, manual acceptance setup, and quality gates; it does not need a change for the feature itself, but acceptance feature/step additions must continue to follow its conventions. The docs mention `HN_CRAWLER_ACCEPTANCE_URL`, while the current acceptance steps and workflow use `HN_CRAWLER_WEB_PAGE_BASE_URL`; use the latter when following existing setup. `docs/CICD.md` has no workflow or branch/version changes required. Include the focused `docs/ARCHITECTURE.md` update in Milestone 3 or 4, after the behavior is established, and verify the wording reflects implemented behavior. No critical conflict detected.

## Complexity Tracking

No constitution exceptions, new dependencies, new architectural layers, or persistence changes are planned.
