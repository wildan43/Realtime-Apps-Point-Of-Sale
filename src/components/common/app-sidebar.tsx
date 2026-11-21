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
    <Sidebar collapsible="icon">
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
                  className="h-9 w-auto max-w-[180px] object-contain group-data-[collapsible=icon]:hidden"
                />
                <Image
                  src="/image/icon-mark-dineflow.png"
                  alt="DineFlow"
                  width={36}
                  height={36}
                  priority
                  className="size-7 object-contain hidden group-data-[collapsible=icon]:block shrink-0"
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
                                ? "!bg-[#79A396] !text-white hover:!bg-[#79A396] hover:!text-white shadow-sm"
                                : "text-foreground/80 hover:!bg-[#79A396]/10 hover:!text-[#79A396]"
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
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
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
                  <EllipsisVertical className="ml-auto size-4" />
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
