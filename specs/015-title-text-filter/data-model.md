# Data Model: Title Text Filter

## Existing crawl entry

The feature uses the existing entry entity and does not change its serialized fields.

| Property            | Meaning                  | Use in this feature                                                               |
| ------------------- | ------------------------ | --------------------------------------------------------------------------------- |
| Title               | Existing title text      | Compared with the optional literal title-text filter and existing title-word rule |
| Rank                | Original source position | Preserves observable source order when no ranking is selected                     |
| Points and comments | Existing ranking values  | Used only when the corresponding existing ranking option is selected              |

## Crawl request and pipeline configuration

The crawl request and pipeline configuration gain an optional `titleWordsText` string corresponding to the CLI's `--title-text <text>` option.

| Value            | Meaning                       | Rule                                                                                    |
| ---------------- | ----------------------------- | --------------------------------------------------------------------------------------- |
| Omitted          | No title-text filter selected | All candidate titles remain eligible for this filter                                    |
| Non-empty string | Requested substring           | Retain a title only if it contains the exact string with matching case, at any position |
| Empty string     | Explicit empty substring      | Matches every title under standard substring semantics                                  |

The text is literal and is not interpreted as a regular expression. It composes with the optional title-word rule; entries must satisfy every selected filter. The optional ranking remains after filtering, and ties follow existing ordering rules.

## Processing boundaries

- The crawler continues to process the existing candidate set of up to 30 entries.
- The entry shape and CLI JSON output remain unchanged.
- Usage storage schema is unchanged; recording a new filter description is not part of this feature unless separately requested.
