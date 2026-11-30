# BABAYAGAPG — Link na Bio Gamer

Landing page estilo Linktree desenvolvida com **Next.js**, **Tailwind CSS** e **Framer Motion**, com painel administrativo (`/admin`) integrado ao PostgreSQL (Supabase) para gerenciar seus links sem precisar editar código.

## Painel Administrativo (`/admin`)

Acesse `/admin` (no final do endereço do site) para:
- Adicionar novos links, editar títulos, subtítulos, ícones, tags e cores neon (`Azul` ou `Amarelo`)
- Reordenar ou remover links com 1 clique
- Trocar a foto de perfil, bio, status de live/vídeo novo e ícones sociais

A senha padrão de acesso (caso não defina `ADMIN_PASSWORD`) é configurada pela variável de ambiente `ADMIN_PASSWORD`.

## Variáveis de Ambiente (Vercel / Produção)

Para que as alterações feitas no `/admin` fiquem salvas no ar na Vercel:
1. `DATABASE_URL` — String de conexão do PostgreSQL (Supabase)
2. `ADMIN_PASSWORD` — Senha secreta de acesso ao `/admin`

## Rodando localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000` (página pública) e `http://localhost:3000/admin` (painel).
