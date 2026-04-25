import type { ArticleType, ParsedTelegramRequest } from "./types";

const allowedTypes = new Set<ArticleType>([
  "service",
  "explainer",
  "commercial",
  "blog",
  "auto"
]);

function normalizeText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function hasToken(text: string, token: string): boolean {
  const tokenPattern = new RegExp(
    `(^|[^\\p{L}\\p{N}_])${token}(?=$|[^\\p{L}\\p{N}_])`,
    "iu"
  );

  return tokenPattern.test(text);
}

function parsePositiveInteger(value: string | undefined): number | undefined {
  if (!value || !/^[1-9]\d*$/.test(value)) {
    return undefined;
  }

  return Number.parseInt(value, 10);
}

export function inferArticleType(topic: string): ArticleType {
  const normalized = topic.toLowerCase();

  if (
    hasToken(normalized, "как") ||
    /форма|сдать|сдавать|налог|отчет|деклараци/.test(normalized)
  ) {
    return "explainer";
  }

  if (/аутсорсинг|стоимость|цена|заказать|услуг/.test(normalized)) {
    return "commercial";
  }

  if (/сопровождение|ведение|обслуживание/.test(normalized)) {
    return "service";
  }

  return "blog";
}

export function parseTelegramInput(rawText: string): ParsedTelegramRequest {
  const text = normalizeText(rawText);
  if (!text) {
    throw new Error("Telegram message must include a topic");
  }

  const fields = new Map<string, string>();
  for (const part of rawText.split(/[;\r\n]+/)) {
    const separatorIndex = part.indexOf(":");
    if (separatorIndex === -1) {
      continue;
    }

    const key = normalizeText(part.slice(0, separatorIndex)).toLowerCase();
    const value = normalizeText(part.slice(separatorIndex + 1));
    if (key && value) {
      fields.set(key, value);
    }
  }

  const explicitTopic = fields.get("topic");
  const topic = explicitTopic ?? (fields.size === 0 ? text : "");
  if (!topic) {
    throw new Error("Telegram message must include a topic");
  }

  const rawType = fields.get("type")?.toLowerCase() as ArticleType | undefined;
  const type = rawType && allowedTypes.has(rawType) ? rawType : "auto";
  const requestedLength = parsePositiveInteger(fields.get("length"));

  return {
    topic,
    type,
    city: fields.get("city"),
    audience: fields.get("audience"),
    requestedLength: Number.isFinite(requestedLength) ? requestedLength : undefined,
    rawText: text
  };
}
