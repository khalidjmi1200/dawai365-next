import type { Metadata } from "next";
import SimplePage from "@/components/common/SimplePage";

export const metadata: Metadata = { title: "Deals" };

export default function Page() {
  return <SimplePage title="Deals" />;
}
