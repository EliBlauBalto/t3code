import { describe, expect, it } from "vite-plus/test";
import { formatProviderSkillDisplayName, matchInlineSkills } from "./inlineSkills.ts";

describe("formatProviderSkillDisplayName", () => {
  it.each([
    ["mca_lab_status", "mca_lab_status"],
    ["frontend-design:frontend-design", "frontend-design:frontend-design"],
    ["superpowers:brainstorming", "superpowers:brainstorming"],
    ["DesignSync", "DesignSync"],
  ])("shows %s as its skill name when the provider sets no display name", (name, label) => {
    expect(formatProviderSkillDisplayName({ name })).toBe(label);
  });

  it("prefers the provider display name", () => {
    expect(formatProviderSkillDisplayName({ name: "gh-fix-ci", displayName: " Fix CI " })).toBe(
      "Fix CI",
    );
  });
});

describe("matchInlineSkills", () => {
  it("preserves offsets, skill identity, first-name precedence, and unknown tokens", () => {
    const first = { name: "design", displayName: "Design" };
    const duplicate = { name: "design", displayName: "Other design" };
    const namespaced = { name: "pdf:pdf" };
    const matches = [
      ...matchInlineSkills("Use $design then $missing and $pdf:pdf, $pdf:pdf $design", [
        first,
        duplicate,
        namespaced,
      ]),
    ];
    expect(matches).toEqual([
      { start: 4, end: 11, skill: first, rawText: "$design" },
      { start: 30, end: 38, skill: namespaced, rawText: "$pdf:pdf" },
      { start: 40, end: 48, skill: namespaced, rawText: "$pdf:pdf" },
      { start: 49, end: 56, skill: first, rawText: "$design" },
    ]);
    expect(matches[0]?.skill).toBe(first);
    expect(matches[1]?.skill).toBe(namespaced);
    expect(matches[2]?.skill).toBe(namespaced);
    expect(matches[3]?.skill).toBe(first);
  });

  it("matches skills followed by trailing prose punctuation without matching prices or code", () => {
    const report = { name: "simple-report" };
    const pdf = { name: "pdf:pdf" };
    const currencyLike = { name: "20k" };
    const skills = [report, pdf, currencyLike];

    expect([...matchInlineSkills("as a $simple-report, no wa?", skills)]).toEqual([
      { start: 5, end: 19, skill: report, rawText: "$simple-report" },
    ]);
    expect([...matchInlineSkills("Test: $simple-report.", skills)]).toEqual([
      { start: 6, end: 20, skill: report, rawText: "$simple-report" },
    ]);
    expect([
      ...matchInlineSkills("$pdf:pdf: run $simple-report?! (use $simple-report).", skills),
    ]).toEqual([
      { start: 0, end: 8, skill: pdf, rawText: "$pdf:pdf" },
      { start: 14, end: 28, skill: report, rawText: "$simple-report" },
      { start: 36, end: 50, skill: report, rawText: "$simple-report" },
    ]);
    expect([...matchInlineSkills("用 $simple-report，再看 $pdf:pdf。", skills)]).toEqual([
      { start: 2, end: 16, skill: report, rawText: "$simple-report" },
      { start: 20, end: 28, skill: pdf, rawText: "$pdf:pdf" },
    ]);
    expect([
      ...matchInlineSkills(
        "Skip $simple-report.ts, $simple-report/bin, 5$simple-report, $20k, $20k. and $pdf:unknown",
        skills,
      ),
    ]).toEqual([]);
  });
});
