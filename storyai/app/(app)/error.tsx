"use client";
import { Button } from "@/components/ui/kit";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="panel p-8">
      <h1 className="text-2xl">Cette page n’a pas pu se charger</h1>
      <p className="mt-2 text-soft">Tes séries sont en sécurité. Réessaie dans un instant.</p>
      <Button className="mt-6" onClick={reset}>Réessayer</Button>
    </div>
  );
}
