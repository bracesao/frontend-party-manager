# Deploy do frontend na Render

Este repositório inclui um Blueprint em `render.yaml`. Cria um Static Site na Render ligado ao repositório do frontend. O Blueprint instala dependências com `npm ci`, compila com `npm run build` e publica `dist`.

A regra de rewrite mantém as rotas da aplicação React funcionais quando a página é aberta ou actualizada directamente. Depois do primeiro deploy, copia a origem pública do site para `CORS_ALLOWED_ORIGINS` no serviço do backend.

Configure `VITE_API_BASE_URL` nas variáveis do Static Site com a origem HTTPS do serviço backend (por exemplo, `https://braces-api.onrender.com`, sem `/api/v1` e sem barra final). Esta variável é usada durante a compilação do frontend. Para desenvolvimento local, copie `.env.example` para `.env.local` e ajuste a URL se necessário.
