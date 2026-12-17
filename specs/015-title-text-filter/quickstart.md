# Quickstart: Title Text Filter

## Prerequisites

- Node.js version from `.nvmrc` and project dependencies installed.
- For user-run acceptance validation, a deterministic page configured through `HN_CRAWLER_WEB_PAGE_BASE_URL` and the beta URL option enabled as required by the existing acceptance setup.

## Quality validation during implementation

For each approved code milestone, run:

```bash
npm run quality
```

Do not run Cucumber during the implementation milestones. The user runs acceptance at the end using the project's configured local acceptance command.

## Expected behavior

| Invocation                                                | Expected result                                                        |
| --------------------------------------------------------- | ---------------------------------------------------------------------- |
| `hn-crawler crawl --title-text "some text"`               | Only titles containing the exact case-sensitive substring are returned |
| `hn-crawler crawl --title-text "text" --title-words gt:5` | Entries must satisfy both the substring and word-count filters         |
| `hn-crawler crawl --title-text "text" --top-comments`     | Matching entries are ranked by comments descending                     |
| `hn-crawler crawl --title-text "text" --top-points`       | Matching entries are ranked by points descending                       |
| `hn-crawler crawl --title-text ""`                        | All entries pass this filter; other selected options still apply       |
| `hn-crawler crawl --title-text "no matching title"`       | Successful empty JSON result when no candidate title matches           |

See [CLI contract](contracts/cli-command.md) and [data model](data-model.md) for the full behavior.
