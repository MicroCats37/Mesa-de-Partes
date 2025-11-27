"use client";

import { Card } from "@/components/ui/card";
import { FileText, Clock, CheckCircle, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Bienvenido</h1>
        <p className="text-muted-foreground mt-1">
          Gestiona tus expedientes y solicitudes desde aquí
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-l-4 border-l-primary hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Expedientes Activos
              </p>
              <p className="text-2xl font-bold text-foreground mt-2">12</p>
              <p className="text-xs text-muted-foreground mt-1">
                +2 esta semana
              </p>
            </div>
            <div className="p-3 rounded-lg bg-primary/10">
              <FileText className="w-6 h-6 text-primary" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-l-4 border-l-secondary hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Solicitudes Pendientes
              </p>
              <p className="text-2xl font-bold text-foreground mt-2">5</p>
              <p className="text-xs text-muted-foreground mt-1">
                Requieren atención
              </p>
            </div>
            <div className="p-3 rounded-lg bg-secondary/10">
              <Clock className="w-6 h-6 text-secondary" />
            </div>
          </div>
        </Card>

        <Card className="p-6 border-l-4 border-l-chart-3 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Completadas
              </p>
              <p className="text-2xl font-bold text-foreground mt-2">28</p>
              <p className="text-xs text-muted-foreground mt-1">Este mes</p>
            </div>
            <div className="p-3 rounded-lg bg-chart-3/10">
              <CheckCircle className="w-6 h-6 text-chart-3" />
            </div>
          </div>
        </Card>
      </div>

      {/* Quick actions section */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">
            Actividad Reciente
          </h2>
        </div>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-3 border-b border-border">
            <div>
              <p className="text-sm font-medium text-foreground">
                Expediente #EXP-2025-001
              </p>
              <p className="text-xs text-muted-foreground">
                Registrado hace 2 horas
              </p>
            </div>
            <span className="px-3 py-1 text-xs font-medium bg-primary/10 text-primary rounded-full">
              En proceso
            </span>
          </div>
          <div className="flex items-center justify-between py-3 border-b border-border">
            <div>
              <p className="text-sm font-medium text-foreground">
                Solicitud #SOL-2025-015
              </p>
              <p className="text-xs text-muted-foreground">
                Registrada hace 5 horas
              </p>
            </div>
            <span className="px-3 py-1 text-xs font-medium bg-secondary/10 text-secondary rounded-full">
              Pendiente
            </span>
          </div>
          <div className="flex items-center justify-between py-3">
            <div>
              <p className="text-sm font-medium text-foreground">
                Expediente #EXP-2025-002
              </p>
              <p className="text-xs text-muted-foreground">
                Completado hace 1 día
              </p>
            </div>
            <span className="px-3 py-1 text-xs font-medium bg-chart-3/10 text-chart-3 rounded-full">
              Completada
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
