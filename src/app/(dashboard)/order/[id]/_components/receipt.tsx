"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { usePricing } from "@/hooks/use-pricing";
import { convertIDR } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";
import { Menu } from "@/validations/menu-validation";
import { FileText, Printer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";

interface ReceiptProps {
  order: {
    customer_name: string;
    tables: { name: string }[];
    status: string;
    created_at: string;
  };
  orderMenu:
    | {
        menus: Menu;
        quantity: number;
        status: string;
        id: string;
        nominal: number;
        notes?: string;
      }[]
    | null
    | undefined;
  orderId: string;
}

// Reusable Receipt / Invoice Paper Component
const InvoicePaper = ({
  order,
  orderMenu,
  orderId,
  tableName,
  formattedDate,
  cashierName,
  totalPrice,
  tax,
  service,
  grandTotal,
}: {
  order: ReceiptProps["order"];
  orderMenu: ReceiptProps["orderMenu"];
  orderId: string;
  tableName: string;
  formattedDate: string;
  cashierName: string;
  totalPrice: number;
  tax: number;
  service: number;
  grandTotal: number;
}) => {
  return (
    <div className="w-[340px] sm:w-[360px] mx-auto p-4 sm:p-6 bg-white text-neutral-900 font-sans text-xs leading-relaxed select-text">
      <div className="flex flex-col items-center text-center pb-4 border-b border-dashed border-neutral-300">
        <div className="flex items-center gap-2 mb-1">
          <img
            src="/image/icon-mark-dineflow.png"
            alt="DineFlow Logo"
            className="w-7 h-7 object-contain"
          />
          <span className="text-xl font-extrabold tracking-tight text-neutral-950 font-sans">
            DineFlow
          </span>
        </div>
        <p className="text-[11px] font-semibold text-neutral-600">
          Restaurant & Point of Sale
        </p>
        <p className="text-[10px] text-neutral-500 mt-0.5">
          Jl. Telekomunikasi No. 1, Bandung, Jawa Barat
        </p>
        <p className="text-[10px] text-neutral-400">
          Telp: +62 812-3456-7890 • www.dineflow.id
        </p>
        <div className="mt-2.5 px-3 py-0.5 rounded-full border border-neutral-300 text-[10px] font-bold uppercase tracking-wider text-neutral-700 bg-neutral-50">
          TAX INVOICE / RECEIPT
        </div>
      </div>

      <div className="py-3 border-b border-dashed border-neutral-300 space-y-1.5 text-[11px]">
        <div className="flex justify-between items-center">
          <span className="text-neutral-500">Invoice No</span>
          <span className="font-semibold text-neutral-900 font-mono">
            #{orderId}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-neutral-500">Date & Time</span>
          <span className="font-medium text-neutral-800">{formattedDate}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-neutral-500">Customer</span>
          <span className="font-semibold text-neutral-900">
            {order?.customer_name || "-"}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-neutral-500">Table / Type</span>
          <span className="font-semibold text-neutral-900">{tableName}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-neutral-500">Cashier / Staff</span>
          <span className="font-semibold text-neutral-900">{cashierName}</span>
        </div>
        <div className="flex justify-between items-center pt-0.5">
          <span className="text-neutral-500">Payment Status</span>
          <span className="inline-flex items-center px-2 py-0.5 rounded font-bold text-[10px] uppercase tracking-wide bg-emerald-100 text-emerald-800 border border-emerald-300">
            PAID (Settled)
          </span>
        </div>
      </div>

      <div className="py-3 border-b border-dashed border-neutral-300 space-y-2">
        <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-neutral-500 pb-1 border-b border-neutral-100">
          <span>Item & Details</span>
          <span className="text-right">Amount</span>
        </div>
        {orderMenu?.map((item, index) => {
          const itemTotal =
            item.nominal || (item.menus?.price || 0) * item.quantity;
          return (
            <div
              key={item.id || `receipt-item-${index}`}
              className="space-y-0.5 text-[11px]"
            >
              <div className="flex justify-between items-start gap-2">
                <span className="font-semibold text-neutral-900 flex-1 leading-snug">
                  {item.menus?.name || "Menu Item"}
                </span>
                <span className="font-semibold text-neutral-900 font-mono text-right whitespace-nowrap">
                  {convertIDR(itemTotal)}
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-neutral-500">
                <span className="font-mono">
                  {item.quantity} x {convertIDR(item.menus?.price || 0)}
                </span>
                {item.notes && (
                  <span className="italic text-neutral-400 max-w-[170px] truncate text-right">
                    Note: {item.notes}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="py-3 border-b border-dashed border-neutral-300 space-y-1.5 text-[11px]">
        <div className="flex justify-between items-center">
          <span className="text-neutral-600">Subtotal</span>
          <span className="font-medium text-neutral-900 font-mono">
            {convertIDR(totalPrice)}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-neutral-600">Tax (12%)</span>
          <span className="font-medium text-neutral-900 font-mono">
            {convertIDR(tax)}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-neutral-600">Service Charge (5%)</span>
          <span className="font-medium text-neutral-900 font-mono">
            {convertIDR(service)}
          </span>
        </div>
      </div>

      <div className="py-3 border-b-2 border-dashed border-neutral-900 my-1">
        <div className="flex justify-between items-center">
          <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
            Total Paid
          </span>
          <span className="text-base font-extrabold text-neutral-950 font-mono">
            {convertIDR(grandTotal)}
          </span>
        </div>
      </div>

      <div className="pt-4 text-center space-y-2">
        <div className="flex flex-col items-center justify-center py-1">
          <div className="flex items-center gap-[2px] h-9">
            {[4, 2, 5, 2, 1, 3, 2, 6, 2, 1, 4, 3, 2, 5, 1, 3, 4, 2, 6, 2, 3, 1, 4, 2, 5, 2].map(
              (width, i) => (
                <div
                  key={i}
                  className="bg-neutral-900 h-full"
                  style={{ width: `${width}px` }}
                />
              ),
            )}
          </div>
          <span className="text-[9px] font-mono tracking-widest text-neutral-500 mt-1 uppercase">
            *{orderId}*
          </span>
        </div>

        <div className="space-y-0.5 text-neutral-600">
          <p className="text-[11px] font-semibold text-neutral-800">
            Thank you for dining with DineFlow!
          </p>
          <p className="text-[10px] text-neutral-400">
            Please keep this receipt as proof of transaction.
          </p>
          <p className="text-[9px] text-neutral-400 pt-1 tracking-widest font-mono">
            *** DINEFLOW POS SYSTEM ***
          </p>
        </div>
      </div>
    </div>
  );
};

const Receipt = ({ order, orderMenu, orderId }: ReceiptProps) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { grandTotal, totalPrice, tax, service } = usePricing(orderMenu);

  const profile = useAuthStore((state) => state.profile);
  const cashierName = profile?.name || (profile?.role ? `Staff (${profile.role})` : "Staff");

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [isOpen]);

  const reactToPrintFn = useReactToPrint({
    contentRef,
    documentTitle: `Invoice-${orderId}`,
    pageStyle: `
      @page {
        size: auto;
        margin: 8mm;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact;
          print-color-adjust: exact;
          background: #ffffff;
        }
      }
    `,
  });

  const tableName =
    (order?.tables as unknown as { name: string })?.name ||
    (Array.isArray(order?.tables) &&
      (order.tables[0] as { name: string })?.name) ||
    "Takeaway";

  const formattedDate = order?.created_at
    ? new Date(order.created_at).toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : new Date().toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      });

  const invoiceData = {
    order,
    orderMenu,
    orderId,
    tableName,
    formattedDate,
    cashierName,
    totalPrice,
    tax,
    service,
    grandTotal,
  };

  return (
    <div className="flex items-center gap-2">
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            className="border-[#79A396] text-[#79A396] hover:bg-[#79A396]/10 font-medium flex items-center gap-2 rounded-xl transition-all cursor-pointer"
          >
            <FileText className="size-4" />
            <span>View Invoice</span>
          </Button>
        </DialogTrigger>
        <DialogContent
          onOpenAutoFocus={(e) => {
            e.preventDefault();
          }}
          className="sm:max-w-[440px] max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden rounded-2xl"
        >
          <DialogHeader className="p-4 sm:p-5 pb-3 border-b border-border/50 bg-neutral-50 dark:bg-neutral-900/40">
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <FileText className="size-4 text-[#79A396]" />
              <span>Invoice Preview</span>
              <span className="text-xs font-normal text-muted-foreground ml-auto pr-6 font-mono">
                #{orderId}
              </span>
            </DialogTitle>
          </DialogHeader>

          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto py-2 sm:py-4 px-3 sm:px-6 bg-white flex justify-center"
          >
            <InvoicePaper {...invoiceData} />
          </div>

          <div className="p-4 border-t border-border/50 bg-background flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="rounded-xl cursor-pointer"
            >
              Close
            </Button>
            <Button
              onClick={() => reactToPrintFn()}
              className="bg-[#79A396] hover:bg-[#688f83] text-white font-medium flex items-center gap-2 rounded-xl shadow-md shadow-[#79A396]/20 transition-all cursor-pointer"
            >
              <Printer className="size-4" />
              <span>Print Invoice</span>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Button
        onClick={() => reactToPrintFn()}
        className="bg-[#79A396] hover:bg-[#688f83] text-white font-medium flex items-center gap-2 rounded-xl shadow-md shadow-[#79A396]/20 transition-all cursor-pointer"
      >
        <Printer className="size-4" />
        <span>Print Receipt</span>
      </Button>

      <div className="fixed -left-[9999px] top-0 pointer-events-none opacity-0">
        <div ref={contentRef}>
          <InvoicePaper {...invoiceData} />
        </div>
      </div>
    </div>
  );
};

export default Receipt;
