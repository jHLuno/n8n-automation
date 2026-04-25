import { describe, expect, it } from "vitest";
import config from "../article-generation.config.json";

describe("article generation config", () => {
  it("locks the Russian Kazakhstan SEO article defaults", () => {
    expect(config.targetLanguage).toBe("ru");
    expect(config.targetMarket).toBe("Kazakhstan");
    expect(config.requiredSiteLink).toBe("https://buhgalteralmaty.kz");
    expect(config.articleBody.characters.minExclusive).toBe(2500);
    expect(config.articleBody.characters.maxExclusive).toBe(2700);
    expect(config.articleBody.allowedTags).toEqual([
      "b",
      "strong",
      "i",
      "u",
      "code",
      "a"
    ]);
    expect(config.articleBody.forbiddenTags).toContain("p");
    expect(config.articleBody.forbiddenTags).toContain("ul");
    expect(config.forbiddenPhrases).toContain("в эпоху цифровизации");
    expect(config.keywordCoverage.primaryKeyword.targetDensityPercent).toEqual({
      min: 3,
      max: 5
    });
  });

  it("defines all supported article types and OpenRouter model slots", () => {
    expect(config.allowedArticleTypes).toEqual([
      "service",
      "explainer",
      "commercial",
      "blog",
      "auto"
    ]);
    expect(config.openRouter.models.keywordGeneration).toBeTruthy();
    expect(config.openRouter.models.articleGeneration).toBeTruthy();
    expect(config.openRouter.models.articleRevision).toBeTruthy();
    expect(config.openRouter.models.articleRepair).toBeTruthy();
  });
});
