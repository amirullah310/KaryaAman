import { describe, expect, it } from "vitest";
import {
  FLOW_STEPS,
  PROJECT_STATUS_LABEL,
  getFlowStep,
  isProjectEditable,
  type ProjectStatus,
} from "./project-status";

const ALL: ProjectStatus[] = [
  "draft",
  "awaiting_agreement",
  "active",
  "awaiting_payment",
  "paid",
  "completed",
  "cancelled",
];

describe("getFlowStep", () => {
  it("memetakan status ke langkah alur", () => {
    expect(getFlowStep("draft")).toBe(0);
    expect(getFlowStep("awaiting_agreement")).toBe(0);
    expect(getFlowStep("active")).toBe(1);
    expect(getFlowStep("awaiting_payment")).toBe(2);
    expect(getFlowStep("paid")).toBe(3);
    expect(getFlowStep("completed")).toBe(FLOW_STEPS.length);
    expect(getFlowStep("cancelled")).toBeNull();
  });

  it("langkah tidak pernah mundur mengikuti urutan status normal", () => {
    const order = ALL.filter((s) => s !== "cancelled").map((s) => getFlowStep(s) as number);
    for (let i = 1; i < order.length; i++) expect(order[i]).toBeGreaterThanOrEqual(order[i - 1]);
  });
});

describe("label & editable", () => {
  it("semua status punya label Indonesia", () => {
    for (const s of ALL) expect(PROJECT_STATUS_LABEL[s]).toBeTruthy();
  });

  it("hanya draft yang bisa diubah", () => {
    expect(ALL.filter(isProjectEditable)).toEqual(["draft"]);
  });
});
