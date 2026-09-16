import { RecommendChat } from "./RecommendChat";

export const metadata = { title: "Compass | Rate My University" };

export default function RecommendPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12">
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-light px-4 py-1.5 text-sm font-medium text-teal-dark">
          ✦ Compass
        </span>
        <h1 className="mt-4 font-serif text-4xl text-ink">Let&apos;s find your match.</h1>
        <p className="mt-2 text-muted">
          Seven quick questions, or just chat with Compass — either way, a ranked shortlist built from real student ratings.
        </p>
      </div>
      <RecommendChat />
    </div>
  );
}
