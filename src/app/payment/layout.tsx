import { DarkModeToggle } from "@/components/common/darkmode-toggle";
import { ReactNode } from "react";

type PaymentLayoutProps = {
  children: ReactNode;
};

export default function PaymentLayout({ children }: PaymentLayoutProps) {
  return (
    <div className="relative bg-muted/40 dark:bg-background flex min-h-svh flex-col items-center justify-center p-4 sm:p-6 md:p-10">
      <div className="absolute top-4 right-4">
        <DarkModeToggle />
      </div>
      <div className="flex w-full max-w-md flex-col items-center">
        {children}
      </div>
    </div>
  );
}
