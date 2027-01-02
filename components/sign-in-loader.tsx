"use client";

import { useEffect, useState } from "react";
import Loader from "./ui/loader";

export const SIGN_IN_LOADER_KEY = "thota-sign-in-loading";

export function clearSignInLoader() {
  sessionStorage.removeItem(SIGN_IN_LOADER_KEY);
  window.dispatchEvent(new Event("thota-sign-in-loader-change"));
}

export function SignInLoader() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(sessionStorage.getItem(SIGN_IN_LOADER_KEY) === "1");
    update();
    window.addEventListener("thota-sign-in-loader-change", update);
    return () => window.removeEventListener("thota-sign-in-loader-change", update);
  }, []);

  if (!visible) return null;
  return (
    <div className="fixed inset-0 z-[100]">
      <Loader title="Signing in" subtitle="Opening your estate" />
    </div>
  );
}

