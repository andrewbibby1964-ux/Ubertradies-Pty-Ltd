import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  cleanStagePayments,
  isQuoteFormMode,
  jobPrefersStagePayments,
  quoteNeedsStagePayments,
  stagePaymentTotal,
} from "./quote-documents.ts";

describe("Quote documents", () => {
  it("accepts standard or own quote forms and cleans stage payments", () => {
    assert.equal(isQuoteFormMode("standard"), true);
    assert.equal(isQuoteFormMode("own"), true);
    assert.equal(isQuoteFormMode("pdf"), false);
    const stages = cleanStagePayments([
      { label: "Deposit", amount: 2000, due: "On acceptance" },
      { label: "", amount: 1000, due: "Later" },
      { label: "Completion", amount: "3000", due: "On finish" },
    ]);
    assert.deepEqual(stages, [
      { label: "Deposit", amount: 2000, due: "On acceptance" },
      { label: "Completion", amount: 3000, due: "On finish" },
    ]);
    assert.equal(stagePaymentTotal(stages), 5000);
    assert.equal(jobPrefersStagePayments(25000), true);
    assert.equal(jobPrefersStagePayments(8000), false);
    assert.equal(quoteNeedsStagePayments("stages", 800), true);
    assert.equal(quoteNeedsStagePayments("full", 25000), true);
    assert.equal(quoteNeedsStagePayments("full", 8000), false);
  });
});
