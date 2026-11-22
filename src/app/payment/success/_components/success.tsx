"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2, ReceiptText } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function Success() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  const order_id = searchParams.get("order_id");
  const [transactionTime, setTransactionTime] = useState("");

  const { mutate } = useMutation({
    mutationKey: ["mutateUpdateStatusOrder"],
    mutationFn: async () => {
      const { data } = await supabase
        .from("orders")
        .update({
          status: "settled",
        })
        .eq("order_id", order_id)
        .select()
        .single();

      if (data && data.table_id) {
        await supabase
          .from("tables")
          .update({
            status: "available",
          })
          .eq("id", data.table_id);
      }
    },
  });

  useEffect(() => {
    mutate();
    setTransactionTime(
      new Date().toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    );
  }, [order_id]);

  return (
    <Card className="w-full max-w-md mx-auto rounded-3xl border border-border/70 shadow-xl shadow-black/5 dark:shadow-none bg-card/95 backdrop-blur-sm p-6 sm:p-8 flex flex-col items-center text-center space-y-6">
      {/* Brand Logo Header */}
      <div className="flex flex-col items-center gap-1.5 pb-1">
        <Image
          src="/image/logo-dineflow.png"
          alt="DineFlow Logo"
          width={180}
          height={60}
          priority
          className="h-10 w-auto object-contain drop-shadow-xs"
        />
        <span className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground/80">
          Realtime Point of Sales
        </span>
      </div>

      {/* Success Badge Icon */}
      <div className="relative flex items-center justify-center pt-1">
        <div className="size-20 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 flex items-center justify-center ring-8 ring-emerald-500/10 dark:ring-emerald-500/15 border border-emerald-500/30">
          <CheckCircle2 className="size-10 text-emerald-600 dark:text-emerald-400 stroke-[2.2]" />
        </div>
      </div>

      {/* Title & Description */}
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Pembayaran Berhasil!
        </h1>
        <p className="text-xs text-muted-foreground max-w-xs mx-auto leading-relaxed">
          Transaksi telah berhasil diproses. Status pesanan telah diperbarui
          menjadi settled dan meja telah tersedia kembali.
        </p>
      </div>

      {/* Transaction Details Card */}
      <div className="w-full bg-muted/40 dark:bg-muted/20 border border-border/50 rounded-2xl p-4 text-xs space-y-2.5 text-left">
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Order ID</span>
          <span className="font-mono font-semibold text-foreground">
            {order_id ? `#${order_id}` : "-"}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Status Pembayaran</span>
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30">
            PAID (SETTLED)
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-muted-foreground">Waktu Transaksi</span>
          <span className="font-medium text-foreground">
            {transactionTime || "-"}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="w-full space-y-2.5 pt-1">
        {order_id && (
          <Link href={`/order/${order_id}`} className="block w-full">
            <Button className="w-full h-11 rounded-xl bg-[#79A396] hover:bg-[#688f83] text-white font-medium flex items-center justify-center gap-2 shadow-md shadow-[#79A396]/20 transition-all cursor-pointer">
              <ReceiptText className="size-4" />
              <span>Lihat Detail & Cetak Struk</span>
            </Button>
          </Link>
        )}
        <Link href="/order" className="block w-full">
          <Button
            variant={order_id ? "outline" : "default"}
            className={
              order_id
                ? "w-full h-11 rounded-xl border-border/80 hover:bg-accent font-medium flex items-center justify-center gap-2 transition-all cursor-pointer"
                : "w-full h-11 rounded-xl bg-[#79A396] hover:bg-[#688f83] text-white font-medium flex items-center justify-center gap-2 shadow-md shadow-[#79A396]/20 transition-all cursor-pointer"
            }
          >
            <ArrowLeft className="size-4" />
            <span>Kembali ke Daftar Pesanan</span>
          </Button>
        </Link>
      </div>

      {/* Footer Branding */}
      <p className="text-[11px] text-muted-foreground/70">
        DineFlow Realtime POS • Terima kasih atas transaksi Anda
      </p>
    </Card>
  );
}
