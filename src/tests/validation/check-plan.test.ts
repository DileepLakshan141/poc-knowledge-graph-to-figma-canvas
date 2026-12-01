import { describe, expect, it } from "vitest";
import { checkPlan } from "../../validation/check-plan";

const tokens = new Map([["size.touch-target", "48"]]);

const button = {
  component: "Button",
  label: "Delete",
  variant: "destructive",
  intent: "delete",
  height: "size.touch-target",
};

const cancel = {
  component: "Button",
  label: "Cancel",
  variant: "secondary",
  intent: "cancel",
  goesTo: "SavedAddresses",
  height: "size.touch-target",
};

const rulesFor = (id: string, elements: object[]) =>
  checkPlan({ screens: [{ id, elements }] }, tokens).map(
    (violation) => violation.rule,
  );

const brokenRules = (changes: object) =>
  rulesFor("ConfirmDelete", [{ ...button, ...changes }, cancel]);

describe("checkPlan", () => {
  it("passes a correct confirmation screen", () => {
    expect(brokenRules({})).toEqual([]);
  });

  it("rejects a primary delete button (R1)", () => {
    expect(brokenRules({ variant: "primary" })).toEqual(["R1"]);
  });

  it("rejects a raw height (R5 and R6)", () => {
    expect(brokenRules({ height: "48" })).toEqual(["R5", "R6"]);
  });

  it("rejects a delete that skips confirmation (R2)", () => {
    expect(rulesFor("SavedAddresses", [button])).toEqual(["R2"]);
  });

  it("rejects a confirmation without Cancel (R3)", () => {
    expect(rulesFor("ConfirmDelete", [button])).toEqual(["R3"]);
  });

  it("rejects two destructive buttons (R4)", () => {
    expect(rulesFor("ConfirmDelete", [button, button, cancel])).toEqual(["R4"]);
  });
});
