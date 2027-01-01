import { describe, expect, it } from "vitest";
import { isSpecificProgram, matchesProgram } from "@/lib/programMatch";

describe("matchesProgram", () => {
  it.each([
    ["nurse", "Nursing"],
    ["architecture", "Architectural Science"],
    ["political science", "Political Studies"],
    ["electrical engineering", "Electrical & Computer Engineering"],
    ["math", "Mathematics / Actuarial Science"],
  ])("pairs %j with %j", (wanted, name) => expect(matchesProgram(wanted, name)).toBe(true));

  it.each([
    ["sociology", "Social Work"],
    ["economics", "Environmental Sciences"],
    ["civil engineering", "Chemical Engineering"],
    ["communication", "Commerce (Smith)"],
  ])("keeps %j apart from %j", (wanted, name) => expect(matchesProgram(wanted, name)).toBe(false));
});

describe("isSpecificProgram", () => {
  it.each(["business", "Commerce", "engineering", "computer science", "math", "biology", "science", ""])(
    "treats %j as a whole field",
    (wanted) => expect(isSpecificProgram(wanted)).toBe(false),
  );
  it.each(["nursing", "pharmacy", "software engineering", "psychology"])("treats %j as one program", (wanted) =>
    expect(isSpecificProgram(wanted)).toBe(true),
  );
});
