import { Suspense } from "react";
import { isGoogleAuthConfigured } from "@/auth";
import { LoginFormClient } from "./LoginFormClient";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-md h-96 rounded-3xl border border-[#E6DFD3] bg-white animate-pulse" />
      }
    >
      <LoginFormClient googleEnabled={isGoogleAuthConfigured} />
    </Suspense>
  );
}
