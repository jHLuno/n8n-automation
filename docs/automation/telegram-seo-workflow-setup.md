# Telegram SEO Workflow Setup

This guide covers the MVP setup for the Telegram-to-OpenRouter-to-Tilda SEO article workflow.

The runtime is n8n deployed on Railway. Active article drafts are stored in n8n workflow static memory while the conversation is in progress. That state is operationally temporary: drafts can expire after an n8n restart, workflow edits, or manual data pruning. Treat Telegram preview state as short-lived and create a Tilda draft only after final approval.

## Required Credentials and Variables

Configure these values in Railway and n8n credentials before activating the workflow:

- `TELEGRAM_BOT_TOKEN`
- `OPENROUTER_API_KEY`
- `TILDA_PUBLIC_KEY`
- `TILDA_SECRET_KEY`
- `TILDA_PROJECT_ID`
- `TILDA_DRAFT_ENDPOINT`

Do not commit credential values to this repository, paste them into prompt files, or store them in workflow notes. Use Railway environment variables and n8n credential storage.

## Repository Artifacts

The repository contains the stable pieces that should be mirrored into n8n:

- `automation/article-generation.config.json`: SEO, GEO, OpenRouter model, formatting, and validation rules.
- `automation/prompts/keyword-generation.md`: keyword generation prompt template.
- `automation/prompts/article-generation.md`: article generation prompt template.
- `automation/prompts/article-revision.md`: Telegram edit-loop revision prompt template.
- `automation/prompts/article-repair.md`: validation repair prompt template.
- `automation/lib/telegram-input.ts`: Telegram message parser and article type inference.
- `automation/lib/article-validation.ts`: deterministic article validation helper.
- `automation/lib/telegram-preview.ts`: Telegram preview and inline button helper.
- `automation/lib/tilda-payload.ts`: Tilda draft page payload helper.
- `automation/n8n/workflow-outline.json`: populated n8n starter workflow with actual routing rules, code-node logic, OpenRouter requests, Telegram preview buttons, edit-loop state handling, and Tilda bridge payload delivery.

## n8n Build Steps

1. Deploy n8n on Railway.
2. Attach a persistent Railway volume for n8n data so workflow definitions, credentials, and execution metadata survive container restarts.
3. Configure Railway environment variables for the required credentials and project ID.
4. Expose the n8n public webhook URL and configure the Telegram bot webhook through the n8n Telegram Trigger node.
5. In n8n, create Telegram, OpenRouter HTTP, and Tilda HTTP credentials using n8n credential storage or Railway environment expressions.
6. Import `automation/n8n/workflow-outline.json` as the starter workflow.
7. Add your Telegram credential to the Telegram nodes.
8. Confirm the OpenRouter HTTP nodes can read `OPENROUTER_API_KEY` from the environment.
9. Set `TILDA_DRAFT_ENDPOINT` to your own bridge service that creates a Tilda draft page from the payload. The official public Tilda export API docs do not document page creation, so this workflow deliberately sends the payload to your own bridge instead of inventing an undocumented endpoint.
10. Review the embedded code in `Route Telegram Event`, `Parse Telegram Input`, `Validate Article`, `Prepare Telegram Preview`, and `Build Tilda Draft Payload`.
11. If you want the prompts to match the markdown files exactly, copy text from `automation/prompts/*.md` into the matching OpenRouter nodes and replace the shorter inline system prompts.
12. Run the validation checklist below. Activate the workflow only after the Telegram, edit-loop, and Tilda bridge tests pass.

## OpenRouter Request Shape

Use the OpenRouter chat completions endpoint:

```text
POST https://openrouter.ai/api/v1/chat/completions
```

Required headers:

```text
Authorization: Bearer {{$env.OPENROUTER_API_KEY}}
Content-Type: application/json
```

Recommended body shape for keyword, article, revision, and repair nodes:

