"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import { SERVICES, localizeService, type ServiceItem } from "../data/servicos";
import { fetchServicos } from "../lib/cms";
import { WHATSAPP_LINK } from "../lib/constants";
import { useI18n } from "../lib/LanguageContext";

type FormState = "idle" | "submitting" | "success" | "error";

export function OrcamentoForm() {
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("servico");
  const { locale } = useI18n();
  const [baseServices, setBaseServices] = useState<ServiceItem[]>(SERVICES);
  useEffect(() => { fetchServicos().then(setBaseServices).catch(() => undefined); }, []);
  const services = baseServices.map((s) => localizeService(s, locale));

  const copy = locale === 'en' ? {
    requiredName: 'Name is required',
    requiredEmail: 'Email is required',
    invalidEmail: 'Invalid email',
    requiredPhone: 'Phone is required',
    invalidPhone: 'Enter a valid number starting with 9 or 2',
    requiredService: 'Select a service',
    requiredDescription: 'Describe the project',
    shortDescription: 'Too short, add more detail',
    successTitle: 'We received your request',
    successBody: 'We will review the information and reply within one business day. If it is urgent, use WhatsApp.',
    name: 'name *',
    email: 'email *',
    phone: 'phone *',
    company: 'company',
    service: 'service *',
    deadline: 'desired deadline',
    description: 'project description *',
    namePh: 'your name',
    emailPh: 'name@company.com',
    phonePh: '923 456 789',
    companyPh: 'company name (optional)',
    servicePh: 'select a service',
    deadlinePh: 'e.g. two weeks',
    descriptionPh: 'tell us what you need: material type, quantity, finishes, references.',
    sending: 'sending...',
    send: 'send request',
    whatsapp: 'chat on WhatsApp',
  } : {
    requiredName: 'Nome obrigatório',
    requiredEmail: 'Email obrigatório',
    invalidEmail: 'Email inválido',
    requiredPhone: 'Telefone obrigatório',
    invalidPhone: 'Introduza um número válido começado por 9 ou 2',
    requiredService: 'Seleccione um serviço',
    requiredDescription: 'Descreva o projecto',
    shortDescription: 'Muito curto, detalhe mais',
    successTitle: 'Recebemos o seu pedido',
    successBody: 'Vamos analisar a informação e responder em até um dia útil. Se for urgente, prefira o WhatsApp.',
    name: 'nome *',
    email: 'email *',
    phone: 'telefone *',
    company: 'empresa',
    service: 'serviço *',
    deadline: 'prazo desejado',
    description: 'descrição do projecto *',
    namePh: 'o seu nome',
    emailPh: 'nome@empresa.ao',
    phonePh: '923 456 789',
    companyPh: 'nome da empresa (opcional)',
    servicePh: 'seleccione um serviço',
    deadlinePh: 'ex: duas semanas',
    descriptionPh: 'conte-nos o que precisa: tipo de material, tiragem, acabamentos, referências.',
    sending: 'a enviar...',
    send: 'enviar pedido',
    whatsapp: 'falar pelo WhatsApp',
  };

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");

  function formatarTelefone(valor: string): string {
    let digitos = valor.replace(/\D/g, "");
    if (digitos.startsWith("244")) digitos = digitos.slice(3);
    digitos = digitos.slice(0, 9);
    if (!digitos) return "";
    if (!/^[29]/.test(digitos)) return "";
    return digitos.replace(/(\d{3})(?=\d)/g, "$1 ").trim();
  }

  function telefoneValido(valor: string): boolean {
    const digitos = valor.replace(/\D/g, "");
    return /^[29]\d{8}$/.test(digitos);
  }
  const [service, setService] = useState(serviceParam || "");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formState, setFormState] = useState<FormState>("idle");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [modalAberto, setModalAberto] = useState(false);
  const [referencia, setReferencia] = useState<string | null>(null);

  useEffect(() => {
    if (serviceParam) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setService(serviceParam);
    }
  }, [serviceParam]);

  const validate = () => {
    const next: Record<string, string> = {};

    if (!name.trim()) next.name = copy.requiredName;
    if (!email.trim()) {
      next.email = copy.requiredEmail;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = copy.invalidEmail;
    }
    if (!phone.trim()) next.phone = copy.requiredPhone;
    else if (!telefoneValido(phone)) next.phone = copy.invalidPhone;
    if (!service) next.service = copy.requiredService;
    if (!description.trim()) next.description = copy.requiredDescription;
    if (description.trim().length < 10) next.description = copy.shortDescription;

    return next;
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched = Object.keys({
      name,
      email,
      phone,
      service,
      description,
    }).reduce<Record<string, boolean>>((acc, key) => ({ ...acc, [key]: true }), {});
    setTouched(allTouched);

    const validation = validate();
    setErrors(validation);

    if (Object.keys(validation).length > 0) {
      return;
    }

    setFormState("submitting");
    setErrors((prev) => ({ ...prev, submit: '' }));

    const telefoneCompleto = `+244 ${phone.replace(/\D/g, "").replace(/(\d{3})(?=\d)/g, "$1 ").trim()}`;
    try {
      const res = await fetch('/api/publico/orcamentos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': crypto.randomUUID(),
        },
        body: JSON.stringify({
          nome: name.trim(),
          email: email.trim(),
          telefone: telefoneCompleto,
          empresa: company.trim() || undefined,
          servico: service,
          descricao: description.trim(),
          prazo: deadline.trim() || undefined,
          website: '',
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFormState("error");
        setErrors((prev) => ({ ...prev, submit: data?.message || 'Não foi possível enviar o pedido. Tente novamente.' }));
        return;
      }

      setReferencia(typeof data?.dados?.referencia === 'string' ? data.dados.referencia : null);
      setFormState("success");
      setModalAberto(true);
    } catch {
      setFormState("error");
      setErrors((prev) => ({ ...prev, submit: 'Não foi possível ligar ao servidor. Tente novamente.' }));
    }
  };

  const inputClasses = (field: string) =>
    `w-full rounded-sm border bg-white px-4 py-3 text-sm text-black outline-none transition-colors ${
      touched[field] && errors[field]
        ? "border-rose-600"
        : "border-black/10 focus:border-rose-600"
    }`;

  return (
    <div className="mx-auto max-w-3xl">
      {modalAberto && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" role="dialog" aria-modal="true" aria-labelledby="orcamento-sucesso-titulo">
          <div className="w-full max-w-md rounded-sm border border-black/10 bg-white p-6 text-center shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-600/10 text-rose-600">
              <span className="text-xl font-bold">✓</span>
            </div>
            <p id="orcamento-sucesso-titulo" className="mt-4 text-xl font-extrabold text-black">{copy.successTitle}</p>
            <p className="mt-3 text-sm leading-6 text-black/65">{copy.successBody}</p>
            {referencia && (
              <div className="mt-4 rounded-sm border border-black/10 bg-amber-50 px-4 py-3">
                <p className="text-xs font-semibold tracking-wide text-black/45">Referência do pedido</p>
                <p className="mt-1 text-base font-extrabold text-black">{referencia}</p>
                <p className="mt-1 text-xs text-black/55">Guarde esta referência para consultar o estado do pedido.</p>
              </div>
            )}
            <div className="mt-6 flex justify-center">
              <button type="button" onClick={() => setModalAberto(false)} className="cursor-pointer rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">
                Fechar
              </button>
            </div>
          </div>
        </div>,
        document.body,
      )}
      {formState === "success" ? (
        <div className="mt-10 rounded-sm border border-black/10 bg-white px-6 py-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-600/10 text-rose-600">
            <span className="text-xl font-bold">✓</span>
          </div>
          <p className="mt-4 text-xl font-extrabold text-black sm:text-2xl">{copy.successTitle}</p>
          <p className="mt-3 text-sm text-black/60 sm:text-base">{copy.successBody}</p>
          {referencia && <p className="mt-3 text-sm text-black/70">Referência: <span className="font-semibold text-black">{referencia}</span></p>}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => setModalAberto(true)} className="cursor-pointer rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700">Ver confirmação</button>
            <a href={`/orcamento/consultar?referencia=${encodeURIComponent(referencia ?? '')}`} className="cursor-pointer rounded-full border border-black/15 px-5 py-2.5 text-sm font-semibold text-black/75 hover:bg-black/5">Consultar estado</a>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-2 block text-xs font-semibold text-black/70">
                {copy.name}
              </label>
              <input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={() => handleBlur("name")}
                className={inputClasses("name")}
                placeholder={copy.namePh}
              />
              {touched.name && errors.name && (
                <p className="mt-2 text-xs text-rose-600">{errors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-xs font-semibold text-black/70">
                {copy.email}
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => handleBlur("email")}
                className={inputClasses("email")}
                placeholder={copy.emailPh}
              />
              {touched.email && errors.email && (
                <p className="mt-2 text-xs text-rose-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="mb-2 block text-xs font-semibold text-black/70">
                {copy.phone}
              </label>
              <div className={`flex w-full items-center overflow-hidden rounded-sm border bg-white transition-colors ${
                touched.phone && errors.phone ? "border-rose-600" : "border-black/10 focus-within:border-rose-600"
              }`}>
                <span className="select-none border-r border-black/10 px-4 py-3 text-sm font-medium text-black/70">+244</span>
                <input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(formatarTelefone(e.target.value))}
                  onBlur={() => handleBlur("phone")}
                  inputMode="numeric"
                  autoComplete="tel-national"
                  maxLength={11}
                  className="w-full bg-white px-4 py-3 text-sm text-black outline-none placeholder:text-black/35"
                  placeholder={copy.phonePh}
                />
              </div>
              {touched.phone && errors.phone && (
                <p className="mt-2 text-xs text-rose-600">{errors.phone}</p>
              )}
            </div>

            <div>
              <label htmlFor="company" className="mb-2 block text-xs font-semibold text-black/70">
                {copy.company}
              </label>
              <input
                id="company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className={inputClasses("company")}
                placeholder={copy.companyPh}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="service" className="mb-2 block text-xs font-semibold text-black/70">
                {copy.service}
              </label>
              <div className="relative">
                <select
                  id="service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  onBlur={() => handleBlur("service")}
                  className={`${inputClasses("service")} appearance-none pr-10`}
                >
                  <option value="">{copy.servicePh}</option>
                  {services.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </select>
                <span className="absolute inset-y-0 right-0 flex items-center px-4 text-black/40 pointer-events-none">
                  ▼
                </span>
              </div>
              {touched.service && errors.service && (
                <p className="mt-2 text-xs text-rose-600">{errors.service}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="deadline" className="mb-2 block text-xs font-semibold text-black/70">
                {copy.deadline}
              </label>
              <input
                id="deadline"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className={inputClasses("deadline")}
                placeholder={copy.deadlinePh}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="description" className="mb-2 block text-xs font-semibold text-black/70">
                {copy.description}
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                onBlur={() => handleBlur("description")}
                rows={5}
                className={inputClasses("description")}
                placeholder={copy.descriptionPh}
              />
              {touched.description && errors.description && (
                <p className="mt-2 text-xs text-rose-600">{errors.description}</p>
              )}
            </div>
          </div>

          {errors.submit && (
            <p className="rounded-sm border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{errors.submit}</p>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              disabled={formState === "submitting"}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white" />
              {formState === "submitting" ? copy.sending : copy.send}
            </button>

            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-black/5 px-6 py-3 text-sm font-semibold text-black/80 transition-colors hover:bg-black/10"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
              {copy.whatsapp}
            </a>
          </div>
        </form>
      )}
    </div>
  );
}
