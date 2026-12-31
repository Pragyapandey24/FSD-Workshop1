"use client";

import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { getNavigationItemByPath } from "@/config/navigation";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import type {
  ConfigReadinessSummary,
  DatabaseEnvStatus,
} from "@/utils/system-status";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  onMenuOpen: () => void;
  readiness: ConfigReadinessSummary;
  dbStatus: DatabaseEnvStatus;
}

export function Header({ onMenuOpen, readiness, dbStatus }: HeaderProps) {
  const pathname = usePathname();
  const activeItem = getNavigationItemByPath(pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuOpen}
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="hidden sm:inline">{ABES_CLOUD_CONFIG.app.name}</span>
            <span className="hidden text-slate-300 sm:inline">/</span>
            <span className="truncate font-semibold text-slate-900 sm:font-medium">
              {activeItem.label}
            </span>
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Badge
          variant={readiness.isPricingReady ? "success" : "warning"}
          dot
          className="hidden sm:inline-flex"
        >
          {readiness.isPricingReady
            ? "ABES Pricing Ready"
            : "Pricing Pending Rate Card"}
        </Badge>
        <Badge variant={dbStatus.isConfigured ? "info" : "pending"} dot>
          {dbStatus.isConfigured ? "DB Env Set" : "Neon DB Later"}
        </Badge>
      </div>
    </header>
  );
}
