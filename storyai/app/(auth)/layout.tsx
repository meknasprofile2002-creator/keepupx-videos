import { Poster } from "@/components/poster";
import { Logo } from "@/components/ui/kit";
import { SHOWCASE } from "@/lib/showcase";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <main className="flex flex-col px-5 py-6 md:px-12"><Logo /><div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">{children}</div></main>
      <div aria-hidden className="relative hidden overflow-hidden border-l border-line lg:block">
        <div className="absolute inset-0 grid grid-cols-3 content-center gap-4 p-8">{SHOWCASE.slice(0, 6).map((s) => <Poster key={s.title} title={s.title} genre={s.genre} />)}</div>
      </div>
    </div>
  );
}
