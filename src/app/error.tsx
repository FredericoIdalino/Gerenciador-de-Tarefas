"use client";

import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-bold">Algo deu errado!</h2>
        <p className="text-muted-foreground">
          {error.message || "Ocorreu um erro inesperado"}
        </p>
        <Button onClick={() => reset()}>Tentar novamente</Button>
      </div>
    </div>
  );
}

