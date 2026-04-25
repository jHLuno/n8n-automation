import { describe, expect, it } from "vitest";
import config from "../article-generation.config.json";
import { validateArticleDraft } from "./article-validation";
import type { ArticleDraft, KeywordSet } from "./types";

const keywords: KeywordSet = {
  primary_keyword: "бухгалтерское сопровождение",
  high_frequency_keywords: [
    "бухгалтерские услуги",
    "бухгалтер Алматы",
    "ведение бухгалтерии"
  ],
  medium_tail_keywords: [
    "бухгалтерское сопровождение ТОО",
    "бухгалтерские услуги для ИП"
  ],
  long_tail_keywords: [
    "бухгалтерское сопровождение ТОО в Алматы",
    "ведение бухгалтерии для малого бизнеса"
  ],
  geo_keywords: ["Алматы", "Казахстан"],
  search_intent: "commercial",
  recommended_angle: "Explain the service value for small business owners"
};

function longBody(extra = ""): string {
  const base =
    "<b>Бухгалтерское сопровождение для бизнеса</b> " +
    "<strong>бухгалтерское сопровождение</strong> помогает ИП и ТОО в Алматы вести учет без лишних рисков. " +
    "Бухгалтерские услуги нужны, когда владелец хочет видеть налоги, отчеты и платежи заранее. " +
    "Ведение бухгалтерии включает проверку первичных документов, расчет налогов и подготовку отчетности. " +
    "Бухгалтер Алматы может разобрать типовой пример: компания получает оплату от клиентов, фиксирует расходы и заранее готовит форму отчетности. " +
    "Бухгалтерское сопровождение ТОО полезно, если есть сотрудники, договоры и регулярные платежи. " +
    "Бухгалтерские услуги для ИП помогают не пропустить сроки и понять, какие документы нужны. " +
    "Бухгалтерское сопровождение ТОО в Алматы особенно важно для компаний, которые работают с поставщиками в Казахстане. " +
    "Ведение бухгалтерии для малого бизнеса снижает риск ошибок в документах. " +
    "<b>FAQ</b> Вопрос: когда обращаться к бухгалтеру? Ответ: когда появляются регулярные операции, сотрудники или налоговые отчеты. " +
    "<b>CTA</b> Оставьте заявку, чтобы получить понятную консультацию по учету для вашего бизнеса. ";

  const requiredLink = '<a href="https://buhgalteralmaty.kz">https://buhgalteralmaty.kz</a> ';

  return `${requiredLink}${(base + extra).repeat(8)}`.slice(0, 2601);
}

const validDraft: ArticleDraft = {
  title: "Бухгалтерское сопровождение ИП и ТОО в Алматы без ошибок",
  description:
    "Бухгалтерское сопровождение для ИП и ТОО в Алматы: учет, отчеты, налоги и понятная помощь бизнесу в Казахстане без лишней нагрузки и лишних рисков для вас.",
  slug: "buhgalterskoe-soprovozhdenie-too-ip-almaty",
  body: longBody(),
  keyword_usage_notes: "Primary and group keywords included naturally.",
  geo_notes: "Алматы and Казахстан are included.",
  compliance_notes: "Facts are general and examples are framed safely."
};

function issueCodesFor(draft: ArticleDraft): string[] {
  return validateArticleDraft(draft, keywords, config).issues.map((issue) => issue.code);
}

