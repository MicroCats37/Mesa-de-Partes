"use client";

import type React from "react";
import { useState } from "react";
import { Header } from "@/components/dashboard/header";
import { Sidebar } from "@/components/dashboard/sidebar";
// 1. IMPORTAMOS EL HOOK
import { useMisPendientes } from "@/hooks/solicitudes/useMisPendientes";
import type { LoginUserData } from "@/schemas/auth";

interface DashboardShellProps {
  user: LoginUserData;
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // 2. LLAMAMOS AL HOOK (React Query se encarga de la caché y de refrescar)
  const { data } = useMisPendientes();
  // 3. CALCULAMOS EL TOTAL
  // Sumamos asignadas + adjuntadas. Usamos "|| 0" por si data es undefined (aún cargando)
  const totalSolicitudes =
    (data?.solicitud_asignado.cantidad || 0) +
    (data?.solicitudes_adjuntadas.cantidad || 0);

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* 4. PASAMOS LA PROP AL SIDEBAR */}
      <Sidebar
        open={sidebarOpen}
        onToggle={setSidebarOpen}
        user={user}
        solicitudesCount={totalSolicitudes}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          user={user}
        />

        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
