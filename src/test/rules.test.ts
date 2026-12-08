import { describe, expect, it } from "vitest";

import {
  canFinalise,
  canRemindOn,
  canSubmitExtraction,
  escalationLevel,
  fieldStatus,
  reminderDue,
  reportCompleteness,
  taskHealth,
  tco2e,
  validateValue,
} from "@/lib/rules";

const base = {
  min: 0, max: 500000, thresholdPct: 25, unit: "kWh", expectedUnit: "kWh", period: "Dec 2026", expectedPeriod: "Dec 2026",
};

describe("rule checks on submit", () => {
  it("flags a missing value", () => {
    expect(validateValue({ ...base, value: null, prev: 3200 }).map((c) => c.rule)).toEqual(["missing"]);
  });
  it("flags Jaffna electricity 48% above last period against the 25% limit", () => {
    expect(validateValue({ ...base, value: 4736, prev: 3200 }).map((c) => c.rule)).toEqual(["variance"]);
  });
  it("passes a value inside range and variance limits", () => {
    expect(validateValue({ ...base, value: 4820, prev: 4690 })).toEqual([]);
  });
  it("flags out of range, wrong period and unit mismatch", () => {
    const rules = validateValue({ ...base, value: -5, prev: null, unit: "MWh", period: "Nov 2026" }).map((c) => c.rule);
    expect(rules).toEqual(["range", "period", "unit"]);
  });
});

describe("carbon accounting", () => {
  it("computes tCO2e as quantity x factor / 1000", () => {
    expect(tco2e(1090000, 0.5)).toBe(545);
  });
});

describe("AI extraction confidence", () => {
  it("marks fields at or above the 90% threshold Clear and the rest Review", () => {
    expect(fieldStatus(0.98, 0.9)).toBe("clear");
    expect(fieldStatus(0.9, 0.9)).toBe("clear");
    expect(fieldStatus(0.71, 0.9)).toBe("review");
  });
  it("blocks submission until a person confirms every Review field", () => {
    expect(canSubmitExtraction([{ confidence: 0.98, confirmed: false }, { confidence: 0.71, confirmed: false }], 0.9)).toBe(false);
    expect(canSubmitExtraction([{ confidence: 0.98, confirmed: false }, { confidence: 0.71, confirmed: true }], 0.9)).toBe(true);
  });
});

describe("escalation ladder", () => {
  it("escalates at +0, +2 and +5 days after the due date", () => {
    expect(escalationLevel(-1)).toBe(-1);
    expect(escalationLevel(0)).toBe(0);
    expect(escalationLevel(2)).toBe(1);
    expect(escalationLevel(4)).toBe(1);
    expect(escalationLevel(5)).toBe(2);
  });
});

describe("report finalisation", () => {
  it("blocks Final until every feeding value is approved", () => {
    expect(canFinalise(["approved", "checked"])).toBe(false);
    expect(canFinalise(["approved", "published"])).toBe(true);
    expect(reportCompleteness(["approved", "checked", "received", "approved"])).toBe(50);
  });
});

describe("task reminders and monitoring", () => {
  it("shows a reminder from its date onwards, not before", () => {
    expect(reminderDue({ on: "2027-01-20", status: "scheduled" }, "2027-01-19")).toBe(false);
    expect(reminderDue({ on: "2027-01-20", status: "scheduled" }, "2027-01-20")).toBe(true);
    expect(reminderDue({ on: "2027-01-20", status: "scheduled" }, "2027-01-25")).toBe(true);
  });
  it("never shows a cancelled reminder", () => {
    expect(reminderDue({ on: "2027-01-10", status: "cancelled" }, "2027-01-18")).toBe(false);
  });
  it("allows a reminder for today or later, not the past", () => {
    expect(canRemindOn("2027-01-18", "2027-01-18")).toBe(true);
    expect(canRemindOn("2027-01-17", "2027-01-18")).toBe(false);
    expect(canRemindOn("", "2027-01-18")).toBe(false);
  });
  it("monitors a task as late, due soon, on track or done", () => {
    expect(taskHealth(-1, false)).toBe("late");
    expect(taskHealth(0, false)).toBe("due_soon");
    expect(taskHealth(7, false)).toBe("due_soon");
    expect(taskHealth(8, false)).toBe("on_track");
    expect(taskHealth(-10, true)).toBe("done");
  });
});
