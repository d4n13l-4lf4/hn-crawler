# Feature Specification: Title Text Filter

**Feature Branch**: `[015-title-text-filter]`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "The user will be able to filter entries whose title contains a given text. This new option can be used alongside the existing ones. For instance, `hn-crawl --title-text \"some text\"`. The crawler should filter entries whose title contains the given text case-sensitive."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Find Entries by Title Text (Priority: P1)

As a crawler user, I want to provide text to match in entry titles, so that I can focus results on entries whose titles contain that exact case-sensitive text.

**Why this priority**: This is the primary value of the feature: narrowing crawl results by a phrase or fragment meaningful to the user.

**Independent Test**: Run a crawl against a deterministic set of entries with matching, non-matching, and differently cased titles; verify that only titles containing the supplied text with matching case are returned.

**Acceptance Scenarios**:

1. **Given** entries with titles that contain `some text`, titles that do not contain it, and titles that contain a differently cased version, **When** the user runs a crawl with `--title-text "some text"`, **Then** only entries whose title contains the exact case-sensitive text are returned.
2. **Given** no candidate title contains the supplied text, **When** the user runs a crawl with `--title-text "some text"`, **Then** the crawl succeeds and returns an empty result set.
3. **Given** a title contains the supplied text at its beginning, middle, or end, **When** the user runs the text filter, **Then** that entry is included.

---

### User Story 2 - Combine Title Text with Existing Options (Priority: P2)

As a crawler user, I want to use the title text filter alongside the existing title-word and ranking options, so that I can narrow results and apply the other requested criteria in one crawl.

**Why this priority**: Combining filters and ranking lets users express useful queries without multiple crawls, while the text filter remains independently useful.

**Independent Test**: Run crawls with the text filter alongside each supported existing filter and ranking option; verify that returned entries satisfy all selected filters and are ordered only according to a selected ranking option.

**Acceptance Scenarios**:

1. **Given** entries that vary by title text and title word count, **When** the user supplies `--title-text` together with `--title-words`, **Then** only entries satisfying both filters are returned.
2. **Given** entries that match the supplied title text and have varied ranking metrics, **When** the user supplies `--title-text` with a ranking option, **Then** matching entries are ordered according to the selected ranking metric.
3. **Given** entries that vary by title text, title word count, and ranking metrics, **When** the user supplies the text filter, title-word filter, and ranking option together, **Then** only entries satisfying both filters are returned in the selected ranking order.

### Edge Cases

- Matching is case-sensitive: text with different letter casing does not match.
- A match may occur anywhere in the title; it need not be a whole word or at a word boundary.
- If the supplied text is empty, no title restriction is applied. This follows standard substring-search behavior, where every title contains the empty string.
- If no entries match, the crawl succeeds with an empty result.
- Existing options continue to apply their established behavior when combined with the text filter; only explicitly selected filtering and ranking operations are applied.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: The crawl command MUST accept an optional `--title-text <text>` option with one text value.
- **FR-002**: When `--title-text` is supplied, the crawler MUST retain an entry only when its title contains the supplied text as a contiguous substring, using case-sensitive comparison.
- **FR-003**: The text match MUST be allowed at any position within the title and MUST NOT require a whole-word match.
- **FR-004**: When the text filter is not supplied, the crawler MUST NOT apply a title-text restriction.
- **FR-005**: The title-text filter MUST be combinable with the existing title-word filter and either existing ranking option; when multiple filters are selected, an entry MUST satisfy every selected filter.
- **FR-006**: When a ranking option is selected with the title-text filter, matching entries MUST be ranked according to the existing selected ranking behavior; without a ranking option, matching entries MUST preserve source order.
- **FR-007**: When the supplied text is empty, all entries MUST satisfy the title-text filter.
- **FR-008**: When no entries satisfy the selected filters, the crawl MUST complete successfully and return an empty result set.

### Key Entities _(include if feature involves data)_

- **Title text filter**: An optional user-supplied text value used to determine whether an entry's title contains a case-sensitive substring.
- **Crawl entry**: An existing Hacker News entry with a title and other crawl fields; its title is evaluated against each selected title filter.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: In deterministic crawls, 100% of returned entries contain the supplied text in their titles with matching case, and no non-matching entries are returned.
- **SC-002**: Titles containing the text at the beginning, middle, or end are all included, while differently cased matches are excluded.
- **SC-003**: In combined-filter crawls, 100% of returned entries satisfy every selected filter.
- **SC-004**: In crawls without an explicit ranking option, filtered results remain in their original source order; when ranking is selected, the filtered results follow that ranking.
- **SC-005**: When no titles satisfy the selected filters, the command completes successfully and returns an empty result set.

## Assumptions

- The new option is added to the existing crawl command and uses the exact option name `--title-text`, as shown in the example.
- The supplied value is treated literally as text, not as a regular expression or a set of words.
- Standard substring semantics apply to empty text, so it matches every title.
- Existing title-word filtering, ranking, candidate limits, output format, and error behavior remain as currently specified when the new filter is used alongside them.
- The `hn-crawl` name in the example is the user's intended executable name; command naming details do not change the filter behavior requirements.
