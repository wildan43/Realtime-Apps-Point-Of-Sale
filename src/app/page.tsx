"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Utensils, Zap, LayoutGrid, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DarkModeToggle } from "@/components/common/darkmode-toggle";
import { useAuthStore } from "@/stores/auth-store";
import { useInitializeAuth } from "@/hooks/use-initialize-auth";

export default function Home() {
  useInitializeAuth();
  const profile = useAuthStore((state) => state.profile);

  const isStaff = profile.role === "cashier" || profile.role === "kitchen";
  const targetUrl = isStaff ? "/order" : "/admin";
  const buttonLabel = isStaff ? "Buka Kasir / Order" : "Access Dashboard";

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background text-foreground flex flex-col justify-between selection:bg-[#79A396] selection:text-white">
      <div className="pointer-events-none absolute -top-40 right-0 h-[500px] w-[500px] rounded-full bg-[#79A396]/15 blur-[130px] dark:bg-[#79A396]/20" />
      <div className="pointer-events-none absolute top-1/2 right-10 h-[400px] w-[400px] rounded-full bg-[#79A396]/10 blur-[140px] dark:bg-[#79A396]/10" />
      <div className="pointer-events-none absolute -bottom-20 left-10 h-[350px] w-[350px] rounded-full bg-[#79A396]/10 blur-[120px] dark:bg-[#79A396]/10" />

      <div className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-1/2 z-0 flex items-center justify-end overflow-hidden">
        <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-background via-background/80 to-transparent hidden lg:block z-10" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent z-10" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-background to-transparent z-10" />

        <div className="relative w-full h-full flex items-center justify-center lg:justify-end px-6 lg:pr-12">
          <Image
            src="/image/icons-dineflow.png"
            alt="DineFlow Realtime POS Background"
            width={1200}
            height={800}
            priority
            className="w-auto h-auto max-h-[75vh] lg:max-h-[85vh] max-w-full object-contain drop-shadow-[0_20px_50px_rgba(121,163,150,0.25)] dark:drop-shadow-[0_20px_60px_rgba(121,163,150,0.3)] opacity-20 lg:opacity-95 transition-all duration-700 hover:scale-105"
          />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-8 sm:px-8 sm:pt-10 flex justify-end">
        <DarkModeToggle />
      </div>

      <main className="relative z-10 w-full max-w-7xl mx-auto px-6 sm:px-8 py-8 sm:py-12 flex-1 flex items-center">
        <div className="max-w-2xl lg:max-w-xl xl:max-w-2xl space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15]">
              Kelola Operasional{" "}
              <span className="bg-gradient-to-r from-[#79A396] via-[#8cb8ab] to-[#60877a] bg-clip-text text-transparent">
                Restoran & Kasir
              </span>{" "}
              Secara Real-Time
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-xl">
              Tingkatkan efisiensi layanan, sinkronisasi pesanan dapur otomatis,
              serta pembayaran multi-metode secara terpusat dalam satu sistem terpadu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link href={targetUrl}>
              <Button
                size="lg"
                className="h-12 px-7 rounded-xl bg-[#79A396] hover:bg-[#688f83] text-white font-semibold text-base shadow-lg shadow-[#79A396]/25 hover:shadow-[#79A396]/35 transition-all duration-300 flex items-center gap-2 group cursor-pointer"
              >
                {isStaff && <Utensils className="size-4.5" />}
                <span>{buttonLabel}</span>
                <ArrowRight className="size-4.5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-6 border-t border-border/60">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border/40 backdrop-blur-xs">
              <div className="p-2 rounded-lg bg-[#79A396]/15 text-[#79A396] dark:text-[#97c2b5]">
                <Zap className="size-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground">Real-Time Sync</h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Update instan pesanan
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border/40 backdrop-blur-xs">
              <div className="p-2 rounded-lg bg-[#79A396]/15 text-[#79A396] dark:text-[#97c2b5]">
                <LayoutGrid className="size-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground">Visual Table Map</h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Pantau meja kosong & terisi
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border/40 backdrop-blur-xs">
              <div className="p-2 rounded-lg bg-[#79A396]/15 text-[#79A396] dark:text-[#97c2b5]">
                <CreditCard className="size-4" />
              </div>
              <div>
                <h4 className="text-xs font-semibold text-foreground">Multi-Payment</h4>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Multi metode pembayaran
                </p>
              </div>
            </div>
          </div>

        </div>
      </main>

      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground border-t border-border/40">
        <p>© {new Date().getFullYear()} DineFlow POS. Hak cipta dilindungi.</p>
        <p className="flex items-center gap-1.5">
          <span>Dirancang untuk kemudahan operasional kuliner modern</span>
        </p>
      </footer>
    </div>
  );
}
