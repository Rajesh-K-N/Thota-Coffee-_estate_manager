"use client";

import { useEffect } from "react";
import { clearSignInLoader } from "@/components/sign-in-loader";

export function DashboardReady() {
  useEffect(() => clearSignInLoader(), []);
  return null;
}
