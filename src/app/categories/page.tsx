import type { Metadata } from "next";
import SimplePage from "@/components/common/SimplePage";

export const metadata: Metadata = { title: "Categories" };

export default function Page() {
  return <SimplePage title="Categories" />;
}