```json
{
  "model": "nvidia/llama-3.1-nemotron-ultra-253b-v1:free",
  "temperature": 0.55,
  "max_tokens": 3500,
  "messages": [
    {
      "role": "system",
      "content": "Prompt template content from automation/prompts."
    },
    {
      "role": "user",
      "content": "JSON input containing topic, article type, city, audience, config, keywords, draft, validation issues, or edit instruction as needed by the node."
    }
  ]
}
```

Use the model, temperature, and token values from `automation/article-generation.config.json` for the specific node. Require JSON output from model calls and validate it before sending a Telegram preview.

## Telegram Test Messages

Plain topic message:

```text
как сдавать 910 форму
```

Expected parser result: topic is the full text, type is `auto`, and inference should classify the article as an explainer topic.

Structured topic message:

```text
topic: аутсорсинг бухгалтерии для ИП в Алматы; type: commercial; city: Алматы; audience: ИП; length: 2600
```

Expected parser result: topic is `аутсорсинг бухгалтерии для ИП в Алматы`, type is `commercial`, city is `Алматы`, audience is `ИП`, and requested length is `2600`.

## Validation Checklist

Before activating the workflow, verify:

- n8n imports `automation/n8n/workflow-outline.json` without import errors.
- Telegram Trigger receives plain messages, edit-instruction messages, and callback queries.
- Parse step returns topic, type, city, audience, requested length, and raw text consistently.
- OpenRouter keyword generation returns valid JSON with primary, high-frequency, medium-tail, long-tail, and GEO keywords.
- OpenRouter article generation returns title, description, body, and keyword metadata in the expected JSON shape.
- Article body is more than 2500 characters and less than 2700 characters.
- Title length is between 55 and 60 characters.
- Description length is between 150 and 160 characters.
- Body uses only allowed inline tags: `b`, `strong`, `i`, `u`, `code`, and `a`.
- Body does not include forbidden block markup, Markdown, lists, tables, emoji, forbidden entities, forbidden special characters, or forbidden phrases from the config.
- Body includes `FAQ`, `CTA`, and `https://buhgalteralmaty.kz`.
- Primary keyword appears in the title, description, and first 500 body characters.
- Keyword coverage meets the configured minimums.
- Failed validation routes through the repair prompt and then re-runs validation.
- Telegram preview includes enough article detail for approval and exposes Edit and Send to Tilda Draft actions.
- Edit callback asks for an instruction, the next Telegram message from that chat is treated as the edit instruction, and the revision path returns to validation before a new preview is sent.
- Send to Tilda Draft sends the prepared payload to your `TILDA_DRAFT_ENDPOINT` bridge and returns the bridge response in Telegram.

## Tilda Publishing Rule

The workflow must create an unpublished Tilda draft only after the operator presses the Send to Tilda Draft button in Telegram. It must not publish pages live, call live publication endpoints, or treat Telegram preview approval as automatic publishing.

The public Tilda export API documentation currently covers content export and synchronization, not page creation. In this repo, draft creation is therefore delegated to a custom bridge endpoint under your control.

## Failure Handling

- Telegram input missing a topic: reply with a short correction message and do not call OpenRouter.
- Unknown article type: default to `auto` and continue with type inference.
- OpenRouter authentication or rate-limit failure: send a Telegram error message, keep the last valid draft state if one exists, and allow retry.
- OpenRouter invalid JSON: route to repair once with the raw model output and expected schema; if repair fails, report the validation errors in Telegram.
- Article validation failure: show compact issue codes in Telegram, run the repair prompt, and require validation to pass before preview.
- Draft state missing after restart or cleanup: tell the operator to start a new article request.
- Tilda credential or API failure: keep the article in Telegram state, report that draft creation failed, and allow Send to Tilda Draft to be retried.
- Tilda draft created successfully: store only the returned draft ID or link needed for Telegram confirmation.

## Future Extraction

After this MVP is verified, move the SEO article writer artifacts under `automation/` and `docs/automation/` to a dedicated folder or repository, separate from the portfolio website.
