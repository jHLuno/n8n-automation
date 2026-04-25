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
  it("defines an importable n8n workflow skeleton", () => {
    expect(workflow.name).toBe("Telegram SEO Article to Tilda Draft");
    expect(Array.isArray(workflow.nodes)).toBe(true);
    expect(typeof workflow.connections).toBe("object");
    expect(workflow.connections).not.toBeNull();
    expect(typeof workflow.settings).toBe("object");
    expect(workflow.settings).not.toBeNull();
    expect(workflow.settings.executionOrder).toBe("v1");
  });

  it("scaffolds the Telegram SEO article workflow nodes and credentials", () => {
    const nodeNames = workflow.nodes.map((node) => node.name);

    expect(nodeNames).toEqual(
      expect.arrayContaining([
        "Telegram Trigger",
        "Parse Telegram Input",
        "Generate Keywords - OpenRouter",
        "Generate Article - OpenRouter",
        "Validate Article",
        "Repair Article If Needed",
        "Send Telegram Preview",
        "Handle Edit Callback",
        "Route Send Callback",
        "Revise Article - OpenRouter",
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
    expect(workflow.meta.stateStorage).toBe("n8n execution/workflow memory");
    expect(workflow.meta.publishingMode).toBe("tilda draft only");
  });

  it("keeps Tilda draft creation behind the send callback route", () => {
    expect(connectedNodesFrom("Send Telegram Preview")).not.toContain(
      "Create Tilda Draft Page"
    );
    expect(connectedNodesFrom("Handle Edit Callback")).toContain("Route Send Callback");
    expect(connectedNodesFrom("Route Send Callback")).toContain("Create Tilda Draft Page");
  });
});
