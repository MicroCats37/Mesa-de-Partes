"use client";
import { LoginForm } from "@/components/auth/loginform";
import Image from "next/image";
import logoImg from "@/public/images/logo.png";
export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md">
        {/* Logo & Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center mb-6">
            <div className="relative w-24 h-24 rounded-full bg-white/10 backdrop-blur-sm border-2 border-cip-gold/30 shadow-2xl shadow-cip-gold/20 p-2">
              <img
                src="/images/logo.png"
                width={100}
                height={100}
                alt="CIP Logo"
                className="object-contain rounded-full"
              />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-1 tracking-tight">
            Mesa de Partes Virtual
          </h1>
          <h2 className="text-xl font-semibold text-cip-gold mb-3">CIP Lima</h2>
          <p className="text-white/60 text-sm">
            Colegio de Ingenieros del Perú
          </p>
          <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
            <span className="text-white/70 text-xs">Sistema en línea</span>
          </div>
        </div>

        {/* Card Container */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl">
          <LoginForm />
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-white/40 text-xs">
            © 2025 Colegio de Ingenieros del Perú - Consejo Departamental de
            Lima
          </p>
          <div className="flex items-center justify-center gap-4 mt-3">
            <a
              href="#"
              className="text-white/40 hover:text-cip-gold text-xs transition-colors"
            >
              Términos
            </a>
            <span className="text-white/20">•</span>
            <a
              href="#"
              className="text-white/40 hover:text-cip-gold text-xs transition-colors"
            >
              Privacidad
            </a>
            <span className="text-white/20">•</span>
            <a
              href="#"
              className="text-white/40 hover:text-cip-gold text-xs transition-colors"
            >
              Soporte
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
