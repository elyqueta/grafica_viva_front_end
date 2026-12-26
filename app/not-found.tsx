import Link from 'next/link';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-amber-50 px-6 py-16">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-600/10 text-rose-600">
          <FileQuestion className="h-7 w-7" aria-hidden="true" />
        </div>
        <p className="mt-6 text-xs font-semibold tracking-widest text-black/40">[404]</p>
        <h1 className="mt-3 text-3xl font-extrabold leading-tight text-black sm:text-4xl">
          Página não encontrada
        </h1>
        <p className="mt-4 text-base leading-relaxed text-black/60">
          A página que procura não existe ou foi movida.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          Ir para a página inicial
        </Link>
      </div>
    </main>
  );
}
