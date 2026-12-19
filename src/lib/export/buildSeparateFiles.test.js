import { expect, test } from "bun:test";
import { planFileGroups, safeFileName } from "./buildSeparateFiles";

const chapters = [{ id: "chapter-a", name: "Unit A" }, { id: "chapter-b", name: "Unit B" }];
const topics = [
  { id: "a1", chapter_id: "chapter-a", title: "First topic" },
  { id: "a2", chapter_id: "chapter-a", title: "Second topic" },
  { id: "b1", chapter_id: "chapter-b", title: "Third topic" },
  { id: "b2", chapter_id: "chapter-b", title: "Fourth topic" },
];

test("separate files group a fully selected chapter into one document", () => {
  expect(planFileGroups(new Set(["a1", "a2"]), topics, chapters)).toEqual([
    { name: "Unit A", topicIds: ["a1", "a2"] },
  ]);
});

test("separate files keep partially selected chapter topics as individual documents", () => {
  expect(planFileGroups(new Set(["a1", "a2", "b2"]), topics, chapters)).toEqual([
    { name: "Unit A", topicIds: ["a1", "a2"] },
    { name: "Fourth topic", topicIds: ["b2"] },
  ]);
});

test("chapter and topic filenames cannot create folders inside the ZIP", () => {
  expect(safeFileName("Unit A / question: 1")).toBe("Unit A - question- 1");
});