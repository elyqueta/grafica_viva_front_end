export type CampoTexto = {
  pt?: string;
  en?: string;
  tamanho?: 'P' | 'M' | 'G';
  peso?: 'normal' | 'negrito';
  italico?: boolean;
  cor?: string; // hex #RRGGBB
};

export type CampoImagem = {
  url?: string | null; // ausente: original; null: apagada
  publicId?: string; // Cloudinary public_id para remoção
  altura?: 'P' | 'M' | 'G';
  largura?: 'P' | 'M' | 'G'; // só onde o layout permitir
  semVideo?: boolean;
  resourceType?: 'image' | 'video';
  duracao?: number;
};

export type RegistoPatch = { campos?: Record<string, unknown>; apagar?: boolean };

export type EditorRascunho = {
  campos?: Record<string, CampoTexto | CampoImagem>;
  registos?: {
    servicos?: Record<string, RegistoPatch>;
    projetos?: Record<string, RegistoPatch>;
    artigos?: Record<string, RegistoPatch>;
    parceiros?: Record<string, RegistoPatch>;
  };
};

export type PaginaEditorDados = {
  pagina: string;
  versao: number;
  rascunho: EditorRascunho | null;
  publicado: EditorRascunho | null;
};
