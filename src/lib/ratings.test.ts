import { describe, expect, it } from "vitest";
import { summarizeReviews } from "@/lib/ratings";

const review = (overall: number, academics = overall) => ({
  overallRating: overall,
  academicsRating: academics,
  campusLifeRating: 3,
  careerSupportRating: 3,
  valueRating: 3,
});

describe("summarizeReviews", () => {
  it("averages each category separately", () => {
    const summary = summarizeReviews([review(5, 1), review(4, 2)]);
    expect(summary).toMatchObject({ count: 2, overall: 4.5, academics: 1.5, campusLife: 3 });
  });

  it("rounds to one decimal place", () => {
    expect(summarizeReviews([review(5), review(4), review(4)]).overall).toBe(4.3);
  });

  it("returns zeros when there are no reviews", () => {
    expect(summarizeReviews([])).toMatchObject({ count: 0, overall: 0 });
  });
});
