"use client";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";

export default function Home() {
  const profile = useAuthStore((state) => state.profile);
  return (
    <div className="bg-muted flex justify-center items-center h-screen flex-col space-y-4">
      <h1 className="text-4xl font-semibold">
        Welcome to DineFlow {profile.name}
      </h1>
      <Link href={profile.role === "admin" ? "/admin" : "/order"}>
        <Button className="bg-teal-500 text-white hover:bg-teal-60">
          Access Dashboard
        </Button>
      </Link>
    </div>
  );
}
