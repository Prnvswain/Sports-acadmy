"use client";

import { LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth-store";

export function UserMenu() {
  const { user } = useAuthStore();

  return (
    <div className="flex items-center gap-2">
      <div className="hidden text-right text-sm md:block">
        <p className="font-medium">
          {user ? `${user.firstName} ${user.lastName}` : "Guest"}
        </p>
        <p className="text-xs text-muted-foreground">
          {user?.role ?? "Not signed in"}
        </p>
      </div>
      <Button variant="ghost" size="icon">
        <User className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon">
        <LogOut className="h-4 w-4" />
      </Button>
    </div>
  );
}
