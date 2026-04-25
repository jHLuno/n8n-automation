interface TildaDraftPayloadInput {
  projectId: string;
  title: string;
  description: string;
  slug: string;
  body: string;
}

export function buildTildaDraftPayload(input: TildaDraftPayloadInput) {
  return {
    projectid: input.projectId,
    title: input.title,
    descr: input.description,
    alias: input.slug,
    html: input.body,
    published: "0"
  };
}
