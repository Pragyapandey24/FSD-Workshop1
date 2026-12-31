import type { Metadata } from "next";
import { AppShell } from "@/components/layout/app-shell";
import {
  getConfigReadinessSummary,
  getDatabaseEnvStatus,
} from "@/utils/system-status";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CloudWise – Cloud Service Model & Cost Advisor",
    template: "%s | CloudWise",
  },
  description:
    "Cloud service model recommendation, transparent cost estimation, and auto-scaling simulation workspace for ABES Cloud.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const readiness = getConfigReadinessSummary();
  const dbStatus = getDatabaseEnvStatus();

  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AppShell readiness={readiness} dbStatus={dbStatus}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
