import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const promptsDir = join(dirname(fileURLToPath(import.meta.url)), "../prompts");

function readPrompt(fileName: string): string {
  return readFileSync(join(promptsDir, fileName), "utf8");
}

function expectRevisionRepairParity(prompt: string): void {
  expect(prompt).toContain("title must be 55-60 characters");
  expect(prompt).toContain("description must be 150-160 characters");
  expect(prompt).toContain("primary_keyword must appear in title and description");
  expect(prompt).toContain("2500");
  expect(prompt).toContain("2700");
  expect(prompt).toContain("primary_keyword density must be 3-5 percent in body");
  expect(prompt).toContain("literal markers FAQ and CTA");
  expect(prompt).toContain("FAQ");
  expect(prompt).toContain("CTA");
  expect(prompt).toContain('<a href="https://buhgalteralmaty.kz">...</a>');
  expect(prompt).toContain("*");
  expect(prompt).toContain("#");
  expect(prompt).toContain("«");
  expect(prompt).toContain("»");
  expect(prompt).toContain("apostrophe");
  expect(prompt).toContain("&nbsp;");
  expect(prompt).toContain("в эпоху цифровизации");
  expect(prompt).toContain("спрос растет");
  expect(prompt).toContain("все чаще выбирают");
  expect(prompt).toContain("всё чаще выбирают");
  expect(prompt).toContain("динамично развивающийся");
  expect(prompt).toContain("на сегодняшний день");
}

describe("prompt templates", () => {
  it("defines keyword generation requirements", () => {
    const prompt = readPrompt("keyword-generation.md");

    expect(prompt).toContain("primary_keyword");
    expect(prompt).toContain("high_frequency_keywords");
    expect(prompt).toContain("medium_tail_keywords");
    expect(prompt).toContain("long_tail_keywords");
    expect(prompt).toContain("Kazakhstan");
  });

  it("defines article generation requirements", () => {
    const prompt = readPrompt("article-generation.md");

    expect(prompt).toContain("title must be 55-60 characters");
    expect(prompt).toContain("description must be 150-160 characters");
    expect(prompt).toContain("primary_keyword must appear in title and description");
    expect(prompt).toContain("primary_keyword density must be 3-5 percent in body");
    expect(prompt).toContain("2500");
    expect(prompt).toContain("2700");
    expect(prompt).toContain("<b>");
    expect(prompt).toContain("<strong>");
    expect(prompt).toContain("https://buhgalteralmaty.kz");
    expect(prompt).toContain('<a href="https://buhgalteralmaty.kz">...</a>');
    expect(prompt).toContain("no other links");
    expect(prompt).toContain("Do not invent facts");
    expect(prompt).toContain("first API request");
    expect(prompt).toContain("medium_tail_keywords");
    expect(prompt).toContain("Russian prose only");
    expect(prompt).toContain("FAQ");
    expect(prompt).toContain("CTA");
    expect(prompt).toContain("*");
    expect(prompt).toContain("#");
    expect(prompt).toContain("«");
    expect(prompt).toContain("»");
    expect(prompt).toContain("apostrophe");
    expect(prompt).toContain("&nbsp;");
    expect(prompt).toContain("в эпоху цифровизации");
    expect(prompt).toContain("спрос растет");
    expect(prompt).toContain("все чаще выбирают");
    expect(prompt).toContain("всё чаще выбирают");
    expect(prompt).toContain("динамично развивающийся");
    expect(prompt).toContain("на сегодняшний день");
  });

  it("defines revision and repair JSON shape requirements", () => {
    const revisionPrompt = readPrompt("article-revision.md");
    const repairPrompt = readPrompt("article-repair.md");

    expect(revisionPrompt).toContain("Return the same JSON shape");
    expect(repairPrompt).toContain("Return the same JSON shape");

    for (const prompt of [revisionPrompt, repairPrompt]) {
      expectRevisionRepairParity(prompt);
    }
  });
});
