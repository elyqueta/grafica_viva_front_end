import type { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "../../components/NavBar";
import Footer from "../../components/Footer";
import PageShell from "../../components/homeComponents/PageShell";
import { ConsultarOrcamento } from "./ConsultarOrcamento";

export const metadata: Metadata = {
  title: "Consultar pedido",
  description: "Consulte o estado do seu pedido de orçamento na Gráfica Viva.",
};

export default function ConsultarOrcamentoPage() {
  return (
    <PageShell footer={<Footer />}>
      <Navbar />
      <section className="bg-amber-50">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
          <p className="text-xs font-semibold tracking-widest text-black/40">[consultar]</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-black sm:text-5xl lg:text-6xl">
            Acompanhe o seu pedido
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-black/65">
            Introduza a referência do pedido e o email usado no orçamento para ver o estado actual.
          </p>
        </div>
      </section>
      <section className="border-t border-black/10 bg-amber-50">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 lg:py-24">
          <Suspense fallback={<div className="mx-auto max-w-2xl rounded-sm border border-black/10 bg-white p-8 text-sm text-black/50">A carregar...</div>}>
            <ConsultarOrcamento />
          </Suspense>
        </div>
      </section>
    </PageShell>
  );
}
