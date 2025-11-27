"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { UserMenu } from "./UserMenu";
import { ThemeToggle } from "./ThemeToggle";
import { useSession } from "next-auth/react";

export function Header() {
  const { data: session } = useSession();

  if (!session) {
    return null;
  }

  return (
    <header className="border-b">
      <div className="container mx-auto px-4 py-3 sm:py-4">
        <div className="flex items-center justify-between gap-2">
          <Link href="/dashboard">
            <h1 className="text-lg sm:text-xl md:text-2xl font-bold truncate">
              Gerenciador de Tarefas
            </h1>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2 md:gap-4">
            <Link href="/dashboard/tasks">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                Tasks
              </Button>
              <Button variant="ghost" size="icon" className="sm:hidden" aria-label="Tasks">
                📋
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex">
                Dashboard
              </Button>
              <Button variant="ghost" size="icon" className="sm:hidden" aria-label="Dashboard">
                📊
              </Button>
            </Link>
            <ThemeToggle />
            <UserMenu />
          </nav>
        </div>
      </div>
    </header>
  );
}


