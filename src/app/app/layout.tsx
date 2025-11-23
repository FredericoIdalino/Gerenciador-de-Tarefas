import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/app">
            <h1 className="text-2xl font-bold">Gerenciador de Tarefas</h1>
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/app/tasks">
              <Button variant="ghost">Tasks</Button>
            </Link>
            <Link href="/app">
              <Button variant="ghost">Dashboard</Button>
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 container mx-auto px-4 py-8">{children}</main>
    </div>
  );
}

