"use client";

import SiteUrls from "@/utils/routs";
import { useRouter } from "next/navigation";

export default function NotFound() {
    const router = useRouter();

    return router.push(SiteUrls.rootNotFound);
}
