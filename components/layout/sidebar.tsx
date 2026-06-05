"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Trophy,
  Users,
  GraduationCap,
  Calendar,
  BarChart3,
  FileText,
  Bell,
  Settings,
  Wallet,
  Building2,
  CreditCard,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/stores/ui-store";
import type { UserRole } from "@/types/enums";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const adminNav: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Sports", href: "/admin/sports", icon: Trophy },
  { label: "Batches", href: "/admin/batches", icon: Calendar },
  { label: "Coaches", href: "/admin/coaches", icon: Users },
  { label: "Students", href: "/admin/students", icon: GraduationCap },
  { label: "Accounts", href: "/admin/accounts", icon: Wallet },
  { label: "Attendance", href: "/admin/attendance", icon: Calendar },
  { label: "Performance", href: "/admin/performance", icon: BarChart3 },
  { label: "Reports", href: "/admin/reports", icon: FileText },
  { label: "Notifications", href: "/admin/notifications", icon: Bell },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

const coachNav: NavItem[] = [
  { label: "Dashboard", href: "/coach/dashboard", icon: LayoutDashboard },
  { label: "Attendance", href: "/coach/attendance", icon: Calendar },
  { label: "Students", href: "/coach/students", icon: GraduationCap },
  { label: "Performance", href: "/coach/performance", icon: BarChart3 },
];

const superNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Academies", href: "/academies", icon: Building2 },
  { label: "Subscriptions", href: "/subscriptions", icon: CreditCard },
];

function getNavItems(role: UserRole): NavItem[] {
  switch (role) {
    case "SUPER_ADMIN":
      return superNav;
    case "COACH":
      return coachNav;
    default:
      return adminNav;
  }
}

interface SidebarProps {
  role: UserRole;
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUiStore();
  const navItems = getNavItems(role);

  return (
    <aside
      className={cn(
        "hidden border-r bg-sidebar text-sidebar-foreground transition-all duration-300 md:flex md:flex-col",
        sidebarCollapsed ? "w-16" : "w-64",
      )}
    >
      <div className="flex h-14 items-center justify-between border-b px-4">
        {!sidebarCollapsed && (
          <Link href="/" className="text-lg font-bold text-primary">
            SAMS
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="shrink-0"
        >
          {sidebarCollapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isActive &&
                  "bg-sidebar-accent text-sidebar-accent-foreground",
                sidebarCollapsed && "justify-center px-2",
              )}
              title={sidebarCollapsed ? item.label : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!sidebarCollapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
