import { describe, expect, it } from "vitest";

import {
  canFinalise,
  canManageTargets,
  canOpenPage,
  canDecideForBranch,
  canEditEntered,
  canEnterTask,
  canDecideAtHeadOffice,
  awaitsBranchHead,
  awaitsHeadOffice,
  inBranchScope,
  inEntryScope,
  ocrFileError,
  readNumber,
  canRemindOn,
  canSubmitExtraction,
  escalationLevel,
  fieldStatus,
  reminderDue,
  reportCompleteness,
  targetError,
  targetOnTrack,
  targetProgress,
  taskHealth,
  tco2e,
  validateValue,
} from "@/lib/rules";

const base = {
  min: 0, max: 500000, thresholdPct: 25, unit: "kWh", expectedUnit: "kWh", period: "Dec 2026", expectedPeriod: "Dec 2026",
};

describe("rule checks on submit", () => {
  it("allows writable roles to enter and edit pending data, never approved data", () => {
    const user = { id: "maker", name: "Maker", branch: "CP01", dept: "Credit" };
    const task = { branch: "CP01", dept: "Credit", status: "checked" as const };
    for (const role of ["esg_head", "segment_owner", "data_owner", "data_entry", "branch_entry", "checker", "credit_officer"] as const) {
      expect(canEnterTask(role, user, { ...task, status: "received" })).toBe(true);
      expect(canEditEntered(role, user, task)).toBe(true);
      expect(canEditEntered(role, user, { ...task, status: "approved" })).toBe(false);
      expect(canEnterTask(role, user, { ...task, status: "published" })).toBe(false);
    }
    for (const role of ["branch_head", "board_viewer", "auditor"] as const) expect(canEnterTask(role, user, task)).toBe(false);
  });
  it("keeps department and branch pending edits in scope", () => {
    const user = { branch: "CP01", dept: "Credit" };
    expect(canEditEntered("data_entry", user, { branch: null, dept: "HR", status: "submitted" })).toBe(false);
    expect(canEditEntered("branch_entry", user, { branch: "SP01", dept: "Credit", status: "checked" })).toBe(false);
  });
  it("allows assigned head office approvers to decide only after the branch head, never on their own value", () => {
    const user = { id: "checker", name: "Checker" };
    const task = { branch: "CP01", branchApprovedBy: "Head", status: "checked" as const, checker: "checker", enteredBy: "Maker" };
    expect(canDecideAtHeadOffice("checker", user, task)).toBe(true);
    expect(canDecideAtHeadOffice("checker", user, { ...task, branchApprovedBy: null })).toBe(false);
    expect(canDecideAtHeadOffice("checker", user, { ...task, checker: "other" })).toBe(false);
    expect(canDecideAtHeadOffice("checker", user, { ...task, enteredBy: "Checker" })).toBe(false);
    expect(canDecideAtHeadOffice("data_entry", user, task)).toBe(false);
  });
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

describe("targets", () => {
  it("lets only the ESG Head create or edit targets", () => {
    expect(canManageTargets("esg_head")).toBe(true);
    expect(canManageTargets("segment_owner")).toBe(false);
    expect(canManageTargets("board_viewer")).toBe(false);
  });
  it("requires the target year to be after the baseline year", () => {
    expect(targetError({ baselineYear: 2026, baseline: 100, targetYear: 2026, target: 80 })).toBe("The target year must be after the baseline year.");
    expect(targetError({ baselineYear: 2024, baseline: 100, targetYear: 2028, target: 50 })).toBeNull();
  });
  it("measures progress for both increasing and decreasing targets", () => {
    expect(targetProgress({ baseline: 100, current: 75, target: 50 })).toBe(50);
    expect(targetProgress({ baseline: 10, current: 15, target: 20 })).toBe(50);
    expect(targetProgress({ baseline: 100, current: 100, target: 100 })).toBe(100);
    expect(targetProgress({ baseline: 100, current: 0, target: 50 })).toBe(100);
    expect(targetProgress({ baseline: 100, current: 120, target: 50 })).toBe(0);
  });
  it("checks the current value against the straight-line path to the target", () => {
    expect(targetOnTrack({ baselineYear: 2024, baseline: 100, current: 70, targetYear: 2028, target: 50 }, "2026-06-30")).toBe(true);
    expect(targetOnTrack({ baselineYear: 2024, baseline: 10, current: 14, targetYear: 2028, target: 20 }, "2026-06-30")).toBe(false);
    expect(targetOnTrack({ baselineYear: 2024, baseline: 10, current: 20, targetYear: 2028, target: 20 }, "2028-01-01")).toBe(true);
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

  it("limits a data entry user to their own department's data requests", () => {
    const hr = { dept: "Human Resources" };
    expect(inEntryScope({ dept: "Human Resources" }, hr)).toBe(true);
    expect(inEntryScope({ dept: "Credit" }, hr)).toBe(false);
    expect(inEntryScope({ dept: "" }, { dept: "" })).toBe(false);
  });

  it("keeps a branch user to the data of their own branch", () => {
    expect(inBranchScope({ branch: "CP01" }, { branch: "CP01" })).toBe(true);
    expect(inBranchScope({ branch: "SP01" }, { branch: "CP01" })).toBe(false);
    expect(inBranchScope({ branch: null }, { branch: null })).toBe(false);
    expect(canOpenPage("branch_entry", "/")).toBe(true);
    expect(canOpenPage("branch_head", "/reports")).toBe(false);
    expect(canOpenPage("branch_entry", "/modules/approvals")).toBe(false);
  });

  it("lets only the branch head approve or decline data entered for their own branch", () => {
    const head = { branch: "CP01", name: "Head" };
    const sent = { branch: "CP01", status: "submitted" as const, enteredBy: "Officer", branchApprovedBy: null };
    expect(canDecideForBranch("branch_head", head, sent)).toBe(true);
    expect(canDecideForBranch("branch_head", head, { ...sent, status: "checked" })).toBe(true);
    expect(canDecideForBranch("branch_entry", head, sent)).toBe(false);
    expect(canDecideForBranch("branch_head", head, { ...sent, branch: "SP01" })).toBe(false);
    expect(canDecideForBranch("branch_head", head, { ...sent, status: "in_progress" })).toBe(false);
    expect(canDecideForBranch("branch_head", head, { ...sent, status: "approved" })).toBe(false);
    expect(canDecideForBranch("branch_head", head, { ...sent, enteredBy: "Head" })).toBe(false);
    expect(canDecideForBranch("branch_head", head, { ...sent, branchApprovedBy: "Head" })).toBe(false);
  });

  it("lets branch data entry edit a figure only while it waits for approval", () => {
    const officer = { branch: "CP01" };
    expect(canEditEntered("branch_entry", officer, { branch: "CP01", status: "submitted" })).toBe(true);
    expect(canEditEntered("branch_entry", officer, { branch: "CP01", status: "checked" })).toBe(true);
    expect(canEditEntered("branch_entry", officer, { branch: "CP01", status: "approved" })).toBe(false);
    expect(canEditEntered("branch_entry", officer, { branch: "SP01", status: "submitted" })).toBe(false);
    expect(canEditEntered("branch_head", officer, { branch: "CP01", status: "submitted" })).toBe(false);
  });

  it("sends a branch figure to head office only after the branch head has approved it", () => {
    const entered = { branch: "CP01", status: "submitted" as const, branchApprovedBy: null };
    expect(awaitsBranchHead(entered)).toBe(true);
    expect(awaitsHeadOffice(entered)).toBe(false);
    const passed = { ...entered, branchApprovedBy: "Head" };
    expect(awaitsBranchHead(passed)).toBe(false);
    expect(awaitsHeadOffice(passed)).toBe(true);
    // Bank-wide data has no branch head and goes straight to head office.
    expect(awaitsHeadOffice({ branch: null, status: "checked", branchApprovedBy: null })).toBe(true);
    expect(awaitsHeadOffice({ ...passed, status: "approved" })).toBe(false);
    expect(awaitsBranchHead({ ...entered, status: "rejected" })).toBe(false);
  });

  it("gives a data entry user only data entry pages", () => {
    for (const p of ["/", "/modules/data-collection", "/modules/data-collection/T-014", "/modules/extraction", "/notifications", "/profile"]) {
      expect(canOpenPage("data_entry", p)).toBe(true);
    }
    for (const p of ["/reports", "/modules", "/modules/tasks", "/modules/approvals", "/targets", "/environmental", "/modules/setup", "/modules/audit-trail"]) {
      expect(canOpenPage("data_entry", p)).toBe(false);
    }
    expect(canOpenPage("esg_head", "/reports")).toBe(true);
    expect(canOpenPage("data_owner", "/modules/approvals")).toBe(true);
  });

  it("accepts only photos and PDFs of up to 6 MB for document reading", () => {
    expect(ocrFileError({ type: "image/jpeg", size: 1_000_000 })).toBeNull();
    expect(ocrFileError({ type: "application/pdf", size: 6 * 1024 * 1024 })).toBeNull();
    expect(ocrFileError({ type: "application/pdf", size: 6 * 1024 * 1024 + 1 })).not.toBeNull();
    expect(ocrFileError({ type: "text/csv", size: 10 })).not.toBeNull();
    expect(ocrFileError({ type: "image/png", size: 0 })).not.toBeNull();
  });

  it("takes the number out of a value that was read or typed", () => {
    expect(readNumber("4,820 kWh")).toBe(4820);
    expect(readNumber("12.5")).toBe(12.5);
    expect(readNumber("[unclear]")).toBeNull();
    expect(readNumber("")).toBeNull();
  });
});
