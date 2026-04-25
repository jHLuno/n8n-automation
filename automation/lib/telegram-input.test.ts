import { describe, expect, it } from "vitest";
import { inferArticleType, parseTelegramInput } from "./telegram-input";

describe("parseTelegramInput", () => {
  it("parses structured Telegram input", () => {
    const result = parseTelegramInput(
      "topic: аутсорсинг бухгалтерии для ИП в Алматы; type: commercial; city: Алматы; audience: ИП; length: 2600"
    );

    expect(result).toEqual({
      topic: "аутсорсинг бухгалтерии для ИП в Алматы",
      type: "commercial",
      city: "Алматы",
      audience: "ИП",
      requestedLength: 2600,
      rawText:
        "topic: аутсорсинг бухгалтерии для ИП в Алматы; type: commercial; city: Алматы; audience: ИП; length: 2600"
    });
  });

  it("parses newline-separated structured Telegram input", () => {
    const result = parseTelegramInput(`topic: аутсорсинг бухгалтерии для ИП в Алматы
type: commercial
city: Алматы
audience: ИП
length: 2600`);

    expect(result).toEqual({
      topic: "аутсорсинг бухгалтерии для ИП в Алматы",
      type: "commercial",
      city: "Алматы",
      audience: "ИП",
      requestedLength: 2600,
      rawText:
        "topic: аутсорсинг бухгалтерии для ИП в Алматы type: commercial city: Алматы audience: ИП length: 2600"
    });
  });

  it("accepts a plain topic and defaults type to auto", () => {
    const result = parseTelegramInput("как сдавать 910 форму");

    expect(result.topic).toBe("как сдавать 910 форму");
    expect(result.type).toBe("auto");
    expect(result.city).toBeUndefined();
    expect(result.audience).toBeUndefined();
    expect(result.requestedLength).toBeUndefined();
  });

  it("throws a clear error when topic is missing", () => {
    expect(() => parseTelegramInput("city: Алматы; type: blog")).toThrow(
      "Telegram message must include a topic"
    );
  });

  it("ignores invalid length values", () => {
    for (const length of ["25oo", "0", "-1"]) {
      const result = parseTelegramInput(`topic: как сдавать 910 форму; length: ${length}`);

      expect(result.requestedLength).toBeUndefined();
    }
  });
});

describe("inferArticleType", () => {
  it("detects explainer topics", () => {
    expect(inferArticleType("как сдавать 910 форму")).toBe("explainer");
  });

  it("detects explainer topics that start with Cyrillic как", () => {
    expect(inferArticleType("как открыть ИП")).toBe("explainer");
  });

  it("detects commercial topics", () => {
    expect(inferArticleType("аутсорсинг бухгалтерии для ИП в Алматы")).toBe(
      "commercial"
    );
  });

  it("detects service topics", () => {
    expect(inferArticleType("бухгалтерское сопровождение ТОО")).toBe("service");
  });
});
