import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { usePricing } from "@/hooks/use-pricing";
import { cn, convertIDR } from "@/lib/utils";
import { Menu } from "@/validations/menu-validation";
import { startTransition, useActionState, useEffect, useMemo } from "react";
import { generatePayment } from "../../actions";
import { INITIAL_STATE_GENERATE_PAYMENT } from "@/constants/order-constant";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CreditCard, Loader2, ReceiptText, User, Utensils } from "lucide-react";
import { useAuthStore } from "@/stores/auth-store";

export default function Summary({
  order,
  orderMenu,
  id,
}: {
  order: {
    customer_name: string;
    tables: { name: string }[];
    status: string;
    payment_token: string;
  };
  orderMenu:
    | {
        id?: string;
        menus: Menu;
        quantity: number;
        status: string;
        nominal: number;
        notes?: string;
      }[]
    | null
    | undefined;
  id: string;
}) {
  const { grandTotal, totalPrice, tax, service } = usePricing(orderMenu);
  const profile = useAuthStore((state) => state.profile);

  const isAllServed = useMemo(() => {
    return orderMenu?.every((item) => item.status === "served");
  }, [orderMenu]);

  const [
    generatePaymentState,
    generatePaymentAction,
    isPendingGeneratePayment,
  ] = useActionState(generatePayment, INITIAL_STATE_GENERATE_PAYMENT);

  const handleGeneratePayment = () => {
    if (order?.payment_token) {
      window.snap.pay(order.payment_token);
    } else {
      const formData = new FormData();
      formData.append("id", id || "");
      formData.append("gross_amount", grandTotal.toString());
      formData.append("customer_name", order?.customer_name || "");
      startTransition(() => {
        generatePaymentAction(formData);
      });
    }
  };

  useEffect(() => {
    if (generatePaymentState?.status === "error") {
      toast.error("Generate Payment Failed", {
        description: generatePaymentState.errors?._form?.[0],
      });
    }

    if (generatePaymentState?.status === "success") {
      window.snap.pay(generatePaymentState.data.payment_token);
    }
  }, [generatePaymentState]);

  return (
    <Card className="w-full shadow-md rounded-2xl border border-border/60 overflow-hidden bg-card gap-0 py-0">
      <CardHeader className="px-6 py-4 border-b border-border/50">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <ReceiptText className="size-5 text-[#79A396]" />
            Order Summary
          </CardTitle>
          {order?.status && (
            <div
              className={cn(
                "px-2.5 py-0.5 rounded-full text-white text-xs font-semibold capitalize w-fit",
                {
                  "bg-lime-600": order.status === "settled",
                  "bg-sky-600": order.status === "process",
                  "bg-amber-600": order.status === "reserved",
                  "bg-red-600": order.status === "canceled",
                },
              )}
            >
              {order.status}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        {order && (
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <User className="size-3.5 text-[#79A396]" />
              Customer Information
            </h4>
            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-muted/40 border border-border/40">
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground block">Customer Name</span>
                <span className="text-sm font-semibold text-foreground truncate block">
                  {order.customer_name || "-"}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-xs text-muted-foreground block">Table / Type</span>
                <span className="text-sm font-semibold text-foreground truncate block">
                  {(order.tables as unknown as { name: string })?.name || "Takeaway"}
                </span>
              </div>
            </div>
          </div>
        )}

        {orderMenu && orderMenu.length > 0 && (
          <>
            <Separator />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                  <Utensils className="size-3.5 text-[#79A396]" />
                  Ordered Items
                </h4>
                <span className="text-xs text-muted-foreground font-medium">
                  {orderMenu.reduce((acc, curr) => acc + curr.quantity, 0)} items
                </span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1 divide-y divide-border/40">
                {orderMenu.map((item, index) => (
                  <div
                    key={item.id ? `order-item-${item.id}` : `order-item-${index}`}
                    className="flex justify-between items-start pt-2 first:pt-0 text-sm"
                  >
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">
                        {item.menus?.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {item.quantity} x {convertIDR(item.menus?.price || 0)}
                        {item.notes ? ` • ${item.notes}` : ""}
                      </span>
                    </div>
                    <span className="font-medium text-foreground shrink-0">
                      {convertIDR(
                        item.nominal || (item.menus?.price || 0) * item.quantity,
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        <Separator />

        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Payment Breakdown
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center text-muted-foreground">
              <span>Subtotal</span>
              <span className="font-medium text-foreground">{convertIDR(totalPrice)}</span>
            </div>
            <div className="flex justify-between items-center text-muted-foreground">
              <span>Tax (12%)</span>
              <span className="font-medium text-foreground">{convertIDR(tax)}</span>
            </div>
            <div className="flex justify-between items-center text-muted-foreground">
              <span>Service (5%)</span>
              <span className="font-medium text-foreground">{convertIDR(service)}</span>
            </div>
          </div>

          <div className="flex justify-between items-center p-3.5 rounded-xl bg-[#79A396]/10 border border-[#79A396]/20">
            <div>
              <p className="text-xs text-muted-foreground font-medium">Total Amount</p>
              <p className="text-xs text-muted-foreground/80">Includes tax & service</p>
            </div>
            <p className="text-xl font-bold text-[#79A396]">
              {convertIDR(grandTotal)}
            </p>
          </div>

          {order?.status === "process" && profile.role !== "kitchen" && (
            <div className="space-y-2 pt-2">
              <Button
                type="submit"
                onClick={handleGeneratePayment}
                disabled={
                  !isAllServed ||
                  isPendingGeneratePayment ||
                  orderMenu?.length === 0
                }
                className="w-full h-11 rounded-xl font-semibold bg-[#79A396] hover:bg-[#688f83] text-white shadow-md shadow-[#79A396]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isPendingGeneratePayment ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="size-4" />
                    <span>Pay {convertIDR(grandTotal)}</span>
                  </>
                )}
              </Button>
              {!isAllServed && orderMenu && orderMenu.length > 0 && (
                <p className="text-xs text-amber-600 dark:text-amber-400 text-center font-medium">
                  Please ensure all items are &lsquo;served&rsquo; before proceeding to payment.
                </p>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
