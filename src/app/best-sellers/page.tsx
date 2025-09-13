import type { Metadata } from "next";
import SimplePage from "@/components/common/SimplePage";

export const metadata: Metadata = { title: "Best Sellers" };

export default function Page() {
  return <SimplePage title="Best Sellers" />;
}
