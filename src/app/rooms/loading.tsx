import React from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export default function RoomsLoading() {
  return <PageSkeleton label="Loading room allotment calendar..." cards={6} />;
}
