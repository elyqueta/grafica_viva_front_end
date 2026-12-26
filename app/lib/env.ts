/** Base da API partilhada entre o rewrite do Next.js e os fetchs de servidor. */
export const API_BASE_URL =
  process.env.API_PROXY_URL ||
  (process.env.NODE_ENV === 'development'
    ? 'http://localhost:3000'
    : 'https://grafica-viva.onrender.com');
