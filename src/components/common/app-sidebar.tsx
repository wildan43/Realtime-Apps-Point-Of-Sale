"use client";

import Image from "next/image";
import Link from "next/link";
import { EllipsisVertical, LogOut } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "../ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  SIDEBAR_MENU_LIST,
  SidebarMenuKey,
} from "@/constants/sidebar-constant";
import { cn } from "@/lib/utils";
import { usePathname } from "next/navigation";
import { signOut } from "@/actions/auth-action";
import { useAuthStore } from "@/stores/auth-store";
import { useInitializeAuth } from "@/hooks/use-initialize-auth";

export default function AppSidebar() {
  const { isMobile } = useSidebar();
  const pathname = usePathname();
  const profile = useAuthStore((state) => state.profile);
  useInitializeAuth();

  return (
    <Sidebar
      collapsible="icon"
      className="!border-r-0 [&>[data-sidebar=sidebar]]:!bg-[#79A396] [&>[data-sidebar=sidebar]]:!text-white [&>[data-sidebar=sidebar]]:!border-r [&>[data-sidebar=sidebar]]:!border-[#689185]/40 [&>[data-sidebar=sidebar]]:!rounded-tr-[40px] [&>[data-sidebar=sidebar]]:!rounded-br-none [&>[data-sidebar=sidebar]]:shadow-md [&>[data-sidebar=sidebar]]:overflow-hidden [&[data-mobile=true]]:!bg-[#79A396] [&[data-mobile=true]]:!text-white [&[data-mobile=true]]:!rounded-tr-[40px] [&[data-mobile=true]]:!rounded-br-none [&[data-mobile=true]]:!border-r [&[data-mobile=true]]:!border-[#689185]/40 [&[data-mobile=true]]:overflow-hidden"
    >
      <SidebarHeader className="p-3 group-data-[collapsible=icon]:p-2">
        <SidebarMenu>
          <SidebarMenuItem className="flex justify-center">
            <SidebarMenuButton
              size="lg"
              asChild
              className="h-auto py-2 px-1 hover:bg-transparent cursor-pointer group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center"
            >
              <Link
                href="/"
                className="flex items-center w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:items-center"
              >
                <Image
                  src="/image/logo-dineflow.png"
                  alt="DineFlow Logo"
                  width={220}
                  height={60}
                  priority
                  className="h-9 w-auto max-w-[180px] object-contain brightness-0 invert group-data-[collapsible=icon]:hidden"
                />
                <Image
                  src="/image/icon-mark-dineflow.png"
                  alt="DineFlow"
                  width={36}
                  height={36}
                  priority
                  className="size-7 object-contain brightness-0 invert hidden group-data-[collapsible=icon]:block shrink-0"
                />
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent className="flex flex-col gap-2">
            <SidebarMenu>
              {profile?.role &&
                SIDEBAR_MENU_LIST[profile.role as SidebarMenuKey]?.map(
                  (item) => {
                    const isActive = pathname === item.url;
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton asChild tooltip={item.title} isActive={isActive}>
                          <Link
                            href={item.url}
                            className={cn(
                              "px-4 py-3 h-auto rounded-xl font-medium transition-all",
                              isActive
                                ? "!bg-white !text-[#79A396] hover:!bg-white hover:!text-[#79A396] shadow-md font-semibold"
                                : "text-white/85 hover:!bg-white/20 hover:!text-white"
                            )}
                          >
                            {item.icon && <item.icon className="size-4.5 text-current shrink-0" />}
                            <span>{item.title}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  }
                )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="text-white hover:!bg-white/15 hover:!text-white data-[state=open]:!bg-white/15 data-[state=open]:!text-white"
                >
                  <Avatar className="h-8 w-8 rounded-lg border border-white/30">
                    {profile?.avatar_url && (
                      <AvatarImage
                        src={profile.avatar_url}
                        alt={profile?.name || "User"}
                      />
                    )}
                    <AvatarFallback className="rounded-lg bg-white/25 text-white font-medium">
                      {profile?.name?.charAt(0) || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="leading-tight">
                    <h4 className="truncate font-medium text-white">
                      {profile?.name || "Loading..."}
                    </h4>
                    <p className="text-white/80 truncate text-xs capitalize">
                      {profile?.role || "user"}
                    </p>
                  </div>
                  <EllipsisVertical className="ml-auto size-4 text-white/80" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="min-w-56 rounded-lg"
                side={isMobile ? "bottom" : "right"}
                align="end"
                sideOffset={4}
              >
                <DropdownMenuLabel className="p-0 font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5">
                    <Avatar className="h-8 w-8 rounded-lg">
                      {profile?.avatar_url && (
                        <AvatarImage
                          src={profile.avatar_url}
                          alt={profile?.name || "User"}
                        />
                      )}
                      <AvatarFallback className="rounded-lg">
                        {profile?.name?.charAt(0) || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="leading-tight">
                      <h4 className="truncate font-medium">
                        {profile?.name || "Loading..."}
                      </h4>
                      <p className="text-muted-foreground truncate text-xs capitalize">
                        {profile?.role || "user"}
                      </p>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => signOut()}>
                    <LogOut />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
