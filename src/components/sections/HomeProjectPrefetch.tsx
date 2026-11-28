"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function HomeProjectPrefetch({ paths }: { paths: string[] }) {
  const router = useRouter();

  useEffect(() => {
    paths.forEach((path) => router.prefetch(path));
  }, [paths, router]);

  return null;
}
