import type { Metadata } from "next";
import SimplePage from "@/components/common/SimplePage";

export const metadata: Metadata = { title: "Search" };

export default function Page() {
  return <SimplePage title="Search" />;
}
