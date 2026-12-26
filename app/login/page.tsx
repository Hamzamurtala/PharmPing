import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <AuthSplitLayout>
      <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-surface" />}>
        <LoginForm />
      </Suspense>
    </AuthSplitLayout>
  );
}
