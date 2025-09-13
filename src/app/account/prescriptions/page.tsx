import type { Metadata } from "next";
import SimplePage from "@/components/common/SimplePage";

export const metadata: Metadata = { title: "My Prescriptions" };

export default function Page() {
  return <SimplePage title="My Prescriptions" />;
}
