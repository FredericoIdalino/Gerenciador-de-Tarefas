import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gerenciador de Tarefas - Sistema Moderno de Gestão",
  description: "Gerencie suas tarefas de forma eficiente com nosso sistema moderno construído com T3 Stack. Organize, filtre e visualize suas tarefas em lista ou Kanban.",
  keywords: ["tarefas", "gestão", "produtividade", "kanban", "todo", "T3 Stack"],
  authors: [{ name: "Gerenciador de Tarefas" }],
  openGraph: {
    title: "Gerenciador de Tarefas - Sistema Moderno de Gestão",
    description: "Gerencie suas tarefas de forma eficiente com nosso sistema moderno construído com T3 Stack.",
    type: "website",
    locale: "pt_BR",
    siteName: "Gerenciador de Tarefas",
  },
  twitter: {
    card: "summary_large_image",
    title: "Gerenciador de Tarefas - Sistema Moderno de Gestão",
    description: "Gerencie suas tarefas de forma eficiente com nosso sistema moderno construído com T3 Stack.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Gerenciador de Tarefas</h1>
          <div className="flex gap-2">
            <Link href="/auth/login">
              <Button variant="ghost">Entrar</Button>
            </Link>
            <Link href="/auth/register">
              <Button>Cadastrar</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h2 className="text-4xl font-bold">Gerencie suas tarefas de forma eficiente</h2>
            <p className="text-xl text-muted-foreground">
              Sistema moderno de gestão de tarefas construído com T3 Stack
            </p>
          </div>

          <div className="flex gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg">Começar agora</Button>
            </Link>
            <Link href="/dashboard/tasks">
              <Button size="lg" variant="outline">
                Ver tasks
              </Button>
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mt-16">
            <Card>
              <CardHeader>
                <CardTitle>Organize</CardTitle>
                <CardDescription>
                  Organize suas tarefas por prioridade e status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Crie, edite e gerencie suas tarefas de forma simples e intuitiva.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Filtre</CardTitle>
                <CardDescription>
                  Filtre e ordene suas tarefas como preferir
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Filtre por status, prioridade ou data de vencimento.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Visualize</CardTitle>
                <CardDescription>
                  Visualize suas tarefas em lista ou Kanban
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Escolha a visualização que funciona melhor para você.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 py-8 text-center text-sm text-muted-foreground">
          <p>Gerenciador de Tarefas - T3 Stack</p>
        </div>
      </footer>
    </div>
  );
}

