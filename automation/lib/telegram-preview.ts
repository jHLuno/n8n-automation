interface TelegramPreviewInput {
  draftId: string;
  title: string;
  description: string;
  slug: string;
  body: string;
  validationSummary: string;
}

export function buildTelegramPreview(input: TelegramPreviewInput) {
  const bodyPreview =
    input.body.length > 900 ? `${input.body.slice(0, 900).trim()}...` : input.body;

  return {
    text: [
      `Title: ${input.title}`,
      `Description: ${input.description}`,
      `Slug: ${input.slug}`,
      "",
      bodyPreview,
      "",
      input.validationSummary
    ].join("\n"),
    reply_markup: {
      inline_keyboard: [
        [
          { text: "Edit", callback_data: `edit:${input.draftId}` },
          { text: "Send to Tilda Draft", callback_data: `send:${input.draftId}` }
        ]
      ]
    }
  };
}
