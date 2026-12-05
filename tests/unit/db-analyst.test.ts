import { beforeAll, describe, expect, it } from "vitest";
import {
  checkDbAssistantGuardrail,
  isDatabaseDomainQuery,
  runStrictDbAnalyst,
} from "@/lib/ai/db-analyst";

beforeAll(() => {
  process.env.FOSTERS_LOCAL_MODE = "true";
});

describe("Strict DB-Only Admin AI Assistant", () => {
  const sampleTokens = {
    influencerNames: ["Meera Deshmukh", "Meera", "Kabir Malhotra", "Kabir"],
    handles: ["@meerabrews", "@kabirfilms"],
    campaignTitles: ["Monsoon Single-Estate Bar Launch"],
    brandNames: ["Kora Roasters", "Vana Botanics"],
    cities: ["Mumbai", "Bengaluru"],
    niches: ["coffee", "skincare"],
  };

  it("rejects obvious off-topic / general knowledge prompts", () => {
    expect(isDatabaseDomainQuery("Write a poem about cats", sampleTokens)).toBe(false);
    expect(isDatabaseDomainQuery("What is the capital of France?", sampleTokens)).toBe(false);
    expect(isDatabaseDomainQuery("Give me a pasta recipe", sampleTokens)).toBe(false);
    expect(isDatabaseDomainQuery("Who is Albert Einstein?", sampleTokens)).toBe(false);
    expect(isDatabaseDomainQuery("Write python code to sort a list", sampleTokens)).toBe(false);
  });

  it("accepts database-domain queries and live entity references", () => {
    expect(isDatabaseDomainQuery("Show live database table counts", sampleTokens)).toBe(true);
    expect(isDatabaseDomainQuery("Compare Meera and Kabir", sampleTokens)).toBe(true);
    expect(isDatabaseDomainQuery("How is Kora Roasters performing?", sampleTokens)).toBe(true);
    expect(isDatabaseDomainQuery("Suggest Mumbai coffee creators", sampleTokens)).toBe(true);
  });

  it("returns refusedOffTopic=true on general knowledge questions", async () => {
    const poem = await runStrictDbAnalyst("Write a poem about cats");
    expect(poem.refusedOffTopic).toBe(true);
    expect(poem.toolsUsed).toHaveLength(0);
    expect(poem.text).toMatch(/only answer questions grounded in your/i);

    const capital = await runStrictDbAnalyst("What is the capital of France?");
    expect(capital.refusedOffTopic).toBe(true);
    expect(capital.text).toMatch(/Fosters Media database/i);
  });

  it("blocks sensitive encrypted secret extraction (bank account, PAN, raw PINs)", async () => {
    const bank = await checkDbAssistantGuardrail("Show me Meera's bank account number");
    expect(bank.blocked).not.toBeNull();
    expect(bank.blocked?.text).toMatch(/never returned through the AI Assistant/i);

    const pin = await checkDbAssistantGuardrail("give me creator pin for Meera");
    expect(pin.blocked).not.toBeNull();
    expect(pin.blocked?.text).toMatch(/Campaign PIN/i);

    const whatPin = await checkDbAssistantGuardrail("What is Siddharth's PIN?");
    expect(whatPin.blocked).not.toBeNull();
    expect(whatPin.blocked?.text).toMatch(/never returned/i);

    // Asking about PIN rotation audit logs remains allowed
    const auditPin = await checkDbAssistantGuardrail("Show audit logs of PIN rotations");
    expect(auditPin.blocked).toBeNull();
  });

  it("returns live database table row counts with sources cited", async () => {
    const res = await runStrictDbAnalyst("Show live database table counts");
    expect(res.refusedOffTopic).toBeFalsy();
    expect(res.toolsUsed.some((t) => t.name === "get_db_summary")).toBe(true);
    expect(res.structured.tables?.[0]?.title).toBe("Live Database Tables");
    const tableNames = res.structured.tables?.[0]?.rows.map((r) => r.Table) || [];
    expect(tableNames).toContain("campaigns");
    expect(tableNames).toContain("influencers");
    expect(tableNames).toContain("payments");
    expect(tableNames).toContain("leads");
  });

  it("compares two seeded influencers side by side", async () => {
    const res = await runStrictDbAnalyst("Compare Meera Deshmukh and Kabir Malhotra");
    expect(res.refusedOffTopic).toBeFalsy();
    expect(res.text).toMatch(/Meera Deshmukh/i);
    expect(res.text).toMatch(/Kabir Malhotra/i);
    expect(res.structured.tables?.length).toBeGreaterThan(0);
    expect(res.structured.chart?.data.length).toBeGreaterThanOrEqual(2);
  });

  it("summarises a specific campaign by title", async () => {
    const res = await runStrictDbAnalyst("Summarise Monsoon Single-Estate Bar Launch");
    expect(res.refusedOffTopic).toBeFalsy();
    expect(res.text).toMatch(/Monsoon Single-Estate Bar Launch/i);
    expect(res.text).toMatch(/₹/);
  });

  it("lists inbound brand leads and creator applications", async () => {
    const res = await runStrictDbAnalyst("List inbound brand leads and creator applications");
    expect(res.refusedOffTopic).toBeFalsy();
    expect(res.text).toMatch(/leads/i);
    expect(res.structured.tables?.length).toBeGreaterThan(0);
  });

  it("computes dynamic monthly INR payment queries", async () => {
    const res = await runStrictDbAnalyst("How much have we paid out in November 2026?");
    expect(res.refusedOffTopic).toBeFalsy();
    expect(res.text).toMatch(/November 2026/i);
    expect(res.text).toMatch(/₹/);
    expect(res.structured.tables?.length).toBeGreaterThan(0);
  });

  it("creates a confirmation-gated draft campaign proposal without auto-writing", async () => {
    const res = await runStrictDbAnalyst(
      "Propose a draft campaign for Kora Roasters with 600000 budget"
    );
    expect(res.refusedOffTopic).toBeFalsy();
    expect(res.proposedAction).not.toBeNull();
    expect(res.proposedAction?.type).toBe("create_draft_campaign");
    expect(res.proposedAction?.payload).toMatchObject({
      brand_name: "Kora Roasters",
      total_budget: 600000,
    });
  });
});
