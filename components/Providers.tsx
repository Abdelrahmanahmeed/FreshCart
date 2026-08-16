"use client";

import { SessionProvider } from "next-auth/react";
import type { Session } from "next-auth";
import { Toaster } from "sonner";
import NavigationProgress from "./NavigationProgress";

type ProvidersProps = {
  children: React.ReactNode;
  session: Session | null;
};

export default function Providers({ children, session }: ProvidersProps) {
  return (
    <SessionProvider session={session} refetchOnWindowFocus={false}>
      <NavigationProgress />
      {children}
      <Toaster
        position="top-center"
        richColors
        closeButton
        expand
        visibleToasts={3}
        toastOptions={{
          classNames: {
            toast: "font-sans shadow-lg",
          },
        }}
      />
    </SessionProvider>
  );
}
