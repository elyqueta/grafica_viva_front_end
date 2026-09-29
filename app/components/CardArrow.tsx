import { ArrowUpRight } from 'lucide-react';

export default function CardArrow() {
  return (
    <span
      className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-black opacity-0 -translate-x-1 translate-y-1 scale-90 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:scale-100 pointer-events-none"
      aria-hidden="true"
    >
      <ArrowUpRight className="h-5 w-5" />
    </span>
  );
}
