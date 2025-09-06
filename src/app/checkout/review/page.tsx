// src/app/checkout/review/page.tsx
import ReviewStep from "../steps/ReviewStep";

export const metadata = { title: "Review" };

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl">
      <h1 className="p-4 text-2xl font-semibold">Review</h1>
      <ReviewStep />
    </main>
  );
}
