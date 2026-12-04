import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/app/logo";

export default function NotFound() {
  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-6">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-aurora opacity-80" />
      <div className="w-full max-w-md text-center">
        <div className="flex justify-center">
          <Logo href="/" />
        </div>
        <p className="mt-8 font-display text-[5rem] font-bold leading-none tracking-tighter text-gradient">
          404
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
          This page wandered off
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
          The link may be old, or the page may have been moved. Your tasks are safe —
          let&apos;s get you back to them.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Button asChild>
            <Link href="/today">
              <Compass className="size-4" />
              Go to Today
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">Back home</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
