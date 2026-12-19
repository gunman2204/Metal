import React from "react";
import { PageSkeleton } from "@/components/ui/PageSkeleton";

export default function PeopleLoading() {
  return <PageSkeleton label="Loading faculty and research scholars..." cards={6} />;
}
