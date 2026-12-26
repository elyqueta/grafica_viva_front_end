import type { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "../../components/NavBar";
import Footer from "../../components/Footer";
import PageShell from "../../components/homeComponents/PageShell";
import { ConsultarHero, ConsultarOrcamento } from "./ConsultarOrcamento";

export const metadata: Metadata = {
  title: "Consultar pedido",
  description: "Consulte o estado do seu pedido de orçamento na Gráfica Viva.",
};

export default function ConsultarOrcamentoPage() {
  return (
    <PageShell footer={<Footer />}>
      <Navbar />
      <ConsultarHero />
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
