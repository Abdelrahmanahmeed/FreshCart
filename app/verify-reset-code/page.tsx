import VerifyResetCodeForm from "@/components/Auth/VerifyResetCodeForm";
import { Suspense } from "react";

export default function VerifyResetCodePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <div className="size-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#0aad0a]" />
        </div>
      }
    >
      <VerifyResetCodeForm />
    </Suspense>
  );
}
