# CLI Contract: Title Text Filter

## Crawl invocation

```text
hn-crawler crawl [--title-text <text>] [--title-words <gt:N|le:N>] [--top-comments | --top-points]
```

The existing beta-only URL selection remains unchanged.

## Title-text behavior

- `--title-text <text>` retains entries whose title contains `<text>` as a contiguous, case-sensitive substring.
- A match may occur at any position and does not need to align with a word boundary.
- Text is treated literally, not as a regular expression.
- If the option is omitted, no title-text restriction is applied.
- An explicitly empty string matches every title.
- A crawl with no matching entries succeeds and prints an empty JSON array.

## Combinations and output

- The title-text option may be combined with the title-word rule; entries must pass both filters.
- It may be combined with either existing ranking option. Filtering precedes ranking; without ranking, relative source order is retained.
- Existing candidate limits, output fields, errors, and exit status behavior remain unchanged.
