"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import type {
  ConfigReadinessSummary,
  DatabaseEnvStatus,
} from "@/utils/system-status";

interface AppShellProps {
  children: ReactNode;
  readiness: ConfigReadinessSummary;
  dbStatus: DatabaseEnvStatus;
}

export function AppShell({ children, readiness, dbStatus }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        readiness={readiness}
        dbStatus={dbStatus}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <Header
          onMenuOpen={() => setSidebarOpen(true)}
          readiness={readiness}
          dbStatus={dbStatus}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-200/70 bg-white/60 px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>
              CloudWise – Cloud Service Model and Cost Advisor (ABES Cloud)
            </span>
            <span className="font-mono text-[11px] text-slate-400">
              No invented rates · Zero paid APIs · Neon PostgreSQL deferred
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
