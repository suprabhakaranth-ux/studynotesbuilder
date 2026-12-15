import { expect, test } from "bun:test";
import { fetchAllExportRows } from "./fetchAllExportRows";

test("includes all 23 Last Minute topics beyond the first 1,000 topics", async () => {
  const topics = Array.from({ length: 1023 }, (_, i) => ({
    id: `topic-${i}`,
    chapter: i < 1000 ? "Earlier chapters" : "Last Minute",
  }));
  const ranges = [];
  const result = await fetchAllExportRows(() => ({
    range: async (from, to) => {
      ranges.push([from, to]);
      return { data: topics.slice(from, to + 1), error: null };
    },
  }));
  expect(result.data.filter((t) => t.chapter === "Last Minute")).toHaveLength(23);
  expect(result.data).toEqual(topics);
  expect(ranges).toEqual([[0, 499], [500, 999], [1000, 1499]]);
});

test("reads the final empty page when the total is an exact page multiple", async () => {
  const rows = Array.from({ length: 1000 }, (_, id) => ({ id }));
  const result = await fetchAllExportRows(() => ({
    range: async (from, to) => ({ data: rows.slice(from, to + 1), error: null }),
  }));
  expect(result.data).toEqual(rows);
});

test("rejects a failed later page instead of returning an incomplete export", async () => {
  const failure = new Error("Connection interrupted");
  await expect(fetchAllExportRows(() => ({
    range: async (from) => from === 0
      ? { data: Array.from({ length: 500 }, (_, id) => ({ id })), error: null }
      : { data: null, error: failure },
  }))).rejects.toThrow("Connection interrupted");
});