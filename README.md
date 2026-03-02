# Advocacy SaaS Starter Kit

SaaS Starter Kit self-hosted com Node.js + Express + MongoDB, autenticação JWT, RBAC completo, painel administrativo web em EJS, documentação Swagger e seed inicial.

## Recursos

- Autenticação completa: `login`, `register`, `logout`, `refresh`, reset de senha por token
- RBAC completo: CRUD de roles/permissões + autorização por permissão
- CRUD de usuários com avatar, ativação/desativação, paginação, busca, filtros e ordenação
- Perfil do usuário logado (dados, avatar e senha)
- Dashboard com métricas mockadas e últimos usuários
- Logs básicos de login e ações administrativas
- API REST documentada com Swagger
- Painel admin responsivo com tema dark/light
- Coleção Postman incluída

## Stack

- Node.js
- Express.js
- MongoDB + Mongoose
- JWT
- Bcrypt
- Multer
- Dotenv
- Swagger (`swagger-jsdoc` + `swagger-ui-express`)

## Requisitos

- Node.js 18+
- npm 9+
- MongoDB 6+ (local ou container)

## 1. Configurar MongoDB local

Escolha uma opção.

### Opção A: MongoDB instalado localmente (Ubuntu/Debian)

```bash
sudo apt-get update
sudo apt-get install -y gnupg curl
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor

echo "deb [ signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] \
https://repo.mongodb.org/apt/ubuntu $(lsb_release -cs)/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl enable mongod
sudo systemctl start mongod
sudo systemctl status mongod
```

Teste rápido:

```bash
mongosh --eval "db.runCommand({ ping: 1 })"
```

### Opção B: MongoDB via Docker

```bash
docker run -d \
  --name advocacy-mongo \
  -p 27017:27017 \
  -v mongo_data:/data/db \
  mongo:7
```

Teste rápido:

```bash
docker ps
docker logs advocacy-mongo --tail 20
```

## 2. Instalação do projeto

```bash
npm install
cp .env.example .env
```

## 3. Configuração do `.env`

Exemplo mínimo para ambiente local:

```env
NODE_ENV=development
PORT=3000
APP_URL=http://localhost:3000
MONGO_URI=mongodb://127.0.0.1:27017/advocacy_saas
JWT_ACCESS_SECRET=troque_por_uma_chave_forte
JWT_REFRESH_SECRET=troque_por_outra_chave_forte
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
UPLOAD_DIR=uploads
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=123456
```

## 4. Seed inicial

```bash
npm run seed
```

O seed cria/atualiza automaticamente:

- Permissões base
- Role `admin` com todas as permissões
- Role `viewer`
- Usuário admin demo

## 5. Rodar em desenvolvimento

```bash
npm run dev
```

## 6. Rodar em produção

```bash
npm start
```

Acesse:

- Painel admin: `http://localhost:3000/admin/login`
- Swagger API: `http://localhost:3000/api-docs`

## Credenciais da demo

- Email: `admin@example.com`
- Senha: `123456`

## Scripts npm

- `npm run dev`: sobe com nodemon
- `npm start`: sobe com node
- `npm run seed`: executa seed inicial

## Variáveis de ambiente

- `NODE_ENV`
- `PORT`
- `APP_URL`
- `MONGO_URI`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `JWT_ACCESS_EXPIRES_IN`
- `JWT_REFRESH_EXPIRES_IN`
- `UPLOAD_DIR`
- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`

## Estrutura de pastas

```text
.
├── server.js
├── .env.example
├── scripts/
│   └── seed.js
├── uploads/
├── docs/
│   └── postman_collection.json
└── src/
    ├── app.js
    ├── config/
    ├── controllers/
    ├── middlewares/
    ├── models/
    ├── routes/
    ├── services/
    ├── utils/
    ├── validations/
    ├── public/
    └── views/
```

## Rotas principais da API

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/request-reset`
- `POST /auth/reset-password`

### Users

- `GET /users`
- `GET /users/:id`
- `POST /users`
- `PUT /users/:id`
- `DELETE /users/:id`

### Roles

- `GET /roles`
- `POST /roles`
- `PUT /roles/:id`
- `DELETE /roles/:id`

### Permissions

- `GET /permissions`
- `POST /permissions`
- `PUT /permissions/:id`
- `DELETE /permissions/:id`

### Profile

- `GET /profile`
- `PUT /profile`
- `PUT /profile/change-password`

### Dashboard

- `GET /dashboard`

## Segurança aplicada

- `helmet`
- Rate limit no login
- Sanitização de inputs para Mongo operators
- Validação com `express-validator`
- Proteção de rotas com JWT + middleware de permissão

## Postman

Importe:

- `docs/postman_collection.json`

## Deploy em produção (recomendado)

1. Defina `NODE_ENV=production`
2. Use secrets fortes para JWT
3. Use MongoDB replicado/gerenciado
4. Rode com PM2 e reverse proxy (Nginx/Caddy)
5. Habilite HTTPS/TLS
6. Faça backup de banco e `uploads`

Exemplo PM2:

```bash
npm install --production
pm2 start server.js --name advocacy-saas
pm2 save
```

## Troubleshooting

### `MONGO_URI is not defined`

- Verifique se existe arquivo `.env` na raiz
- Verifique se `MONGO_URI` está preenchido corretamente
- Reinicie o processo (`npm run dev`)

### `ECONNREFUSED 127.0.0.1:27017`

- MongoDB local não está rodando
- Inicie: `sudo systemctl start mongod` (instalação local)
- Ou suba o container Docker

### `npm warn Unknown global config "tmp"`

```bash
npm config delete tmp -g
```

### Aviso `[DEP0169] url.parse()`

- É aviso de dependência transitiva
- Não impede o sistema de funcionar

## Licenciamento e uso comercial

- Estrutura pronta para white-label e venda em marketplace (ex: CodeCanyon)
- Não inclua secrets reais no pacote final
- Envie `.env.example` com valores de exemplo
