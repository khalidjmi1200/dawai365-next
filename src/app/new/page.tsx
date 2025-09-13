import type { Metadata } from "next";
import SimplePage from "@/components/common/SimplePage";

export const metadata: Metadata = { title: "New Arrivals" };

export default function Page() {
  return <SimplePage title="New Arrivals" />;
}
