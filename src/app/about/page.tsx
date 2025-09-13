import type { Metadata } from "next";
import SimplePage from "@/components/common/SimplePage";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return <SimplePage title="About" />;
}
