"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import {
  NAVIGATION_GROUPS,
  NAVIGATION_ITEMS,
  type NavigationItem,
} from "@/config/navigation";
import { ABES_CLOUD_CONFIG } from "@/config/abes-cloud";
import type {
  ConfigReadinessSummary,
  DatabaseEnvStatus,
} from "@/utils/system-status";
import { cn } from "@/utils/cn";
import { NavIcon } from "@/components/layout/nav-icon";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  readiness: ConfigReadinessSummary;
  dbStatus: DatabaseEnvStatus;
}

function BrandMark() {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-600 to-slate-900 text-white shadow-xs">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M7.5 18.5h9.25a4.25 4.25 0 0 0 .82-8.42A5.5 5.5 0 0 0 7.05 8.6 3.75 3.75 0 0 0 7.5 18.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="m10 13.5 1.8-2.2 1.8 1.6 2.1-2.6"
          stroke="#7dd3fc"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function renderStatusDot(status: NavigationItem["status"]) {
  if (status === "ready") {
    return (
      <span
        className="h-1.5 w-1.5 rounded-full bg-emerald-500"
        title="Ready"
        aria-label="Ready"
      />
    );
  }
  if (status === "pending-db") {
    return (
      <span
        className="h-1.5 w-1.5 rounded-full bg-amber-400"
        title="Database pending"
        aria-label="Database pending"
      />
    );
  }
  return null;
}

export function Sidebar({
  isOpen,
  onClose,
  readiness,
  dbStatus,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] transition-opacity duration-200 lg:hidden",
          isOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0",
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <aside
        aria-label="Primary navigation"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200/90 bg-white transition-transform duration-200 ease-out lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand header */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 px-4">
          <Link
            href="/"
            onClick={onClose}
            className="flex min-w-0 items-center gap-3 focus:outline-none"
          >
            <BrandMark />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-slate-900">
                {ABES_CLOUD_CONFIG.app.name}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {ABES_CLOUD_CONFIG.provider.name} Advisor
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAVIGATION_GROUPS.map((group) => {
            const items = NAVIGATION_ITEMS.filter(
              (item) => item.group === group.id,
            );
            return (
              <div key={group.id} className="space-y-1">
                <p className="px-3 pb-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                  {group.label}
                </p>
                {items.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);

                  return (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={onClose}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "group flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                        isActive
                          ? "bg-sky-50 text-sky-700 ring-1 ring-sky-200/70"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <NavIcon
                          name={item.icon}
                          className={cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            isActive
                              ? "text-sky-600"
                              : "text-slate-400 group-hover:text-slate-600",
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {renderStatusDot(item.status)}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Honest live system status footer */}
        <div className="shrink-0 border-t border-slate-200/80 p-3">
          <div className="space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-700">
                System Readiness
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                v{ABES_CLOUD_CONFIG.app.version}
              </span>
            </div>

            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">ABES Rates</span>
                <span
                  className={cn(
                    "font-mono font-medium",
                    readiness.isPricingReady
                      ? "text-emerald-700"
                      : "text-amber-700",
                  )}
                >
                  {readiness.pricingConfigured}/{readiness.pricingTotal} set
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Neon DB</span>
                <span
                  className={cn(
                    "font-medium",
                    dbStatus.isConfigured
                      ? "text-sky-700"
                      : "text-slate-600",
                  )}
                >
                  {dbStatus.isConfigured ? "Env set" : "Deferred"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
