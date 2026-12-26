export type ApiError = {
  code: string;
  message: string;
  details?: unknown;
};

export class ApiRequestError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, error: ApiError) {
    super(error.message);
    this.status = status;
    this.code = error.code;
    this.details = error.details;
  }
}

async function parseJson<T>(res: Response): Promise<T> {
  return (await res.json()) as T;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let err: ApiError = { code: 'ERRO', message: 'Ocorreu um erro.' };
    try {
      err = await parseJson<ApiError>(res);
    } catch {
      // ignore
    }
    throw new ApiRequestError(res.status, err);
  }

  if (res.status === 204) return undefined as T;
  return parseJson<T>(res);
}

/** Lê uma Response de fetchProtegido e converte erros da API em ApiRequestError. */
export async function lerResposta<T>(res: Response | null): Promise<T> {
  if (!res) throw new ApiRequestError(401, { code: 'SESSAO_INVALIDA', message: 'A sessão expirou.' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const erro = data as Partial<ApiError>;
    throw new ApiRequestError(res.status, {
      code: erro.code ?? 'ERRO',
      message: erro.message ?? 'Ocorreu um erro. Tente novamente.',
      details: erro.details,
    });
  }
  return data as T;
}
