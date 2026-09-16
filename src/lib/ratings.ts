export type RatingBreakdown = {
  count: number;
  overall: number;
  academics: number;
  campusLife: number;
  careerSupport: number;
  value: number;
};

type ReviewLike = {
  overallRating: number;
  academicsRating: number;
  campusLifeRating: number;
  careerSupportRating: number;
  valueRating: number;
};

const EMPTY: RatingBreakdown = {
  count: 0,
  overall: 0,
  academics: 0,
  campusLife: 0,
  careerSupport: 0,
  value: 0,
};

export function summarizeReviews(reviews: ReviewLike[]): RatingBreakdown {
  if (reviews.length === 0) return EMPTY;

  const sum = reviews.reduce(
    (acc, r) => {
      acc.overall += r.overallRating;
      acc.academics += r.academicsRating;
      acc.campusLife += r.campusLifeRating;
      acc.careerSupport += r.careerSupportRating;
      acc.value += r.valueRating;
      return acc;
    },
    { overall: 0, academics: 0, campusLife: 0, careerSupport: 0, value: 0 },
  );

  const n = reviews.length;
  return {
    count: n,
    overall: round1(sum.overall / n),
    academics: round1(sum.academics / n),
    campusLife: round1(sum.campusLife / n),
    careerSupport: round1(sum.careerSupport / n),
    value: round1(sum.value / n),
  };
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}
