"use client";

import { ArrowRight, FileText, Inbox, Users } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useMisPendientes } from "@/hooks/solicitudes/useMisPendientes"; // Tu hook

export default function DashboardPage() {
  // 1. Llamamos al hook. Gracias a la caché, los datos cargan al instante si el Shell ya los pidió.
  const { data, isLoading, isError } = useMisPendientes();

  if (isLoading) {
    return <div className="p-6">Cargando tablero...</div>;
  }

  if (isError || !data) {
    return (
      <div className="p-6 text-red-500">Error al cargar datos del tablero.</div>
    );
  }

  // 2. Extraemos los datos reales
  const asignadas = data.solicitud_asignado;
  const adjuntas = data.solicitudes_adjuntadas;
  const totalPendientes = asignadas.cantidad + adjuntas.cantidad;

  // 3. Combinamos las listas para mostrar "Actividad Reciente" (opcional)
  // Aquí unimos ambas listas para mostrarlas en la tabla de abajo
  const actividadReciente = [
    ...asignadas.detalle.map((item) => ({ ...item, tipo: "Asignado" })),
    ...adjuntas.detalle.map((item) => ({ ...item, tipo: "Colaborador" })),
  ].slice(0, 5); // Solo mostramos las primeras 5

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Panel de Control</h1>
        <p className="text-muted-foreground mt-1">
          Resumen de tus actividades pendientes
        </p>
      </div>

      {/* TARJETAS DE RESUMEN (KPIs) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* CARD 1: TOTAL PENDIENTES */}
        <Card className="p-6 border-l-4 border-l-primary hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Total Pendientes
              </p>
              <p className="text-2xl font-bold text-foreground mt-2">
                {totalPendientes}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Solicitudes activas
              </p>
            </div>
            <div className="p-3 rounded-lg bg-primary/10">
              <Inbox className="w-6 h-6 text-primary" />
            </div>
          </div>
        </Card>

        {/* CARD 2: ASIGNADAS A MÍ */}
        <Card className="p-6 border-l-4 border-l-amber-500 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Mis Asignaciones
              </p>
              <p className="text-2xl font-bold text-foreground mt-2">
                {asignadas.cantidad}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Soy el responsable
              </p>
            </div>
            <div className="p-3 rounded-lg bg-amber-500/10">
              <FileText className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </Card>

        {/* CARD 3: COLABORACIONES (ADJUNTAS) */}
        <Card className="p-6 border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Colaboraciones
              </p>
              <p className="text-2xl font-bold text-foreground mt-2">
                {adjuntas.cantidad}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Estoy adjunto
              </p>
            </div>
            <div className="p-3 rounded-lg bg-blue-500/10">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* LISTA DE ACTIVIDAD (REAL) */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            Solicitudes Pendientes
          </h2>
          <Link
            href="/dashboard/solicitudes"
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            Ver todas <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="space-y-1">
          {actividadReciente.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4">
              No tienes solicitudes pendientes.
            </p>
          ) : (
            actividadReciente.map((item) => (
              <div
                key={`${item.tipo}-${item.id_expediente}`}
                className="flex items-center justify-between py-3 border-b last:border-0 border-border hover:bg-muted/50 px-2 rounded-md transition-colors"
              >
                <div>
                  <div className="flex items-center gap-2">
                    {/* Link al Expediente */}
                    <Link
                      href={`/dashboard/expedientes/${item.id_expediente}`}
                      className="text-sm font-medium text-foreground hover:text-primary hover:underline"
                    >
                      {item.expediente_id_publico}
                    </Link>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Etiqueta para saber si es asignada o colaborador */}
                  <span
                    className={`px-3 py-1 text-xs font-medium rounded-full ${
                      item.tipo === "Asignado"
                        ? "bg-amber-100 text-amber-700 border border-amber-200"
                        : "bg-blue-100 text-blue-700 border border-blue-200"
                    }`}
                  >
                    {item.tipo}
                  </span>

                  {/* Botón para ir a la Solicitud */}
                  <Link
                    href={`/dashboard/expedientes/${item.id_expediente}`}
                    className="text-xs border px-2 py-1 rounded hover:bg-accent"
                  >
                    Ver Solicitud
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
