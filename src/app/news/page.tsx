import React from "react";
import { getNewsItems } from "@/lib/cms";
import { NewsDirectoryClient } from "@/components/news/NewsDirectoryClient";

export const revalidate = 60;

export const metadata = {
  title: "News, Events & Bulletins | MME IIT Kharagpur",
  description:
    "Department announcements, research breakthroughs, seminars, workshops, and accolades from Metallurgical & Materials Engineering, IIT Kharagpur.",
};

export default async function NewsPage() {
  const items = await getNewsItems();

  return (
    <main className="theme-light bg-surface-base text-token-primary min-h-screen pt-28 sm:pt-36 pb-20">
      <NewsDirectoryClient items={items} />
    </main>
  );
}
