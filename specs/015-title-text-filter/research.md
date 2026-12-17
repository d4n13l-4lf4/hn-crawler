# Research: Title Text Filter

## Decision: Implement a dedicated application pipeline step using literal substring matching

**Decision**: Add the requested `filter-title-word-text.ts` step under `src/application/pipeline/steps`. Build its predicate from the entry title and the supplied text using case-sensitive contiguous substring semantics, and reuse the existing pure `filter` operator.

**Rationale**: This is an independent filter that composes with the existing title-word step and ranking operator. The existing pipeline already uses async generators and a pure filter operator, so no domain or infrastructure layer is needed.

**Alternatives considered**: Put matching in the CLI; rejected because filtering belongs to the application pipeline and would couple presentation to entry processing. Add a separate domain policy; not needed for the simple literal substring rule and would add an abstraction without a current domain reuse need.

## Decision: Use `titleWordsText` as the optional factory configuration property

**Decision**: Add `titleWordsText?: string` to the existing pipeline factory configuration and the application crawler request/factory input, then pass the CLI option through unchanged.

**Rationale**: This follows the user's requested property and keeps the configuration boundary in the application layer. Keeping the value as a string preserves literal text, spaces, and case.

**Alternatives considered**: Rename it to `titleText`; not selected because the user explicitly requested `titleWordsText`. Put it in environment configuration; rejected because it is a per-invocation CLI option.

## Decision: Preserve omission separately from an explicit empty string

**Decision**: Compose the step when `titleWordsText !== undefined`, so absent input disables the filter while an explicit empty string follows the specification's standard substring rule and matches all titles.

**Rationale**: A truthiness check would conflate omission with an explicitly supplied empty value. The spec records that the empty substring matches every title.

**Alternatives considered**: Reject empty values; the feature description does not request validation and the accepted specification explicitly defines empty-string behavior. Normalize empty input to omitted; rejected because it blurs the distinction at the pipeline boundary despite equivalent filtering output today.

## Decision: Keep filter composition before optional ranking

**Decision**: When present, apply title-word and title-text filters before the existing ranking step. When ranking is absent, retain the relative source order of entries that pass the selected filters.

**Rationale**: This extends the established pipeline composition and meets the spec's conjunction and ordering requirements. The candidate set remains the existing first 30 entries.

**Alternatives considered**: Rank before filtering; unnecessary and inconsistent with existing pipeline behavior. Replace current title-word filtering; rejected because both options are explicitly combinable.

## Decision: Update architecture guidance only where the feature changes documented scope

**Decision**: Update `docs/ARCHITECTURE.md` purpose, pipeline step listing, and pipeline factory responsibility to mention title-text filtering. No `docs/QA.md` or `docs/CICD.md` changes are needed.

**Rationale**: Architecture currently describes only title-word filtering, while QA already documents the unit and acceptance test conventions and CI/CD remains unchanged. The feature changes no quality gate, workflow, release, or branch behavior.

**Alternatives considered**: Leave architecture documentation unchanged; rejected because it would become stale. Revise QA or CI/CD; rejected because current guidance already applies without changes.
