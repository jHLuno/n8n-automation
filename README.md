# SEO Article Writer

Telegram-to-n8n workflow assets for generating Russian SEO/GEO accounting articles for Kazakhstan, reviewing them in Telegram, and creating unpublished Tilda draft pages.

## Contents

- `automation/article-generation.config.json`: stable generation and validation rules.
- `automation/lib/`: tested TypeScript helpers for parsing, validation, previews, Tilda payloads, and n8n scaffold checks.
- `automation/prompts/`: OpenRouter prompt templates.
- `automation/n8n/workflow-outline.json`: importable n8n scaffold, not a fully wired production workflow.
- `docs/automation/telegram-seo-workflow-setup.md`: setup and operations guide.

## Commands

```bash
npm install
npm test
npm run typecheck
```

## Runtime Notes

The MVP stores active drafts in n8n execution/workflow memory. It does not use Postgres. Tilda page creation must stay behind the Telegram `Send to Tilda Draft` callback path.
