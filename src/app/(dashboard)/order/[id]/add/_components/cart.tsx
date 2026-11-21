import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import useDebounce from "@/hooks/use-debounce";
import { convertIDR } from "@/lib/utils";
import { Cart } from "@/types/order";
import { Menu } from "@/validations/menu-validation";
import { Check, Loader2, Minus, Plus, ShoppingBag, ShoppingCart, User, Utensils } from "lucide-react";
import Image from "next/image";
import { Dispatch, SetStateAction } from "react";

export default function CartSection({
  order,
  carts,
  setCarts,
  onAddToCart,
  isLoading,
  onOrder,
}: {
  order:
    | {
        customer_name: string;
        tables: { name: string }[];
        status: string;
      }
    | undefined
    | null;
  carts: Cart[];
  setCarts: Dispatch<SetStateAction<Cart[]>>;
  onAddToCart: (item: Menu, type: "decrement" | "increment") => void;
  isLoading: boolean;
  onOrder: () => void;
}) {
  const debounce = useDebounce();

  const handleAddNote = (id: string, notes: string) => {
    setCarts(
      carts.map((item) => (item.menu_id === id ? { ...item, notes } : item)),
    );
  };

  const totalItems = carts.reduce((acc, curr) => acc + curr.quantity, 0);
  const cartTotal = carts.reduce((acc, curr) => acc + curr.nominal, 0);

  return (
    <Card className="w-full shadow-md rounded-2xl border border-border/60 overflow-hidden bg-card gap-0 py-0">
      <CardHeader className="px-6 py-4 border-b border-border/50">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <ShoppingBag className="size-5 text-[#79A396]" />
            Order Cart
          </CardTitle>
          <span className="px-2.5 py-0.5 rounded-full bg-[#79A396]/15 text-[#79A396] text-xs font-semibold">
            {totalItems} items
          </span>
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

        <Separator />

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Utensils className="size-3.5 text-[#79A396]" />
              Cart Items
            </h4>
            {carts.length > 0 && (
              <span className="text-xs text-muted-foreground">
                {carts.length} distinct menu{carts.length > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {carts.length > 0 ? (
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {carts.map((item: Cart) => (
                <div
                  key={item.menu.id}
                  className="p-3 rounded-xl border border-border/60 bg-muted/20 space-y-2.5"
                >
                  <div className="flex justify-between items-center gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Image
                        src={item.menu.image_url as string}
                        alt={item.menu.name}
                        width={36}
                        height={36}
                        unoptimized
                        className="size-9 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate text-foreground">
                          {item.menu.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {convertIDR(item.nominal / item.quantity)}
                        </p>
                      </div>
                    </div>
                    <p className="text-sm font-bold text-foreground shrink-0">
                      {convertIDR(item.nominal)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <Input
                      placeholder="Add note (optional)..."
                      defaultValue={item.notes}
                      className="h-8 text-xs rounded-lg"
                      onChange={(e) =>
                        debounce(
                          () => handleAddNote(item.menu!.id, e.target.value),
                          500,
                        )
                      }
                    />
                    <div className="flex items-center gap-1.5 bg-muted/70 rounded-lg p-0.5 border border-border/60 shrink-0">
                      <Button
                        size="icon"
                        className="size-7 rounded-md font-semibold cursor-pointer"
                        variant="ghost"
                        onClick={() => onAddToCart(item.menu!, "decrement")}
                      >
                        <Minus className="size-3.5" />
                      </Button>
                      <span className="w-6 text-center text-xs font-bold text-foreground">
                        {item.quantity}
                      </span>
                      <Button
                        size="icon"
                        className="size-7 rounded-md font-semibold cursor-pointer bg-[#79A396] hover:bg-[#688f83] text-white"
                        onClick={() => onAddToCart(item.menu!, "increment")}
                      >
                        <Plus className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground border border-dashed rounded-xl space-y-2">
              <ShoppingCart className="size-8 text-muted-foreground/50" />
              <p className="text-sm font-medium">Your cart is empty</p>
              <p className="text-xs text-muted-foreground/80">
                Choose menu items from the left to add to order
              </p>
            </div>
          )}

          {carts.length > 0 && (
            <div className="flex justify-between items-center p-3.5 rounded-xl bg-[#79A396]/10 border border-[#79A396]/20 mt-2">
              <div>
                <p className="text-xs text-muted-foreground font-medium">Cart Total</p>
                <p className="text-xs text-muted-foreground/80">
                  {totalItems} items selected
                </p>
              </div>
              <p className="text-xl font-bold text-[#79A396]">
                {convertIDR(cartTotal)}
              </p>
            </div>
          )}

          <Button
            onClick={() => onOrder()}
            disabled={isLoading || carts.length === 0}
            className="w-full h-11 mt-2 rounded-xl font-semibold bg-[#79A396] hover:bg-[#688f83] text-white shadow-md shadow-[#79A396]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Submitting Order...</span>
              </>
            ) : (
              <>
                <Check className="size-4" />
                <span>Confirm Order</span>
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
