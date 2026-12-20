import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { LocaleSync } from "@/components/i18n/LocaleSync";
import { DataBootstrap } from "@/components/system/DataBootstrap";
import { SeoSync } from "@/components/system/SeoSync";

const queryClient = new QueryClient();

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <LocaleSync />
        <SeoSync />
        <DataBootstrap />
        {children}
      </BrowserRouter>
    </QueryClientProvider>
  );
}
