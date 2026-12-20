import { it, expect } from "vitest";
import { answerQuestion } from "./answerQuestion";
it("returns the three Python projects", () =>
  expect(answerQuestion("What projects use Python?").ids).toEqual(
    expect.arrayContaining(["agroscan", "cognihire", "dns"]),
  ));
it("identifies NLP", () =>
  expect(answerQuestion("NLP").ids).toContain("cognihire"));
it("identifies ML skills", () =>
  expect(answerQuestion("What are your ML skills?").text).toContain("PyTorch"));
it("gives real contact details", () =>
  expect(answerQuestion("How can I contact you?").text).toContain(
    "anushkaatanu20@gmail.com",
  ));
it("does not assume availability", () =>
  expect(answerQuestion("Are you open to internships?").text).toContain(
    "isn’t listed",
  ));
it("falls back for unknown requests", () =>
  expect(answerQuestion("weather?").text).toMatch(/^I can answer/));
