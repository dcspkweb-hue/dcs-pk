# Solution showcase files

Each `.md` file in this folder becomes a page at `/portfolio/<slug>`. Files whose names start with `_` (like this one) are ignored.

The pages are also added automatically to the "What we build" grid on `/portfolio`, the "Related" links on the matching service page, `sitemap.xml` and `llms.txt`. JSON-LD (WebPage, Service, Offer, BreadcrumbList, FAQPage) is generated from the frontmatter and the FAQ section.

## Frontmatter

One `key: value` per line between `---` lines.

| Key | Required | Notes |
| --- | --- | --- |
| title | yes | Page H1 |
| slug | yes | URL; must match the file name |
| service | yes | A service slug, e.g. `web-design-development` |
| category | yes | Short label shown on the badge |
| order | no | Sort order in grids (lower first) |
| summary | yes | Lead paragraph and card text |
| metaTitle | yes | Keep it under about 60 characters |
| metaDescription | yes | Keep it under about 158 characters |
| keywords | no | Comma-separated |
| timeline | no | e.g. `2–4 weeks` |
| priceFrom | no | A number in PKR, used in the Offer schema |
| priceNote | no | Free text about pricing |
| stack, industries, deliverables, cities, posts | no | Separate items with ` \| ` |
| course | no | A course slug |
| image | no | A path under `/public` |
| updated | yes | `YYYY-MM-DD` |

## Body

- Use `##` and `###` headings, paragraphs, lists, `**bold**`, `*italic*` and `[links](/path)`.
- Put the FAQs last, under `## Frequently asked questions`, with each question as a `###` heading followed by its answer paragraph. They are rendered as the FAQ accordion and the FAQPage schema.
- Use only facts that are true for the service (prices, timelines, tools). These pages are example scopes, not client case studies, so don't name clients or claim results.
