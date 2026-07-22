# SnippetVault

App **fullstack** para salvar, organizar e buscar trechos de código (snippets), com autenticação, tags e filtros por linguagem.

Construído com **Next.js (App Router)**, **MongoDB** e autenticação própria via **JWT** — front-end e back-end no mesmo projeto, com deploy único na Vercel.

## ✨ Funcionalidades

- 🔐 **Autenticação**: cadastro e login com JWT em cookie `httpOnly`, senha com hash (bcrypt)
- 🛡️ **Rotas protegidas** via proxy/middleware do Next.js
- 📝 **CRUD de snippets**: criar, editar e excluir
- 🔎 **Busca** por título, descrição ou código
- 🏷️ **Tags** e **filtro por linguagem**
- 👤 Cada usuário enxerga apenas os próprios snippets
- 🎨 UI responsiva com tema escuro (Tailwind CSS)

## 🧱 Stack

| Camada | Tecnologias |
|--------|-------------|
| Front-end | Next.js, React, TypeScript, Tailwind CSS |
| Back-end | Next.js API Routes (Node.js), JWT (jose), bcryptjs |
| Banco | MongoDB + Mongoose |
| Deploy | Vercel + MongoDB Atlas |

## 🚀 Rodando localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Crie um arquivo `.env.local` (baseado no `.env.example`):
   ```bash
   MONGODB_URI="sua-connection-string-do-mongodb-atlas"
   JWT_SECRET="um-segredo-aleatorio"
   ```
   > Gere um segredo com: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
3. Rode em desenvolvimento:
   ```bash
   npm run dev
   ```
4. Acesse `http://localhost:3000`.

## ☁️ Deploy (Vercel)

1. Crie um cluster grátis no [MongoDB Atlas](https://www.mongodb.com/atlas) e copie a connection string.
2. Importe o repositório na [Vercel](https://vercel.com).
3. Em **Settings → Environment Variables**, adicione `MONGODB_URI` e `JWT_SECRET`.
4. Deploy. 🎉

## 📂 Estrutura

```
app/
  api/            # Rotas de API (auth + snippets)
  dashboard/      # App autenticado (lista, busca, form)
  login/          # Login / cadastro
  page.tsx        # Landing page
lib/
  auth.ts         # JWT, hash de senha, sessão
  mongodb.ts      # Conexão com o MongoDB (cache serverless)
models/           # Schemas Mongoose (User, Snippet)
proxy.ts          # Proteção de rotas
```
