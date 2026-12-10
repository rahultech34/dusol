"use client";

import React, { useEffect, useState } from "react";
import { AdminSidebar } from "./AdminSidebar";
import { AdminHeader } from "./AdminHeader";

interface AdminLayoutWrapperProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  description?: string;
  adminEmail?: string;
  adminName?: string;
  adminRole?: string;
}

export function AdminLayoutWrapper({
  children,
  title,
  subtitle,
  description,
  adminEmail,
  adminName,
  adminRole,
}: AdminLayoutWrapperProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [fetchedAdmin, setFetchedAdmin] = useState<{
    email?: string;
    name?: string;
    role?: string;
    dbConnected?: boolean;
  }>({});

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        setFetchedAdmin({
          email: data.admin?.email,
          name: data.admin?.name,
          role: data.admin?.role,
          dbConnected: data.database?.connected ?? true,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const resolvedEmail = adminEmail || fetchedAdmin.email || "";
  const resolvedName = adminName || fetchedAdmin.name || "Administrator";
  const resolvedRole = adminRole || fetchedAdmin.role || "Super Admin";
  const resolvedSubtitle = subtitle || description;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans text-slate-900 overflow-x-clip">
      <AdminSidebar
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        desktopOpen={desktopOpen}
        setDesktopOpen={setDesktopOpen}
        adminEmail={resolvedEmail}
        adminName={resolvedName}
        adminRole={resolvedRole}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          onToggleMobile={() => setMobileOpen(!mobileOpen)}
          desktopOpen={desktopOpen}
          onToggleDesktop={() => setDesktopOpen(!desktopOpen)}
          title={title}
          subtitle={resolvedSubtitle}
          adminName={resolvedName}
          dbConnected={fetchedAdmin.dbConnected ?? true}
        />
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
