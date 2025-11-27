"use client";

import {
  FileText,
  Inbox,
  LogOut,
  ChevronRight,
  Home,
  Settings,
  HelpCircle,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { LoginUserData } from "@/schemas/auth";
import { useAppStore } from "@/store/authStorage";
import { logoutAction } from "@/actions/auth";

interface SidebarProps {
  open: boolean;
  onToggle: (open: boolean) => void;
  user: LoginUserData;
}

const menuItems = [
  { name: "Inicio", href: "/dashboard", icon: Home },
  {
    name: "Solicitudes",
    href: "/dashboard/solicitudes",
    icon: Inbox,
    badge: "5",
  },
  { name: "Expedientes", href: "/dashboard/expedientes", icon: FileText },
];

const bottomMenuItems = [
  { name: "Configuración", href: "/dashboard/configuracion", icon: Settings },
  { name: "Ayuda", href: "/dashboard/ayuda", icon: HelpCircle },
];

export function Sidebar({ open, onToggle, user }: SidebarProps) {
  const pathname = usePathname();

  const me_clearDetails = useAppStore((state) => state.me_clearDetails);
  const auth_clearSession = useAppStore((state) => state.auth_clearSession);

  const menuItems = [
    {
      name: "Solicitudes",
      href: "/dashboard/solicitudes",
      icon: Inbox,
      badge: "5",
    },
    { name: "Expedientes", href: "/dashboard/expedientes", icon: FileText },
  ];

  // 5. Handler de Logout
  const handleLogout = async () => {
    // Primero, limpia cualquier estado residual del cliente (Zustand)
    auth_clearSession();
    me_clearDetails();

    // Luego, llama a la Server Action. Esta acción eliminará la cookie
    // y forzará la redirección de toda la aplicación.
    await logoutAction();
    // Ya no necesitas router.push, la Server Action lo maneja.
  };

  const getInitials = (name: string | null, username: string) => {
    if (name) {
      return name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .substring(0, 2)
        .toUpperCase();
    }
    return username.substring(0, 2).toUpperCase();
  };

  const getRolColor = (rol: string) => {
    switch (rol.toLowerCase()) {
      case "admin":
        return "bg-amber-500/20 text-amber-300 border-amber-500/30";
      case "mesa de partes":
        return "bg-red-100 text-blue-300 border-blue-500/30";
      case "revisor":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
      default:
        return "bg-white/10 text-white/70 border-white/20";
    }
  };

  return (
    <TooltipProvider delayDuration={0}>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => onToggle(false)}
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-0 h-screen w-72 bg-sidebar text-sidebar-foreground shadow-2xl transform transition-transform duration-300 ease-out z-50",
          "lg:relative lg:translate-x-0 flex flex-col",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Header con Logo CIP */}
        <div className="p-5 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center ring-2 ring-amber-500/50 shadow-lg">
              <img
                src="/images/logo.png"
                alt="CIP Logo"
                className="w-10 h-10 object-contain"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="font-bold text-base text-white tracking-tight">
                CIP
              </h1>
              <p className="text-xs text-sidebar-foreground/60 truncate">
                Sistema de Mesa de Partes Virtual
              </p>
            </div>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4">
          <div className="p-4 bg-sidebar-accent rounded-xl border border-sidebar-border">
            <div className="flex items-center gap-3 mb-3">
              <Avatar className="h-11 w-11 ring-2 ring-primary/50">
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-sm">
                  {getInitials(user.fullname, user.username)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-white truncate">
                  {user.fullname || user.username}
                </p>
                <p className="text-xs text-sidebar-foreground/60 truncate">
                  @{user.username}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-sidebar-foreground/50 uppercase tracking-wider">
                  Rol
                </span>
                <Badge
                  variant="outline"
                  className={cn("text-xs font-medium", getRolColor(user.rol))}
                >
                  {user.rol}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          <p className="px-3 py-2 text-xs font-semibold text-sidebar-foreground/40 uppercase tracking-wider">
            Menú Principal
          </p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <Tooltip key={item.href}>
                <TooltipTrigger asChild>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200 group",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                    )}
                    onClick={() => onToggle(false)}
                  >
                    <div className="flex items-center gap-3">
                      <Icon
                        className={cn(
                          "w-5 h-5 transition-colors",
                          isActive
                            ? "text-primary-foreground"
                            : "text-sidebar-foreground/50 group-hover:text-amber-400",
                        )}
                      />
                      <span className="font-medium text-sm">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.badge && (
                        <Badge className="bg-amber-500 text-amber-950 hover:bg-amber-400 text-xs px-2 py-0.5">
                          {item.badge}
                        </Badge>
                      )}
                      {isActive && <ChevronRight className="w-4 h-4" />}
                    </div>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right" className="lg:hidden">
                  {item.name}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="p-3 border-t border-sidebar-border space-y-1">
          {bottomMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-foreground"
                    : "text-sidebar-foreground/50 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                )}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}

          <Button
            onClick={handleLogout}
            variant="ghost"
            className="w-full justify-start gap-3 px-3 py-2.5 h-auto text-sidebar-foreground/50 hover:text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Cerrar Sesión</span>
          </Button>
        </div>
      </aside>
    </TooltipProvider>
  );
}
