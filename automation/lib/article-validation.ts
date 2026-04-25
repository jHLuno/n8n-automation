import type {
  ArticleDraft,
  KeywordSet,
  ValidationIssue,
  ValidationResult
} from "./types";

interface ArticleGenerationConfig {
  requiredSiteLink: string;
  articleBody: {
    characters: {
      minExclusive: number;
      maxExclusive: number;
    };
    allowedTags: string[];
    forbiddenTags: string[];
    forbiddenEntities: string[];
    forbiddenSpecialCharacters: string[];
    requiredSections: string[];
  };
  title: {
    minCharacters: number;
    maxCharacters: number;
  };
  description: {
    minCharacters: number;
    maxCharacters: number;
  };
  keywordCoverage: {
    primaryKeyword: {
      mustAppearInTitle: boolean;
      mustAppearInDescription: boolean;
      mustAppearInFirstBodyCharacters: number;
      targetDensityPercent: {
        min: number;
        max: number;
      };
    };
    minimumHighFrequencyKeywords: number;
    minimumMediumTailKeywords: number;
    minimumLongTailKeywords: number;
    minimumGeoKeywords: number;
  };
  forbiddenPhrases: string[];
}

function characterLength(value: string): number {
  return Array.from(value).length;
}

function firstCharacters(value: string, length: number): string {
  return Array.from(value).slice(0, length).join("");
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function countOccurrences(haystack: string, needle: string): number {
  const normalizedNeedle = normalize(needle);
  if (!normalizedNeedle) {
    return 0;
  }

  const pattern = new RegExp(escapeRegExp(normalizedNeedle), "g");
  return normalize(haystack).match(pattern)?.length ?? 0;
}

function countCoveredKeywords(body: string, keywords: string[]): number {
  return keywords.filter((keyword) => countOccurrences(body, keyword) > 0).length;
}

function pushIssue(issues: ValidationIssue[], code: string, message: string): void {
  issues.push({ code, message });
}

function hasForbiddenTag(body: string, tag: string): boolean {
  return new RegExp(`<\\/?${escapeRegExp(tag)}(?:\\s|>|/)`, "i").test(body);
}

interface ParsedAttribute {
  name: string;
  value: string | null;
}

interface ParsedTag {
  name: string;
  closing: boolean;
  attributes: ParsedAttribute[];
}

function parseAttributes(rawAttributes: string): ParsedAttribute[] {
  const attributeMatches = rawAttributes.matchAll(
    /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g
  );

  return Array.from(attributeMatches, (attributeMatch) => ({
    name: attributeMatch[1].toLowerCase(),
    value: attributeMatch[2] ?? attributeMatch[3] ?? attributeMatch[4] ?? null
  }));
}

function extractTags(body: string): ParsedTag[] {
  const tagMatches = body.matchAll(
    /<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9-]*)([^<>]*?)\/?\s*>/g
  );

  return Array.from(tagMatches, (tagMatch) => ({
    name: tagMatch[2].toLowerCase(),
    closing: tagMatch[1] === "/",
    attributes: parseAttributes(tagMatch[3])
  }));
}

