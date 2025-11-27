import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { getApi } from "@/lib/trpc/server";

export const dynamic = 'force-dynamic';

interface TaskDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function TaskDetailPage({ params }: TaskDetailPageProps) {
  const { id } = await params;

  try {
    const api = await getApi();
    const task = await api.task.getById({ id });

    if (!task) {
      notFound();
    }

    const priorityColors = {
      low: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      high: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
    };

    const statusLabels = {
      todo: "A fazer",
      in_progress: "Em progresso",
      done: "Concluído",
    };

    const priorityColor = task.priority
      ? priorityColors[task.priority]
      : "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";

    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Link href="/dashboard/tasks">
          <Button variant="ghost">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Voltar
          </Button>
        </Link>

        <Card>
          <CardHeader>
            <div className="flex items-start justify-between">
              <CardTitle className="text-3xl">{task.title}</CardTitle>
              <div className="flex gap-2">
                <Badge variant="outline" className={priorityColor}>
                  {task.priority === "high"
                    ? "Alta"
                    : task.priority === "medium"
                    ? "Média"
                    : "Baixa"}
                </Badge>
                <Badge variant="outline">
                  {statusLabels[task.status]}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {task.description && (
              <div>
                <h3 className="font-semibold mb-2">Descrição</h3>
                <p className="text-muted-foreground">{task.description}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-4 text-sm">
              {task.dueDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span className="text-muted-foreground">
                    Vencimento:{" "}
                    {format(new Date(task.dueDate), "dd/MM/yyyy")}
                  </span>
                </div>
              )}
              <div className="text-muted-foreground">
                Criado em:{" "}
                {task.createdAt
                  ? format(new Date(task.createdAt), "dd/MM/yyyy 'às' HH:mm")
                  : "N/A"}
              </div>
              <div className="text-muted-foreground">
                Atualizado em:{" "}
                {task.updatedAt
                  ? format(new Date(task.updatedAt), "dd/MM/yyyy 'às' HH:mm")
                  : "N/A"}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  } catch (error) {
    notFound();
  }
}

