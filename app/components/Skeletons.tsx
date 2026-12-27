'use client';

function Bloco({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-sm bg-black/[0.07] ${className}`} />;
}

export function SkeletonBlogCard() {
  return (
    <div className="group block">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-sm">
        <Bloco className="absolute inset-0 rounded-none" />
        <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
          <Bloco className="h-3 w-20 bg-white/20" />
          <Bloco className="mt-2 h-4 w-4/5 bg-white/20" />
          <Bloco className="mt-2 h-4 w-2/3 bg-white/20" />
        </div>
      </div>
      <Bloco className="mt-3 h-3 w-24" />
      <Bloco className="mt-2 h-4 w-40" />
    </div>
  );
}

export function SkeletonBlogDestaque() {
  return (
    <div className="relative overflow-hidden rounded-sm">
      <div className="relative aspect-[16/9] w-full sm:aspect-[21/9]">
        <Bloco className="absolute inset-0 rounded-none" />
        <div className="absolute inset-x-0 bottom-0 px-6 pb-8 lg:px-10 lg:pb-12">
          <div className="mx-auto max-w-4xl">
            <Bloco className="h-3 w-24 bg-white/20" />
            <Bloco className="mt-4 h-8 w-3/4 bg-white/20" />
            <Bloco className="mt-3 h-4 w-2/3 bg-white/20" />
            <Bloco className="mt-3 h-3 w-20 bg-white/20" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function SkeletonPortfolioCard() {
  return (
    <div className="relative block h-80 w-full overflow-hidden rounded-sm">
      <Bloco className="absolute inset-0 rounded-none" />
      <div className="absolute inset-x-0 bottom-0 px-4 pb-4">
        <Bloco className="h-3 w-20 bg-white/20" />
        <Bloco className="mt-2 h-4 w-3/4 bg-white/20" />
      </div>
    </div>
  );
}

export function SkeletonListaBlog({ qtd = 6 }: { qtd?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: qtd }).map((_, i) => <SkeletonBlogCard key={i} />)}
    </div>
  );
}

export function SkeletonListaPortfolio({ qtd = 6 }: { qtd?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: qtd }).map((_, i) => <SkeletonPortfolioCard key={i} />)}
    </div>
  );
}


export function SkeletonParceiroCard() {
  return (
    <div className="overflow-hidden rounded-sm border border-black/10 bg-white">
      <Bloco className="aspect-[4/3] w-full rounded-none" />
      <div className="p-4">
        <Bloco className="h-4 w-2/3" />
        <Bloco className="mt-2 h-3 w-1/2" />
        <Bloco className="mt-3 h-3 w-full" />
      </div>
    </div>
  );
}

export function SkeletonListaParceiros({ qtd = 6 }: { qtd?: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: qtd }).map((_, i) => <SkeletonParceiroCard key={i} />)}
    </div>
  );
}


export function SkeletonServicoCard({ grande = false }: { grande?: boolean }) {
  return (
    <div>
      <div className={`relative w-full overflow-hidden ${grande ? 'h-[55vh] lg:h-[58vh]' : 'h-[62vh] lg:h-[74vh]'}`}>
        <Bloco className="absolute inset-0 rounded-none" />
      </div>
      <div className="px-6 py-4">
        <Bloco className="h-5 w-2/3" />
        <Bloco className="mt-2 h-4 w-full" />
        <Bloco className="mt-2 h-3 w-4/5" />
      </div>
    </div>
  );
}

export function SkeletonListaServicos() {
  return (
    <div className="mt-10 grid grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-7"><SkeletonServicoCard /></div>
      <div className="lg:col-span-5"><SkeletonServicoCard /></div>
      <div className="lg:col-span-12"><SkeletonServicoCard grande /></div>
    </div>
  );
}
