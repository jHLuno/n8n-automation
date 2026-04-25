import { describe, expect, it } from "vitest";
import { createSlug } from "./slug";

describe("createSlug", () => {
  it("transliterates Russian text into a URL-safe slug", () => {
    expect(createSlug("Бухгалтерское сопровождение ТОО в Алматы")).toBe(
      "buhgalterskoe-soprovozhdenie-too-v-almaty"
    );
  });

  it("removes unsupported characters and collapses separators", () => {
    expect(createSlug("910 форма: как сдавать?")).toBe("910-forma-kak-sdavat");
  });

  it("transliterates Kazakh Cyrillic text into a stable ASCII slug", () => {
    expect(createSlug("Қазақ тіліндегі бухгалтерлік есеп")).toBe(
      "kazak-tilindegi-buhgalterlik-esep"
    );
  });

  it("does not return a trailing hyphen after length capping", () => {
    const slug = createSlug(`${"а".repeat(89)} тест`);

    expect(slug).toHaveLength(89);
    expect(slug).not.toMatch(/-$/);
  });
});
