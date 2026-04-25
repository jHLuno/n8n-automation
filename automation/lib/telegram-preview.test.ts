import { describe, expect, it } from "vitest";
import { buildTelegramPreview } from "./telegram-preview";

describe("buildTelegramPreview", () => {
  it("formats the article review message and callback buttons", () => {
    const preview = buildTelegramPreview({
      draftId: "draft-123",
      title: "Бухгалтерское сопровождение ТОО и ИП в Алматы",
      description: "Описание статьи для проверки перед отправкой в Tilda.",
      slug: "buhgalterskoe-soprovozhdenie-too-ip-almaty",
      body: "Текст статьи ".repeat(80),
      validationSummary: "Validation passed. Keywords covered."
    });

    expect(preview.text).toContain("Title:");
    expect(preview.text).toContain("Description:");
    expect(preview.text).toContain("Validation passed");
    expect(preview.reply_markup.inline_keyboard).toEqual([
      [
        { text: "Edit", callback_data: "edit:draft-123" },
        { text: "Send to Tilda Draft", callback_data: "send:draft-123" }
      ]
    ]);
  });
});
