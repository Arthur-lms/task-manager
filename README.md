# Task Manager

Aplicação full-stack para gerenciar tarefas: cadastro e login com JWT, CRUD de tarefas com filtros, busca, paginação e painel de estatísticas. API em **Node/Express + Prisma + PostgreSQL** e interface em **React + Vite + Tailwind**.

<!-- Coloque aqui um print ou GIF do dashboard: ![Dashboard](docs/dashboard.png) -->

## Funcionalidades

- Cadastro e login com JWT (senhas com bcrypt, e-mail normalizado)
- Criar, editar, concluir e excluir tarefas com prioridade e data de vencimento
- Filtro por status e prioridade, busca por texto (com pausa na digitação) e paginação
- Painel com contagem de tarefas por status e aviso de tarefas atrasadas
- Perfil do usuário (alterar nome e senha)
- Documentação interativa da API (Swagger) em `/api-docs`

## Tecnologias

| Camada   | Tecnologias |
| -------- | ----------- |
| Backend  | Node.js, Express, TypeScript, Prisma, PostgreSQL, Zod, JWT, bcrypt, Helmet, rate limit |
| Frontend | React 18, Vite, TypeScript, Tailwind CSS, React Hook Form, Axios, date-fns |
| Testes   | Jest + Supertest (API), Vitest + Testing Library (interface) |
| DevOps   | Docker Compose, GitHub Actions (CI) |

## Como rodar

### Opção 1: Docker (mais rápido)

```bash
docker compose up --build
```

- Interface: http://localhost:3000
- API: http://localhost:5000 (docs em http://localhost:5000/api-docs)

As migrations são aplicadas automaticamente. Antes de publicar de verdade, defina um `JWT_SECRET` próprio (variável de ambiente ou arquivo `.env` ao lado do `docker-compose.yml`).

### Opção 2: desenvolvimento local

Requisitos: Node 20+ e um PostgreSQL (pode subir só o banco com `docker compose up postgres`).

**Backend**

```bash
cd backend
cp .env.example .env        # ajuste DATABASE_URL e JWT_SECRET
npm install
npx prisma generate
npx prisma migrate deploy   # cria as tabelas
npm run dev                 # http://localhost:5000
```

**Frontend**

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev                 # http://localhost:3000
```

## Variáveis de ambiente (backend)

| Variável            | Obrigatória | Descrição |
| ------------------- | ----------- | --------- |
| `DATABASE_URL`      | sim         | Conexão do PostgreSQL |
| `JWT_SECRET`        | sim         | Segredo do JWT (mínimo 8 caracteres) |
| `TEST_DATABASE_URL` | para testes | Banco **separado** para testes (o nome precisa conter `test`) |
| `PORT`              | não         | Porta da API (padrão 5000) |
| `CORS_ORIGIN`       | não         | Origens permitidas, separadas por vírgula (padrão `http://localhost:3000`) |
| `SALT_ROUNDS`       | não         | Custo do bcrypt (padrão 10) |

Se alguma obrigatória faltar, a API não sobe e mostra exatamente o que está faltando.

## Testes

```bash
# backend (precisa de um banco de teste; ele é apagado a cada execução)
cd backend && npm test

# frontend
cd frontend && npm run test:run
```

Por segurança, os testes do backend se recusam a rodar se o banco não tiver `test` no nome.

## Endpoints principais

| Método | Rota                  | Descrição |
| ------ | --------------------- | --------- |
| POST   | `/api/auth/register`  | Cria conta e devolve o token |
| POST   | `/api/auth/login`     | Login |
| GET    | `/api/auth/profile`   | Dados do usuário logado |
| PUT    | `/api/auth/profile`   | Altera nome e/ou senha |
| GET    | `/api/tasks`          | Lista com `status`, `priority`, `search`, `sort`, `page`, `limit` |
| GET    | `/api/tasks/stats`    | Contagem de tarefas por status |
| POST   | `/api/tasks`          | Cria tarefa |
| PUT    | `/api/tasks/:id`      | Atualiza tarefa (`dueDate: null` limpa a data) |
| DELETE | `/api/tasks/:id`      | Exclui tarefa |

Todas as rotas de tarefas exigem o header `Authorization: Bearer <token>`, e cada usuário só enxerga e altera as próprias tarefas.

## Estrutura

```
backend/
  prisma/            schema e migrations
  src/
    config/          variáveis de ambiente validadas e conexão com o banco
    controllers/     regras de cada rota
    schemas/         validações (Zod)
    middleware/      autenticação e erros
    routes/ utils/ docs/
  __tests__/         testes da API
frontend/
  src/
    pages/ components/ hooks/ services/ context/ types/
```

## Decisões técnicas

- **Variáveis de ambiente validadas na inicialização** (Zod): erro claro em vez de falha silenciosa, e nenhum segredo padrão no código.
- **Datas sem "voltar um dia":** datas de vencimento (`YYYY-MM-DD`) são gravadas ao meio-dia UTC, evitando que apareçam no dia anterior em fusos como o do Brasil.
- **Busca com debounce e descarte de respostas antigas** no frontend, para não sobrecarregar a API nem exibir resultado desatualizado.
- **Limite de requisições em duas camadas:** um limite geral folgado e outro bem mais rígido para login e cadastro (força bruta).
- **Isolamento por usuário:** toda consulta de tarefa filtra pelo `userId` do token.

## Próximos passos

- Refresh token e armazenamento do token em cookie `httpOnly`
- Confirmar a senha atual ao trocar a senha
- Testes end-to-end (Playwright)
- Deploy (frontend + API + banco)
