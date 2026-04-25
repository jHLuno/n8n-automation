# SEO Article Writer

Telegram-to-n8n workflow assets for generating Russian SEO/GEO accounting articles for Kazakhstan, reviewing them in Telegram, and creating unpublished Tilda draft pages.

## Contents

- `automation/article-generation.config.json`: stable generation and validation rules.
- `automation/lib/`: tested TypeScript helpers for parsing, validation, previews, Tilda payloads, and n8n scaffold checks.
- `automation/prompts/`: OpenRouter prompt templates.
- `automation/n8n/workflow-outline.json`: importable n8n starter workflow with populated routing, code-node logic, OpenRouter requests, Telegram preview buttons, and Tilda bridge payload delivery.
- `docs/automation/telegram-seo-workflow-setup.md`: setup and operations guide.

## Commands

```bash
npm install
npm test
npm run typecheck
```

## Runtime Notes

The MVP stores active drafts in n8n workflow static memory. It does not use Postgres. Tilda draft creation stays behind the Telegram `Send to Tilda Draft` callback path and is sent to a custom bridge endpoint via `TILDA_DRAFT_ENDPOINT`.
