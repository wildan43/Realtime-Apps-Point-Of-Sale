import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { convertIDR } from "@/lib/utils";
import { Menu } from "@/validations/menu-validation";
import { ShoppingCart } from "lucide-react";
import Image from "next/image";

export default function CardMenu({
  menu,
  onAddToCart,
}: {
  menu: Menu;
  onAddToCart: (menu: Menu, action: "increment" | "decrement") => void;
}) {
  return (
    <Card
      key={menu.id}
      className="w-full border border-border/60 shadow-sm rounded-2xl overflow-hidden p-0 gap-0 flex flex-col justify-between hover:shadow-md transition-shadow bg-card"
    >
      <CardContent className="p-0">
        <div className="w-full h-44 overflow-hidden bg-muted">
          <Image
            src={`${menu.image_url}`}
            alt={menu.name}
            width={400}
            height={400}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
        <div className="px-4 py-3 space-y-1">
          <h3 className="text-base font-semibold line-clamp-1">{menu.name}</h3>
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {menu.description}
          </p>
        </div>
      </CardContent>
      <CardFooter className="px-4 py-3 flex justify-between items-center border-t border-border/40 bg-muted/15">
        <div>
          {menu.discount > 0 && (
            <div className="text-xs line-through text-muted-foreground">
              {convertIDR(menu.price)}
            </div>
          )}
          <div className="text-base font-bold text-foreground">
            {menu.discount > 0
              ? convertIDR(menu.price - menu.price * (menu.discount / 100))
              : convertIDR(menu.price)}
          </div>
        </div>
        <Button
          size="icon"
          className="cursor-pointer bg-[#79A396] hover:bg-[#688f83] text-white shadow-md shadow-[#79A396]/20 transition-all rounded-xl size-9 shrink-0"
          onClick={() => onAddToCart(menu, "increment")}
        >
          <ShoppingCart className="size-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
