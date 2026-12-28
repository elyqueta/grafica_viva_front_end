'use client';

import { useState } from 'react';
import { CONTACT_ADDRESS, CONTACT_MAPS_URL } from '../../lib/constants';
import EditableText from '../editor/EditableText';
import { useEditor } from '../editor/ContentProvider';
import ModalMapaLocalizacao from './ModalMapaLocalizacao';

export default function ContactosMapa() {
  const editor = useEditor();
  const modoEdicao = editor?.modoEdicao ?? false;
  const [abrirMapa, setAbrirMapa] = useState(false);

  const campoEndereco = editor?.obterTexto('home.contact.addressValue');
  const endereco = (campoEndereco?.pt ?? '').trim() || CONTACT_ADDRESS;
  const campoMapa = editor?.obterTexto('pages.contacts.mapQuery');
  const mapaQuery = (campoMapa?.pt ?? '').trim() || endereco;
  const mapaUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapaQuery)}`;

  return (
    <section className="relative w-full bg-amber-50 px-6 pb-24 lg:px-10 lg:pb-32">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-sm">
          <iframe
            src={`https://www.google.com/maps?q=${encodeURIComponent(mapaQuery)}&output=embed`}
            title="Localização da Gráfica Viva"
            loading="lazy"
            className="h-80 w-full rounded-sm lg:h-[420px]"
          />
        </div>

        <div className="mt-4 flex flex-col items-center gap-2 text-center">
          <a
            href={mapaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-black/70 underline underline-offset-4 transition-colors hover:text-black"
          >
            <EditableText id="pages.contacts.openMaps" as="span">Abrir no Google Maps</EditableText>
          </a>
          {modoEdicao && (
            <div className="mt-2 flex flex-col items-center gap-2">
              <p className="text-xs text-black/45">
                Localização do mapa:{' '}
                <EditableText id="pages.contacts.mapQuery" as="span" className="font-medium text-black/70">
                  {CONTACT_ADDRESS}
                </EditableText>
              </p>
              <button
                type="button"
                data-editor-allow="true"
                onClick={() => setAbrirMapa(true)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-black/75 hover:bg-black/5"
              >
                Seleccionar no mapa
              </button>
            </div>
          )}
        </div>
      </div>

      {abrirMapa && (
        <ModalMapaLocalizacao
          valorInicial={mapaQuery}
          onFechar={() => setAbrirMapa(false)}
          onGuardar={(valor) => {
            editor?.actualizarCampo('pages.contacts.mapQuery', { pt: valor, en: valor });
            setAbrirMapa(false);
          }}
        />
      )}
    </section>
  );
}
