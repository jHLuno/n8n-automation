import { describe, expect, it } from "vitest";
import workflow from "../n8n/workflow-outline.json";

interface WorkflowConnection {
  node: string;
}

function connectedNodesFrom(nodeName: string): string[] {
  const connections = workflow.connections as Record<
    string,
    { main?: WorkflowConnection[][] }
  >;
  const outputs = connections[nodeName]?.main ?? [];

  return outputs.flatMap((output) => output.map((connection) => connection.node));
}

describe("n8n workflow outline", () => {
  it("defines an importable n8n workflow starter", () => {
    expect(workflow.name).toBe("Telegram SEO Article to Tilda Draft");
    expect(Array.isArray(workflow.nodes)).toBe(true);
    expect(typeof workflow.connections).toBe("object");
    expect(workflow.connections).not.toBeNull();
    expect(typeof workflow.settings).toBe("object");
    expect(workflow.settings).not.toBeNull();
    expect(workflow.settings.executionOrder).toBe("v1");
  });

  it("contains the populated Telegram SEO article workflow nodes and credentials", () => {
    const nodeNames = workflow.nodes.map((node) => node.name);

    expect(nodeNames).toEqual(
      expect.arrayContaining([
        "Telegram Trigger",
        "Route Telegram Event",
        "Route Incoming Action",
        "Ask For Edit Instruction",
        "Parse Telegram Input",
        "Generate Keywords - OpenRouter",
        "Parse Keywords Response",
        "Generate Article - OpenRouter",
        "Parse Article Response",
        "Validate Article",
        "Repair Article If Needed",
        "Repair Article - OpenRouter",
        "Parse Repair Response",
        "Prepare Telegram Preview",
        "Send Telegram Preview",
        "Revise Article - OpenRouter",
        "Parse Revised Article Response",
        "Build Tilda Draft Payload",
        "Create Tilda Draft Page"
      ])
    );

    for (const node of workflow.nodes) {
      expect(node.name).toBeTruthy();
      expect(node.type).toBeTruthy();
      expect(node.typeVersion).toBeTruthy();
      expect(Array.isArray(node.position)).toBe(true);
      expect(node.position).toHaveLength(2);
      expect(typeof node.parameters).toBe("object");
      expect(node.parameters).not.toBeNull();
    }

    expect(workflow.meta.requiredCredentials).toEqual([
      "TELEGRAM_BOT_TOKEN",
      "OPENROUTER_API_KEY",
      "TILDA_PUBLIC_KEY",
      "TILDA_SECRET_KEY",
      "TILDA_PROJECT_ID"
    ]);
    expect(workflow.meta.requiredEnvironment).toEqual(["TILDA_DRAFT_ENDPOINT"]);
    expect(workflow.meta.stateStorage).toBe("n8n workflow static data memory");
    expect(workflow.meta.publishingMode).toBe("telegram preview before draft creation");
  });

  it("keeps Tilda draft creation behind the send callback route", () => {
    expect(connectedNodesFrom("Send Telegram Preview")).not.toContain(
      "Create Tilda Draft Page"
    );
    expect(connectedNodesFrom("Route Telegram Event")).toContain("Route Incoming Action");
    expect(connectedNodesFrom("Route Incoming Action")).toContain("Build Tilda Draft Payload");
    expect(connectedNodesFrom("Build Tilda Draft Payload")).toContain(
      "Create Tilda Draft Page"
    );
  });

  it("configures real routing and HTTP methods instead of empty placeholder parameters", () => {
    const routeNode = workflow.nodes.find((node) => node.name === "Route Incoming Action") as
      | { parameters: { rules?: { values?: unknown[] } } }
      | undefined;
    const openRouterNode = workflow.nodes.find(
      (node) => node.name === "Generate Article - OpenRouter"
    ) as
      | { parameters: { method?: string; url?: string } }
      | undefined;
    const tildaNode = workflow.nodes.find(
      (node) => node.name === "Create Tilda Draft Page"
    ) as
      | { parameters: { method?: string; url?: string } }
      | undefined;

    expect(routeNode?.parameters.rules?.values).toHaveLength(4);
    expect(openRouterNode?.parameters.method).toBe("POST");
    expect(openRouterNode?.parameters.url).toBe(
      "https://openrouter.ai/api/v1/chat/completions"
    );
    expect(tildaNode?.parameters.method).toBe("POST");
    expect(tildaNode?.parameters.url).toBe("={{ $env.TILDA_DRAFT_ENDPOINT }}");
  });
});