describe("validateArticleDraft", () => {
  it("accepts a valid draft", () => {
    const result = validateArticleDraft(validDraft, keywords, config);

    expect(result.valid).toBe(true);
    expect(result.issues).toEqual([]);
    expect(result.stats.bodyCharacters).toBeGreaterThan(2500);
    expect(result.stats.bodyCharacters).toBeLessThan(2700);
  });

  it("rejects forbidden tags", () => {
    const result = validateArticleDraft(
      { ...validDraft, body: `${validDraft.body}<p>bad</p>` },
      keywords,
      config
    );

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain("forbidden_tag");
  });

  it("rejects missing keyword coverage", () => {
    const result = validateArticleDraft(
      {
        ...validDraft,
        body: "простой русский текст ".repeat(135)
      },
      keywords,
      config
    );

    expect(result.valid).toBe(false);
    expect(result.issues.map((issue) => issue.code)).toContain(
      "primary_keyword_missing_body_start"
    );
    expect(result.issues.map((issue) => issue.code)).toContain(
      "high_frequency_coverage_low"
    );
  });

  it("rejects low primary keyword density", () => {
    const lowDensityBody = (
      "<b>Бухгалтерское сопровождение для бизнеса</b> " +
      "Бухгалтерские услуги нужны, когда владелец хочет видеть налоги, отчеты и платежи заранее. " +
      "Ведение бухгалтерии включает проверку первичных документов, расчет налогов и подготовку отчетности. " +
      "Бухгалтер Алматы может разобрать типовой пример для компании в Алматы. " +
      "Бухгалтерское сопровождение ТОО полезно, если есть сотрудники и регулярные платежи. " +
      "Бухгалтерские услуги для ИП помогают не пропустить сроки и понять документы. " +
      "Бухгалтерское сопровождение ТОО в Алматы важно для компаний, которые работают с поставщиками в Казахстане. " +
      "Ведение бухгалтерии для малого бизнеса снижает риск ошибок в документах. " +
      '<a href="https://buhgalteralmaty.kz">https://buhgalteralmaty.kz</a> ' +
      "<b>FAQ</b> Вопрос: когда обращаться к бухгалтеру? Ответ: когда появляются операции, сотрудники или отчеты. " +
      "<b>CTA</b> Оставьте заявку, чтобы получить понятную консультацию по учету для вашего бизнеса. " +
      "Специалист проверяет документы, сроки, платежи, договоры, акты, счета, расходы и доходы бизнеса заранее. ".repeat(
        18
      )
    ).slice(0, 2601);

    expect(issueCodesFor({ ...validDraft, body: lowDensityBody })).toContain(
      "primary_keyword_density_low"
    );
  });

  it("rejects high primary keyword density", () => {
    const highDensityBody = (
      "<b>Бухгалтерское сопровождение для бизнеса</b> " +
      "Бухгалтерские услуги помогают ИП и ТОО в Алматы видеть налоги и отчеты заранее. " +
      "Ведение бухгалтерии включает проверку документов и подготовку отчетности. " +
      "Бухгалтер Алматы объясняет сроки и платежи понятным языком. " +
      "Бухгалтерское сопровождение ТОО полезно для компаний с сотрудниками. " +
      "Бухгалтерские услуги для ИП помогают не пропустить сроки. " +
      "Бухгалтерское сопровождение ТОО в Алматы важно для бизнеса в Казахстане. " +
      "Ведение бухгалтерии для малого бизнеса снижает риск ошибок. " +
      '<a href="https://buhgalteralmaty.kz">https://buhgalteralmaty.kz</a> ' +
      "<b>FAQ</b> Вопрос: когда обращаться к бухгалтеру? Ответ: когда появляются регулярные операции. " +
      "<b>CTA</b> Оставьте заявку, чтобы получить понятную консультацию. " +
      "бухгалтерское сопровождение ".repeat(85) +
      "учет отчет налог документ срок платеж ".repeat(20)
    ).slice(0, 2601);

    expect(issueCodesFor({ ...validDraft, body: highDensityBody })).toContain(
      "primary_keyword_density_high"
    );
  });

  it("rejects unsupported self-closing and custom tags", () => {
    expect(issueCodesFor({ ...validDraft, body: `${validDraft.body}<hr/>` })).toContain(
      "unsupported_tag"
    );
    expect(issueCodesFor({ ...validDraft, body: `${validDraft.body}<foo/>` })).toContain(
      "unsupported_tag"
    );
    expect(
      issueCodesFor({ ...validDraft, body: `${validDraft.body}<custom-tag>bad</custom-tag>` })
    ).toContain("unsupported_tag");
  });

  it("rejects forbidden entities", () => {
    expect(issueCodesFor({ ...validDraft, body: `${validDraft.body}&nbsp;` })).toContain(
      "forbidden_entity"
    );
  });

  it("rejects missing required site link", () => {
    expect(
      issueCodesFor({
        ...validDraft,
        body: validDraft.body.replaceAll("https://buhgalteralmaty.kz", "https://example.com")
      })
    ).toContain("site_link_missing");
  });

  it("rejects additional links", () => {
    const issueCodes = issueCodesFor({
      ...validDraft,
      body: `${validDraft.body}<a href="https://example.com">example</a>`
    });

    expect(issueCodes).toContain("unexpected_link");
  });

  it("rejects additional anchors without href attributes", () => {
    expect(
      issueCodesFor({
        ...validDraft,
        body: `${validDraft.body}<a>лишний якорь</a>`
      })
    ).toContain("unexpected_link");
  });

  it("rejects lookalike required site links", () => {
    const issueCodes = issueCodesFor({
      ...validDraft,
      body: validDraft.body.replace(
        "https://buhgalteralmaty.kz",
        "https://buhgalteralmaty.kz.evil.example"
      )
    });

    expect(issueCodes).toContain("unexpected_link");
    expect(issueCodes).toContain("site_link_missing");
  });

  it("rejects event-handler attributes on allowed tags", () => {
    expect(
      issueCodesFor({
        ...validDraft,
        body: `${validDraft.body}<strong onclick="alert(1)">опасный текст</strong>`
      })
    ).toEqual(expect.arrayContaining(["unsafe_attribute", "unsupported_attribute"]));
  });
});
