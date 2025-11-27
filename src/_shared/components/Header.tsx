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
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/dashboard">
          <h1 className="text-2xl font-bold">Gerenciador de Tarefas</h1>
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/dashboard/tasks">
            <Button variant="ghost">Tasks</Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost">Dashboard</Button>
          </Link>
          <ThemeToggle />
          <UserMenu />
        </nav>
      </div>
    </header>
  );
}


