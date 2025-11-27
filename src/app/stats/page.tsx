import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { db } from "../../../database";
import { tasks, users } from "../../../database/schema";
import { sql } from "drizzle-orm";
import { CheckCircle2, Users, Target, TrendingUp } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = 'force-dynamic';
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Estatísticas - Gerenciador de Tarefas",
  description: "Estatísticas agregadas do sistema de gestão de tarefas",
  robots: {
    index: true,
    follow: true,
  },
};

export default async function StatsPage() {
  let stats = {
    totalUsers: 0,
    totalTasks: 0,
    completedTasks: 0,
    inProgressTasks: 0,
  };

  try {
    const [totalUsers] = await db
      .select({ count: sql<number>`count(*)` })
      .from(users);

    const [totalTasks] = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks);

    const [completedTasks] = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(sql`${tasks.status} = 'done'`);

    const [inProgressTasks] = await db
      .select({ count: sql<number>`count(*)` })
      .from(tasks)
      .where(sql`${tasks.status} = 'in_progress'`);

    stats = {
      totalUsers: Number(totalUsers?.count || 0),
      totalTasks: Number(totalTasks?.count || 0),
      completedTasks: Number(completedTasks?.count || 0),
      inProgressTasks: Number(inProgressTasks?.count || 0),
    };
  } catch (error) {
    console.warn('Erro ao buscar estatísticas:', error);
  }

  const completionRate =
    stats.totalTasks > 0
      ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
      : 0;

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold">Estatísticas do Sistema</h1>
          <p className="text-muted-foreground">
            Dados agregados atualizados a cada minuto
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuários</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Usuários cadastrados
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Tarefas</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTasks}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Tarefas criadas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Concluídas</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {stats.completedTasks}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Tarefas finalizadas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Em Progresso</CardTitle>
              <TrendingUp className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {stats.inProgressTasks}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Tarefas em andamento
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Taxa de Conclusão</CardTitle>
            <CardDescription>
              Percentual de tarefas concluídas em relação ao total
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">{completionRate}%</span>
                <span className="text-sm text-muted-foreground">
                  {stats.completedTasks} de {stats.totalTasks} tarefas
                </span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-600 transition-all"
                  style={{ width: `${completionRate}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground">
          <p>Esta página é atualizada automaticamente a cada 60 segundos (ISR)</p>
        </div>
      </div>
    </div>
  );
}

