"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { SERVICES, localizeService } from "../data/servicos";
import { WHATSAPP_LINK, CONTACT_EMAIL } from "../lib/constants";
import { useI18n } from "../lib/LanguageContext";

type FormState = "idle" | "submitting" | "success" | "error";

export function OrcamentoForm() {
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("servico");
  const { locale } = useI18n();
  const services = SERVICES.map((s) => localizeService(s, locale));

  const copy = locale === 'en' ? {
    requiredName: 'Name is required',
    requiredEmail: 'Email is required',
    invalidEmail: 'Invalid email',
    requiredPhone: 'Phone is required',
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
    phonePh: '+244 924 000 000',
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
    phonePh: '+244 924 000 000',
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
  const [service, setService] = useState(serviceParam || "");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formState, setFormState] = useState<FormState>("idle");
  const [touched, setTouched] = useState<Record<string, boolean>>({});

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

    await new Promise((resolve) => setTimeout(resolve, 800));

    const subject = encodeURIComponent(`Pedido de orçamento: ${service || "Sem serviço"}`);
    const body = encodeURIComponent(
      `Nome: ${name}\nEmail: ${email}\nTelefone: ${phone}\nEmpresa: ${company || "—"}\nServiço: ${service}\nPrazo desejado: ${deadline || "—"}\n\n${description}`,
    );

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setFormState("success");
  };

  const inputClasses = (field: string) =>
    `w-full rounded-sm border bg-white px-4 py-3 text-sm text-black outline-none transition-colors ${
      touched[field] && errors[field]
        ? "border-rose-600"
        : "border-black/10 focus:border-rose-600"
    }`;

  return (
    <div className="mx-auto max-w-3xl">
      {formState === "success" ? (
        <div className="rounded-sm bg-black/5 px-6 py-10 text-center">
          <p className="text-xl font-extrabold text-black sm:text-2xl">
            {copy.successTitle}
          </p>
          <p className="mt-3 text-sm text-black/60 sm:text-base">
            {copy.successBody}
          </p>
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
              <input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => handleBlur("phone")}
                className={inputClasses("phone")}
                placeholder={copy.phonePh}
              />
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
