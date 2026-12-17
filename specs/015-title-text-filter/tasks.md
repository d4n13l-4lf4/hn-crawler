# Tasks: Title Text Filter

**Input**: Design documents from `/specs/015-title-text-filter/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/cli-command.md, quickstart.md

**Execution rule**: Acceptance coverage is written first but is not executed by the implementation agent. Run `npm run quality` at each implementation milestone. Stop for user review after each milestone and proceed only after confirmation.

## Phase 1: Setup

**Purpose**: No project initialization is required; this feature extends the existing CLI and test structure.

- [x] T001 Review the existing crawl CLI, pipeline factory, unit-test conventions, and Cucumber acceptance setup in `src/presentation/cli/crawl.ts`, `src/application/pipeline/factory/factory.ts`, `tests/unit/application/pipeline/`, and `tests/acceptance/`

## Phase 2: Foundational

**Purpose**: Add the black-box acceptance scenario before unit and production changes, as required by the project TDD approach and implementation plan.

- [x] T002 [P] Add a crawl acceptance scenario for case-sensitive title substring filtering and combination with existing options in `tests/acceptance/features/crawl.feature`
- [x] T003 Add Cucumber steps to invoke `--title-text` and assert matching output titles in `tests/acceptance/steps/crawl.steps.ts`
- [x] T004 Run `npm run quality` without running Cucumber; keep acceptance execution for the user's final manual verification

**Milestone 1 checkpoint**: Present the acceptance scenario and step changes, confirm `npm run quality` passes, and stop for user review.

## Phase 3: User Story 1 - Find Entries by Title Text (Priority: P1) 🎯 MVP

**Goal**: Allow users to filter crawl results to titles containing an exact-case substring at any position.

**Independent Test**: With deterministic entries that include matching, non-matching, and differently cased titles, the filter step retains only exact-case substring matches, including matches at the beginning, middle, and end. An empty string matches all entries, and a non-matching value yields no entries.

### Tests for User Story 1

> Write unit tests first, verify they fail, then implement. Use table-driven cases titled with `it should ... when ...` wording.

- [x] T005 [P] [US1] Add table-driven unit tests for case sensitivity, substring position, no matches, empty text, and empty input in `tests/unit/application/pipeline/steps/filter-title-word-text.test.ts`

### Implementation for User Story 1

- [x] T006 [US1] Implement the pure async title substring filter using the existing filter operator in `src/application/pipeline/steps/filter-title-word-text.ts`
- [x] T007 [US1] Run focused unit tests and `npm run quality`, then present the step and tests for review

**Milestone 2 checkpoint**: Stop after a green quality gate and wait for user confirmation before proceeding.

## Phase 4: User Story 2 - Combine Title Text with Existing Options (Priority: P2)

**Goal**: Compose title-text filtering with the existing title-word filter and optional comments or points ranking.

**Independent Test**: Pipeline and CLI unit coverage verifies that selected filters are conjunctive, filtering occurs before ranking, ranking is only applied when requested, and source order is preserved when ranking is absent.

### Tests for User Story 2

> Add table-driven unit expectations first and verify they fail before implementing each related behavior. Use `it should ... when ...` wording.

- [x] T008 [P] [US2] Extend table-driven pipeline factory tests to cover title text alone, text with title words, text with each ranking choice, all filters with ranking, omitted text, and explicit empty text in `tests/unit/application/pipeline/factory/factory.test.ts`
- [x] T009 [P] [US2] Extend table-driven crawl CLI tests to assert that `--title-text` passes the exact supplied value alongside existing options in `tests/unit/presentation/cli/crawl.test.ts`

### Implementation for User Story 2

- [x] T010 [US2] Add optional `titleWordsText?: string` to the crawl request and pipeline factory configuration, and forward it through the use case in `src/application/ports/in/crawler.port.ts` and `src/application/usecases/crawler.usecase.ts`
- [x] T011 [US2] Compose the text filter when `titleWordsText` is defined and before optional ranking in `src/application/pipeline/factory/factory.ts`
- [x] T012 [US2] Add `--title-text <text>` to the crawl command and pass the supplied value through unchanged in `src/presentation/cli/crawl.ts`
- [x] T013 [US2] Update architecture purpose, pipeline structure, and factory responsibility to document optional case-sensitive title-text filtering in `docs/ARCHITECTURE.md`
- [x] T014 [US2] Run focused unit tests and `npm run quality`, then present the combined-filter implementation and documentation changes for review

**Milestone 3 checkpoint**: Stop after a green quality gate and wait for user confirmation before proceeding.

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Confirm the plan's documentation drift review and provide the user's manual acceptance verification instructions.

- [x] T015 [P] Confirm `docs/QA.md` needs no feature-specific change because the current test locations, unit style, acceptance setup, and quality gates apply unchanged
- [x] T016 [P] Confirm `docs/CICD.md` needs no feature-specific change because branching, publishing, and workflows are unchanged
- [x] T017 Review final changes against the specification, CLI contract, and source-order/ranking criteria in `specs/015-title-text-filter/quickstart.md`
- [x] T018 Provide the user the local acceptance command using the existing `HN_CRAWLER_WEB_PAGE_BASE_URL` and `HN_CRAWLER_BETA=true` setup; do not run Cucumber

**Final checkpoint**: The user runs acceptance manually after reviewing all approved implementation milestones. Any reported failure becomes a focused follow-up milestone with tests and quality gates.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No code changes; review existing structures first.
- **Foundational (Phase 2)**: Acceptance scenario and steps are authored first; T003 depends on the feature scenario shape in T002. T004 runs quality only and must not run Cucumber.
- **User Story 1 (Phase 3)**: Begins after the acceptance-first checkpoint is reviewed. T006 depends on the failing unit coverage in T005.
- **User Story 2 (Phase 4)**: Builds on the isolated filter from User Story 1. Tests T008 and T009 precede the production changes T010–T012. T011 depends on T010 and T006; T012 depends on the request field from T010. T013 documents the implemented scope and can proceed independently of the code edits once behavior is established.
- **Polish (Phase 5)**: Depends on the implementation milestones being approved. Acceptance execution remains user-owned and is not an agent task.

### User Story Dependencies

- **User Story 1 (P1)**: Depends on the reviewed acceptance-first checkpoint; independently proves literal title substring matching.
- **User Story 2 (P2)**: Depends on User Story 1's filter step; extends composition through the factory and CLI and preserves all established options.

### Parallel Opportunities

- T002 can be written alongside preliminary review in T001; T003 follows the scenario shape once agreed in code.
- T005 is a single test-file task and should finish before T006 implementation.
- In User Story 2, T008 and T009 touch different test files and can be authored in parallel; both should fail before implementation tasks begin.
- T010 and T011 modify related request/factory behavior and should be executed sequentially. T012 depends on the request field being available.
- T015 and T016 are independent documentation checks; T013 is a focused architecture-doc edit.

## Parallel Example: User Story 2

```text
Task: T008 Extend pipeline factory unit tests in tests/unit/application/pipeline/factory/factory.test.ts
Task: T009 Extend crawl CLI unit tests in tests/unit/presentation/cli/crawl.test.ts
```

Implement T010–T012 after both test tasks have been written and their new cases shown to fail. Keep milestones sequential and wait for user review between them.

## Implementation Strategy

### MVP First

1. Add the acceptance scenario and step first; do not execute Cucumber.
2. Complete User Story 1: implement and unit-test the pure substring filter step.
3. Stop for review after `npm run quality` passes.

### Incremental Delivery

1. After approval, add factory/request/CLI composition for User Story 2 with failing tests first.
2. Update `docs/ARCHITECTURE.md` to reflect the added title-text filter.
3. Run `npm run quality` and stop for review.
4. Leave `docs/QA.md` and `docs/CICD.md` unchanged after confirming no drift.
5. The user runs the acceptance suite manually at the end.

## Notes

- Every task follows `- [ ] T### [P?] [Story?] Description with file path` formatting; setup, foundational, and polish tasks have no story label.
- `[P]` marks only independent work in separate files.
- Unit cases follow the repository's table-driven `it should ... when ...` style.
- Do not run Cucumber during implementation or at intermediate review gates.
- Each implementation milestone must leave `npm run quality` green and pause for user review before the next milestone.

## Phase 6: Convergence

- [x] T019 Strengthen acceptance coverage for title-text matching with nonempty matching results, no-match empty output, and combinations with title-word filtering and both ranking options per US1/AC1-3, US2/AC1-3, FR-002, FR-005, FR-008, SC-001-SC-005 (partial)
- [x] T020 Forward `titleWordsText` through the crawler use case and assert it in its unit tests, including omitted and explicit empty values, per plan: crawl request/factory boundary (partial)

## Phase 7: Convergence

- [x] T021 Add server-free acceptance coverage using the configured page URL; assert matching output contains the supplied substring and includes at least one result per US1/AC1, FR-002, SC-001
