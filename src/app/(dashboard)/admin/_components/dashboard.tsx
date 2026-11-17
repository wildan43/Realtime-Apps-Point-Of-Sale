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
        name: `Week ${index + 1}`,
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
    label: new Intl.DateTimeFormat("en-US", { month: "long" }).format(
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
    queryKey: ["revenue-this-month"],
    queryFn: async () => {
      const { data: dataThisMonth } = await supabase
        .from("orders_menus")
        .select("quantity, menus (price), created_at")
        .gte("created_at", thisMonth);

      const { data: dataLastMonth } = await supabase
        .from("orders_menus")
        .select("quantity, menus (price), created_at")
        .gte("created_at", lastMonth)
        .lt("created_at", thisMonth);

      const totalRevenueThisMonth = (dataThisMonth ?? []).reduce(
        (sum, item) => {
          const price = (item.menus as unknown as { price: number }).price;
          return sum + price * item.quantity;
        },
        0,
      );

      const totalRevenueLastMonth = (dataLastMonth ?? []).reduce(
        (sum, item) => {
          const price = (item.menus as unknown as { price: number }).price;
          return sum + price * item.quantity;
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
        .select("id, order_id, customer_name, status, tables(name, id)")
        .eq("status", "process")
        .limit(5)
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
        <Card>
          <CardHeader>
            <CardDescription>Total Revenue</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {convertIDR(revenue?.totalRevenueThisMonth ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <div className="text-muted-foreground text-sm">
              *Revenue this month
            </div>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Average Revenue</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {convertIDR(revenue?.averageRevenueThisMonth ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <div className="text-muted-foreground text-sm">
              *Average per day
            </div>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total Order</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {totalOrder ?? 0}
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <div className="text-muted-foreground text-sm">
              *Order settled this month
            </div>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Growth Rate</CardDescription>
            <CardTitle className="text-3xl font-bold">
              {revenue?.growthRate ?? 0}%
            </CardTitle>
          </CardHeader>
          <CardFooter>
            <div className="text-muted-foreground text-sm">
              *Compared to last month
            </div>
          </CardFooter>
        </Card>
      </div>
      <div className="flex flex-col lg:flex-row gap-4">
        <Card className="w-full lg:w-2/3">
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Transactions per Week</CardTitle>
              <CardDescription>
                Number of settled transactions per week for the selected month
              </CardDescription>
            </div>
            <div className="flex gap-3">
              <div className="flex flex-col gap-1">
                <span
                  id="transaction-month-label"
                  className="text-xs text-muted-foreground"
                >
                  Month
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
                  Year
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
                Failed to load transaction data.
              </p>
            ) : (
              <LineCharts data={orders} />
            )}
          </div>
        </Card>
        <Card className="w-full lg:w-1/3">
          <CardHeader>
            <CardTitle>Active Order</CardTitle>
            <CardDescription>Showing last 5 active orders</CardDescription>
          </CardHeader>
          <div className="px-6">
            {lastOrder ? (
              lastOrder.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center gap-4 justify-between mb-4"
                >
                  <div>
                    <h3 className="font-semibold">{order.customer_name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Table:{" "}
                      {(order.tables as unknown as { name: string }).name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Order ID: {order.id}
                    </p>
                  </div>
                  <Link href={`/order/${order.order_id}`}>
                    <Button className="mt-2" size="sm">
                      Detail
                    </Button>
                  </Link>
                </div>
              ))
            ) : (
              <p>No active orders</p>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
