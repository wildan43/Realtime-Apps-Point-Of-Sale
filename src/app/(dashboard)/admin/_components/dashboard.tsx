"use client";

import { useState } from "react";
import LineCharts from "@/components/common/line-chart";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { convertIDR } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

export default function Dashboard() {
  const supabase = createClient();
  const today = new Date();
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth() + 1);

  const { data: firstOrderYear, error: firstOrderYearError } = useQuery({
    queryKey: ["first-settled-order-year"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("created_at")
        .eq("status", "settled")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data
        ? new Date(data.created_at).getFullYear()
        : today.getFullYear();
    },
  });

  const { data: orders, error: ordersError } = useQuery({
    queryKey: ["orders-per-week", selectedYear, selectedMonth],
    queryFn: async () => {
      const startDate = new Date(selectedYear, selectedMonth - 1, 1);
      const endDate = new Date(selectedYear, selectedMonth, 1);
      const pageSize = 1000;
      const monthOrders: { id: string; created_at: string }[] = [];
      let offset = 0;

      while (true) {
        const { data, error } = await supabase
          .from("orders")
          .select("id, created_at")
          .eq("status", "settled")
          .gte("created_at", startDate.toISOString())
          .lt("created_at", endDate.toISOString())
          .order("created_at")
          .order("id")
          .range(offset, offset + pageSize - 1);

        if (error) throw error;

        monthOrders.push(...(data ?? []));
        if (!data || data.length < pageSize) break;
        offset += pageSize;
      }

      const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
      const weeklyTotals = Array.from(
        { length: Math.ceil(daysInMonth / 7) },
        () => 0,
      );

      monthOrders.forEach((order) => {
        const day = new Date(order.created_at).getDate();
        const weekIndex = Math.floor((day - 1) / 7);
        weeklyTotals[weekIndex] += 1;
      });

      return weeklyTotals.map((total, index) => ({
        name: `Minggu ${index + 1}`,
        total,
      }));
    },
  });

  const currentYear = today.getFullYear();
  const earliestYear = Math.min(firstOrderYear ?? currentYear, currentYear);
  const years = Array.from(
    { length: currentYear - earliestYear + 1 },
    (_, index) => currentYear - index,
  );
  const months = Array.from({ length: 12 }, (_, index) => ({
    value: index + 1,
    label: new Intl.DateTimeFormat("id-ID", { month: "long" }).format(
      new Date(2000, index, 1),
    ),
  }));

  const thisMonth = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    1,
  ).toISOString();

  const lastMonth = new Date(new Date().getFullYear(), 0, 1).toISOString();

  const { data: revenue } = useQuery({
    queryKey: ["revenue"],
    queryFn: async () => {
      const { data: dataThisMonth } = await supabase
        .from("orders_menus")
        .select("nominal, created_at")
        .gte("created_at", thisMonth);

      const { data: dataLastMonth } = await supabase
        .from("orders_menus")
        .select("nominal, created_at")
        .gte("created_at", lastMonth)
        .lt("created_at", thisMonth);

      const totalRevenueThisMonth = (dataThisMonth ?? []).reduce(
        (sum, item) => {
          return sum + item.nominal;
        },
        0,
      );

      const totalRevenueLastMonth = (dataLastMonth ?? []).reduce(
        (sum, item) => {
          return sum + item.nominal;
        },
        0,
      );

      const growthRate = (
        ((totalRevenueThisMonth - totalRevenueLastMonth) /
          totalRevenueLastMonth) *
        100
      ).toFixed(2);

      const daysInData = new Set(
        (dataThisMonth ?? []).map((item) =>
          new Date(item.created_at).toISOString().slice(0, 10),
        ),
      ).size;

      const averageRevenueThisMonth =
        daysInData > 0 ? totalRevenueThisMonth / daysInData : 0;

      return {
        totalRevenueThisMonth,
        totalRevenueLastMonth,
        averageRevenueThisMonth,
        growthRate,
      };
    },
  });

  const { data: totalOrder } = useQuery({
    queryKey: ["total-order"],
    queryFn: async () => {
      const { count } = await supabase
        .from("orders")
        .select("id", { count: "exact" })
        .eq("status", "settled")
        .gte("created_at", thisMonth);

      return count;
    },
  });

  const { data: lastOrder } = useQuery({
    queryKey: ["last-order"],
    queryFn: async () => {
      const { data } = await supabase
        .from("orders")
        .select("id, order_id, customer_name, status, created_at, tables(name, id)")
        .eq("status", "process")
        .order("created_at", { ascending: false });

      return data;
    },
  });

  return (
    <div className="w-full">
      <div className="flex flex-col lg:flex-row mb-4 gap-2 justify-between w-full">
        <h1 className="text-2xl font-bold">Dashboard</h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        <Card className="relative overflow-hidden border-none bg-gradient-to-br from-[#80A89C] via-[#79A396] to-[#598074] text-white shadow-md shadow-[#79A396]/20">
          <div className="absolute top-0 right-0 -mt-6 -mr-6 w-28 h-28 rounded-full bg-white/10 blur-xl pointer-events-none" />
          <CardHeader>
            <CardDescription className="font-medium text-white/90">
              Total Pendapatan
            </CardDescription>
            <CardTitle className="text-3xl font-bold text-white">
              {convertIDR(revenue?.totalRevenueThisMonth ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <div className="text-white/80 text-sm">
              *Pendapatan bulan ini
            </div>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Rata-rata Pendapatan</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {convertIDR(revenue?.averageRevenueThisMonth ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <div className="text-muted-foreground text-sm">
              *Rata-rata per hari
            </div>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Pesanan</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {totalOrder ?? 0}
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <div className="text-muted-foreground text-sm">
              *Pesanan selesai bulan ini
            </div>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Tingkat Pertumbuhan</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {revenue?.growthRate ?? 0}%
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <div className="text-muted-foreground text-sm">
              *Dibandingkan bulan lalu
            </div>
          </CardFooter>
        </Card>
      </div>
      <div className="flex flex-col lg:flex-row gap-4">
        <Card className="w-full lg:w-2/3">
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Transaksi per Minggu</CardTitle>
              <CardDescription>
                Jumlah transaksi selesai per minggu untuk bulan yang dipilih
              </CardDescription>
            </div>
            <div className="flex gap-3">
              <div className="flex flex-col gap-1">
                <span
                  id="transaction-month-label"
                  className="text-xs text-muted-foreground"
                >
                  Bulan
                </span>
                <Select
                  value={selectedMonth.toString()}
                  onValueChange={(value) => setSelectedMonth(Number(value))}
                >
                  <SelectTrigger
                    className="w-32"
                    aria-labelledby="transaction-month-label"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((month) => (
                      <SelectItem
                        key={month.value}
                        value={month.value.toString()}
                      >
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-1">
                <span
                  id="transaction-year-label"
                  className="text-xs text-muted-foreground"
                >
                  Tahun
                </span>
                <Select
                  value={selectedYear.toString()}
                  onValueChange={(value) => setSelectedYear(Number(value))}
                >
                  <SelectTrigger
                    className="w-24"
                    aria-labelledby="transaction-year-label"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <div className="w-full h-64 p-6">
            {firstOrderYearError || ordersError ? (
              <p role="alert" className="text-sm text-destructive">
                Gagal memuat data transaksi.
              </p>
            ) : (
              <LineCharts data={orders} />
            )}
          </div>
        </Card>
        <Card className="w-full lg:w-1/3 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <div>
              <CardTitle className="text-lg font-bold">Pesanan Aktif</CardTitle>
              <CardDescription className="text-xs mt-0.5">
                Semua pesanan yang sedang diproses
              </CardDescription>
            </div>
            {lastOrder && lastOrder.length > 0 && (
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-[#79A396]/15 text-[#52776d] dark:text-[#9ec4b8] border border-[#79A396]/20">
                {lastOrder.length} pesanan
              </span>
            )}
          </CardHeader>
          <div className="px-6 pb-6 space-y-2.5 max-h-[360px] overflow-y-auto">
            {lastOrder && lastOrder.length > 0 ? (
              lastOrder.map((order) => {
                const tableName =
                  (order.tables as unknown as { name: string })?.name ?? "-";
                const timeStr = order.created_at
                  ? new Intl.DateTimeFormat("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(order.created_at))
                  : null;

                return (
                  <div
                    key={order.id}
                    className="p-3.5 rounded-xl border border-border bg-card hover:bg-[#79A396]/5 hover:border-[#79A396]/50 transition-all duration-200 flex items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-sm leading-tight text-foreground truncate">
                          {order.customer_name}
                        </h3>
                        {timeStr && (
                          <span className="text-[11px] text-muted-foreground shrink-0">
                            • {timeStr}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap text-xs text-muted-foreground">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#79A396]/15 text-[#4e746a] dark:text-[#9ec4b8]">
                          Meja {tableName}
                        </span>
                        <span className="truncate">ID: {order.id}</span>
                      </div>
                    </div>
                    <Link
                      href={`/order/${order.order_id}`}
                      className="shrink-0"
                    >
                      <Button
                        className="bg-[#79A396] hover:bg-[#688f83] text-white text-xs h-8 px-3 rounded-lg shadow-xs font-medium"
                        size="sm"
                      >
                        Detail
                      </Button>
                    </Link>
                  </div>
                );
              })
            ) : (
              <div className="py-10 text-center text-sm text-muted-foreground flex flex-col items-center justify-center gap-2">
                <p>Tidak ada pesanan aktif</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
