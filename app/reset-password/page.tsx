import ResetPasswordForm from "@/components/Auth/ResetPasswordForm";
import { Suspense } from "react";

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center bg-[#f7fbf7]">
          <div className="size-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
