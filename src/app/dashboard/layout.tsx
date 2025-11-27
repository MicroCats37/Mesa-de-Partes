// src/app/dashboard/layout.tsx
import { redirect } from "next/navigation";

import { getUserCookie } from "@/lib/auth/utils";
import { DashboardShell } from "./components/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 👉 Obtener el usuario DESDE LA COOKIE (server-side)
  const user = await getUserCookie();
  // ❌ Si no hay usuario → redirigir al login
  if (!user) {
    redirect("/login");
  }

  // ✔️ Usuario válido → mostrar dashboard
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