export function validateArticleDraft(
  draft: ArticleDraft,
  keywords: KeywordSet,
  config: ArticleGenerationConfig
): ValidationResult {
  const issues: ValidationIssue[] = [];
  const bodyCharacters = characterLength(draft.body);
  const titleCharacters = characterLength(draft.title);
  const descriptionCharacters = characterLength(draft.description);

  if (bodyCharacters <= config.articleBody.characters.minExclusive) {
    pushIssue(
      issues,
      "body_too_short",
      `Body must be more than ${config.articleBody.characters.minExclusive} characters.`
    );
  }

  if (bodyCharacters >= config.articleBody.characters.maxExclusive) {
    pushIssue(
      issues,
      "body_too_long",
      `Body must be less than ${config.articleBody.characters.maxExclusive} characters.`
    );
  }

  if (titleCharacters < config.title.minCharacters) {
    pushIssue(issues, "title_too_short", "Title is shorter than the configured minimum.");
  }

  if (titleCharacters > config.title.maxCharacters) {
    pushIssue(issues, "title_too_long", "Title is longer than the configured maximum.");
  }

  if (descriptionCharacters < config.description.minCharacters) {
    pushIssue(
      issues,
      "description_too_short",
      "Description is shorter than the configured minimum."
    );
  }

  if (descriptionCharacters > config.description.maxCharacters) {
    pushIssue(
      issues,
      "description_too_long",
      "Description is longer than the configured maximum."
    );
  }

  for (const tag of config.articleBody.forbiddenTags) {
    if (hasForbiddenTag(draft.body, tag)) {
      pushIssue(issues, "forbidden_tag", `Forbidden tag found: ${tag}.`);
    }
  }

  const tags = extractTags(draft.body);
  const anchorHrefs: string[] = [];
  const allHrefs: string[] = [];
  let anchorCount = 0;

  for (const tag of tags) {
    if (!config.articleBody.allowedTags.includes(tag.name)) {
      pushIssue(issues, "unsupported_tag", `Unsupported tag found: ${tag.name}.`);
    }

    if (tag.closing) {
      continue;
    }

    if (tag.name === "a") {
      anchorCount += 1;
    }

    for (const attribute of tag.attributes) {
      const isEventHandler = /^on/i.test(attribute.name);
      const isSupportedAnchorHref = tag.name === "a" && attribute.name === "href";

      if (isEventHandler) {
        pushIssue(
          issues,
          "unsafe_attribute",
          `Unsafe event handler attribute found: ${attribute.name}.`
        );
      }

      if (!isSupportedAnchorHref) {
        pushIssue(
          issues,
          "unsupported_attribute",
          `Unsupported attribute found on ${tag.name}: ${attribute.name}.`
        );
      }

      if (attribute.name === "href") {
        const href = attribute.value ?? "";
        allHrefs.push(href);

        if (tag.name === "a") {
          anchorHrefs.push(href);
        }

        if (href !== config.requiredSiteLink) {
          pushIssue(issues, "unexpected_link", `Unexpected link found: ${href}.`);
        }
      }
    }
  }

  for (const entity of config.articleBody.forbiddenEntities) {
    if (draft.body.includes(entity)) {
      pushIssue(issues, "forbidden_entity", `Forbidden entity found: ${entity}.`);
    }
  }

  for (const char of config.articleBody.forbiddenSpecialCharacters) {
    if (draft.body.includes(char)) {
      pushIssue(issues, "forbidden_special_character", `Forbidden character found: ${char}.`);
    }
  }

  for (const phrase of config.forbiddenPhrases) {
    if (normalize(draft.body).includes(normalize(phrase))) {
      pushIssue(issues, "forbidden_phrase", `Forbidden phrase found: ${phrase}.`);
    }
  }

  const requiredSiteLinkCount = anchorHrefs.filter(
    (href) => href === config.requiredSiteLink
  ).length;

  if (requiredSiteLinkCount !== 1) {
    pushIssue(
      issues,
      "site_link_missing",
      "Body must contain exactly one anchor with the required site link."
    );
  }

  if ((anchorCount !== 1 || allHrefs.length !== 1) && requiredSiteLinkCount === 1) {
    pushIssue(
      issues,
      "unexpected_link",
      "Body must not contain additional anchors or links."
    );
  }

  for (const section of config.articleBody.requiredSections) {
    if (!normalize(draft.body).includes(normalize(section))) {
      pushIssue(
        issues,
        `${normalize(section)}_missing`,
        `Required section is missing: ${section}.`
      );
    }
  }

  if (
    config.keywordCoverage.primaryKeyword.mustAppearInTitle &&
    countOccurrences(draft.title, keywords.primary_keyword) === 0
  ) {
    pushIssue(issues, "primary_keyword_missing_title", "Primary keyword is missing from title.");
  }

  if (
    config.keywordCoverage.primaryKeyword.mustAppearInDescription &&
    countOccurrences(draft.description, keywords.primary_keyword) === 0
  ) {
    pushIssue(
      issues,
      "primary_keyword_missing_description",
      "Primary keyword is missing from description."
    );
  }

  const firstBodySegment = firstCharacters(
    draft.body,
    config.keywordCoverage.primaryKeyword.mustAppearInFirstBodyCharacters
  );
  if (countOccurrences(firstBodySegment, keywords.primary_keyword) === 0) {
    pushIssue(
      issues,
      "primary_keyword_missing_body_start",
      "Primary keyword is missing from the first body segment."
    );
  }

  const primaryOccurrences = countOccurrences(draft.body, keywords.primary_keyword);
  const bodyWords = normalize(draft.body)
    .split(/\s+/)
    .filter(Boolean).length;
  const primaryDensity =
    bodyWords > 0 ? Number(((primaryOccurrences / bodyWords) * 100).toFixed(2)) : 0;

  if (primaryDensity < config.keywordCoverage.primaryKeyword.targetDensityPercent.min) {
    pushIssue(
      issues,
      "primary_keyword_density_low",
      "Primary keyword density is below the configured minimum."
    );
  }

  if (primaryDensity > config.keywordCoverage.primaryKeyword.targetDensityPercent.max) {
    pushIssue(
      issues,
      "primary_keyword_density_high",
      "Primary keyword density is above the configured maximum."
    );
  }

  const highFrequencyCovered = countCoveredKeywords(
    draft.body,
    keywords.high_frequency_keywords
  );
  const mediumTailCovered = countCoveredKeywords(draft.body, keywords.medium_tail_keywords);
  const longTailCovered = countCoveredKeywords(draft.body, keywords.long_tail_keywords);
  const geoCovered = countCoveredKeywords(draft.body, keywords.geo_keywords);

  if (highFrequencyCovered < config.keywordCoverage.minimumHighFrequencyKeywords) {
    pushIssue(issues, "high_frequency_coverage_low", "Not enough high-frequency keywords used.");
  }

  if (mediumTailCovered < config.keywordCoverage.minimumMediumTailKeywords) {
    pushIssue(issues, "medium_tail_coverage_low", "Not enough medium-tail keywords used.");
  }

  if (longTailCovered < config.keywordCoverage.minimumLongTailKeywords) {
    pushIssue(issues, "long_tail_coverage_low", "Not enough long-tail keywords used.");
  }

  if (geoCovered < config.keywordCoverage.minimumGeoKeywords) {
    pushIssue(issues, "geo_coverage_low", "Not enough geo keywords used.");
  }

  return {
    valid: issues.length === 0,
    issues,
    stats: {
      bodyCharacters,
      titleCharacters,
      descriptionCharacters,
      primaryOccurrences,
      primaryDensity,
      highFrequencyCovered,
      mediumTailCovered,
      longTailCovered,
      geoCovered
    }
  };
}
