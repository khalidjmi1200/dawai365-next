// src/components/analytics/AnalyticsClient.tsx
"use client";
import dynamic from "next/dynamic";

const AnalyticsBridge = dynamic(
  () => import("./AnalyticsBridge"),
  { ssr: false }
);

export default function AnalyticsClient() {
  return <AnalyticsBridge />;
}
