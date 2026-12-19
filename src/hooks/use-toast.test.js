import { expect, test } from "bun:test";
import { getToastDuration } from "./use-toast";

test("routine confirmations disappear after two seconds", () => {
  expect(getToastDuration({})).toBe(2000);
});

test("errors and actionable notices allow more reading time", () => {
  expect(getToastDuration({ variant: "destructive" })).toBe(6000);
  expect(getToastDuration({ action: {} })).toBe(8000);
});

test("explicit notification durations remain supported", () => {
  expect(getToastDuration({ duration: 10000 })).toBe(10000);
});