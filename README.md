# api-encomendas

API de encomendas. Em produção desde 2025.

## Correr localmente

```
npm install
npm start
```

Antes de iniciar, define `JWT_SECRET` com um valor aleatório forte. Em produção,
guarda-o no gestor de segredos do ambiente; não o coloques no repositório.

## Endpoints

| Método | Rota | Descrição |
|---|---|---|
| POST | `/auth/login` | Autenticação, devolve token |
| GET | `/encomendas` | Encomendas do utilizador autenticado |
| GET | `/encomendas/:id` | Uma encomenda |
| GET | `/utilizadores/me` | Perfil do utilizador autenticado |
| GET | `/saude` | Estado do serviço |

## Notas da equipa anterior

- A aplicação falha ao arrancar se `JWT_SECRET` não estiver definida.
- O CI executa os testes, audita dependências e verifica segredos com Gitleaks.
- O `main` aceita integração direta.
