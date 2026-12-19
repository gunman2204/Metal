import React from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export default function GlobalLoading() {
  return <PageSkeleton label="Loading page..." cards={6} />;
}
