// app/layout.tsx - CONVERTIR A SERVIDOR
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ReactQueryProvider from "@/providers/ReactQueryProvider";

import { dehydrate, QueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const queryClient = new QueryClient();
  const dehydratedState = dehydrate(queryClient);
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Toaster></Toaster>
        <ReactQueryProvider dehydratedState={dehydratedState}>
          {children}
        </ReactQueryProvider>
      </body>
    </html>
  );
}
