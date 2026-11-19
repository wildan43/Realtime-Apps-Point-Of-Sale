"use client";

import Image from "next/image";
import { startTransition, useActionState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, LogIn } from "lucide-react";
import { toast } from "sonner";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import FormInput from "@/components/common/form-input";
import { Button } from "@/components/ui/button";
import { DarkModeToggle } from "@/components/common/darkmode-toggle";
import {
  INITIAL_LOGIN_FORM,
  INITIAL_STATE_LOGIN_FORM,
} from "@/constants/auth-constant";
import { LoginForm, loginSchemaForm } from "@/validations/auth-validation";
import { login } from "../action";

function SparkleStar({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z" />
    </svg>
  );
}

export default function Login() {
  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchemaForm),
    defaultValues: INITIAL_LOGIN_FORM,
  });

  const [loginState, loginAction, isPendingLogin] = useActionState(
    login,
    INITIAL_STATE_LOGIN_FORM
  );

  const onSubmit = form.handleSubmit(async (data) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      formData.append(key, value);
    });

    startTransition(() => {
      loginAction(formData);
    });
  });

  useEffect(() => {
    if (loginState?.status === "error") {
      toast.error("Login Gagal", {
        description:
          loginState.errors?._form?.[0] || "Email atau kata sandi tidak sesuai",
      });
      startTransition(() => {
        loginAction(null);
      });
    }
  }, [loginState, loginAction]);

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 selection:bg-[#79A396] selection:text-white">
      {/* Sisi Kiri: Background Hijau/Teal #79A396 dengan Ilustrasi POS & Sparkles */}
      <div className="hidden lg:flex flex-col justify-center items-center bg-gradient-to-br from-[#79A396] via-[#6f988c] to-[#598074] p-10 xl:p-14 text-white relative overflow-hidden select-none">
        {/* Sparkle Stars dekoratif */}
        <SparkleStar className="absolute top-1/4 left-14 size-12 text-white/90 drop-shadow-md animate-pulse" />
        <SparkleStar className="absolute top-[35%] left-24 size-6 text-white/70" />
        <SparkleStar className="absolute bottom-16 right-20 size-10 text-white/80 animate-pulse" />
        <SparkleStar className="absolute top-16 right-24 size-7 text-white/60" />

        {/* Center: Showcase Ilustrasi POS */}
        <div className="relative z-10 flex flex-col items-center justify-center w-full max-w-lg">
          {/* Ambient Glow di bawah monitor */}
          <div className="absolute -bottom-6 w-3/4 h-20 bg-white/30 blur-2xl rounded-full pointer-events-none" />

          <Image
            src="/image/icons-dineflow.png"
            alt="DineFlow POS Illustration"
            width={850}
            height={600}
            priority
            className="relative z-10 w-auto h-auto max-h-[58vh] object-contain drop-shadow-[0_25px_50px_rgba(0,0,0,0.25)] hover:scale-105 transition-transform duration-500"
          />
        </div>
      </div>

      {/* Sisi Kanan: Form Login */}
      <div className="flex flex-col justify-between min-h-screen p-6 sm:p-10 lg:p-12 xl:p-16 bg-background">
        {/* Top Bar: Tombol Toggle Tema */}
        <div className="flex justify-end w-full">
          <DarkModeToggle />
        </div>

        {/* Form Container dengan Logo DineFlow di atas kartu form */}
        <div className="w-full max-w-sm mx-auto my-auto space-y-6">
          {/* Logo DineFlow di atas form login */}
          <div className="flex justify-center">
            <Image
              src="/image/logo-dineflow.png"
              alt="DineFlow Logo"
              width={240}
              height={90}
              priority
              className="h-12 w-auto object-contain drop-shadow-xs"
            />
          </div>

          <Card className="rounded-2xl border-border/60 shadow-xl shadow-black/5 dark:shadow-none bg-card/90 backdrop-blur-sm">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl font-bold tracking-tight text-foreground">
                Selamat Datang
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
                Masuk untuk mengakses semua fitur
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={onSubmit} className="space-y-4">
                  <FormInput
                    form={form}
                    name="email"
                    label="Email"
                    placeholder="Masukkan email di sini"
                    type="email"
                  />
                  <FormInput
                    form={form}
                    name="password"
                    label="Kata Sandi"
                    placeholder="••••••••"
                    type="password"
                  />
                  <Button
                    type="submit"
                    disabled={isPendingLogin}
                    className="w-full h-11 mt-2 rounded-xl bg-[#79A396] hover:bg-[#688f83] text-white font-semibold text-sm shadow-md shadow-[#79A396]/20 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                  >
                    {isPendingLogin ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        <span>Memproses...</span>
                      </>
                    ) : (
                      <>
                        <span>Masuk</span>
                        <LogIn className="size-4" />
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground pt-6">
          <p>DineFlow Realtime Point of Sales © {new Date().getFullYear()}</p>
        </div>
      </div>
    </div>
  );
}
