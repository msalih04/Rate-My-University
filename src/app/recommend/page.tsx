import { RecommendChat } from "./RecommendChat";

export const metadata = { title: "AI Recommender | Rate My University" };

export default function RecommendPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-bold mb-2">Find your university match</h1>
      <p className="text-black/60 dark:text-white/60 mb-8">
        Answer a few quick questions and I&apos;ll rank the Ontario universities that fit you best,
        based on real student ratings.
      </p>
      <div className="rounded-2xl border border-black/10 dark:border-white/10 p-6 bg-white/60 dark:bg-white/5">
        <RecommendChat />
      </div>
    </div>
  );
}
