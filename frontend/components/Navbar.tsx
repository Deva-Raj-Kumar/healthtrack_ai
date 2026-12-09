"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  Clock,
  Info,
  LayoutGrid,
  Menu,
  PanelLeft,
  X,
} from "lucide-react";
import { getHealth } from "@/lib/api";
import type { HealthResponse } from "@/types/prediction";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutGrid },
  { href: "/results", label: "Results", icon: Activity },
  { href: "/history", label: "History", icon: Clock },
  { href: "/about", label: "About & Disclaimer", icon: Info },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [health, setHealth] = useState<HealthResponse | null>(null);

  useEffect(() => {
    let active = true;
    getHealth()
      .then((data) => {
        if (active) setHealth(data);
      })
      .catch(() => {
        if (active) setHealth(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-sm font-bold text-slate-900">HealthTrack AI</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label="Toggle navigation menu"
          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-b border-slate-100 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "text-slate-600 hover:bg-emerald-50/60 hover:text-emerald-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}

      {/* Desktop Left Sidebar */}
      <aside
        aria-label="Sidebar navigation"
        className={`hidden md:flex md:flex-col md:justify-between md:border-r md:border-slate-100 md:bg-white md:py-5 md:transition-all md:duration-200 ${
          collapsed ? "md:w-20 md:px-3" : "md:w-60 md:px-4"
        }`}
      >
        <div>
          {/* Brand Row */}
          <div
            className={`pb-6 ${
              collapsed
                ? "flex flex-col items-center gap-3"
                : "flex items-center justify-between px-1"
            }`}
          >
            <Link
              href="/"
              title="HealthTrack AI"
              className="flex shrink-0 items-center gap-2.5 focus:outline-none"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
                <Activity className="h-4 w-4" aria-hidden="true" />
              </span>
              {!collapsed && (
                <span className="truncate text-sm font-bold tracking-tight text-slate-900">
                  HealthTrack AI
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="shrink-0 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <PanelLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav aria-label="Main navigation" className="space-y-1.5">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  title={collapsed ? label : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-emerald-700 text-white shadow-sm"
                      : "text-slate-600 hover:bg-emerald-50/70 hover:text-emerald-900"
                  } ${collapsed ? "justify-center px-2" : ""}`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom System Readiness Pill */}
        {!collapsed && (
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3 text-[11px] text-slate-600">
            <div className="flex items-center justify-between">
              <span>ML Classifier</span>
              <span
                className={`font-semibold ${
                  health?.model_loaded ? "text-emerald-700" : "text-slate-400"
                }`}
              >
                {health ? (health.model_loaded ? "Ready" : "Offline") : "..."}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span>MySQL DB</span>
              <span
                className={`font-semibold ${
                  health?.database_connected ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                {health ? (health.database_connected ? "Connected" : "Offline") : "..."}
              </span>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
