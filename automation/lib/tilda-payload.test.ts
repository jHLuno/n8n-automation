import { describe, expect, it } from "vitest";
import { buildTildaDraftPayload } from "./tilda-payload";

describe("buildTildaDraftPayload", () => {
  it("builds a draft page payload from article fields", () => {
    const payload = buildTildaDraftPayload({
      projectId: "123456",
      title: "Бухгалтерское сопровождение ТОО и ИП в Алматы",
      description: "Описание для SEO.",
      slug: "buhgalterskoe-soprovozhdenie-too-ip-almaty",
      body: '<b>Заголовок</b> Текст <a href="https://buhgalteralmaty.kz">ссылка</a>'
    });

    expect(payload.projectid).toBe("123456");
    expect(payload.title).toBe("Бухгалтерское сопровождение ТОО и ИП в Алматы");
    expect(payload.descr).toBe("Описание для SEO.");
    expect(payload.alias).toBe("buhgalterskoe-soprovozhdenie-too-ip-almaty");
    expect(payload.html).toContain("https://buhgalteralmaty.kz");
  });
});
