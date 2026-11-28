const { after, before, test } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

process.env.JWT_SECRET = "test-only-secret-for-api-security-tests";

const jwt = require("jsonwebtoken");
const config = require("../src/config");
const app = require("../src/server");

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

function tokenFor(userId) {
  return jwt.sign({ sub: userId, perfil: "cliente" }, config.jwtSecret);
}

test("login sem palavra-passe é recusado", async () => {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: "ana@exemplo.pt" }),
  });

  assert.equal(response.status, 401);
});

test("login com a palavra-passe correta devolve um token", async () => {
  const response = await fetch(`${baseUrl}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      email: "ana@exemplo.pt",
      password: "ana-test-password",
    }),
  });
  const corpo = await response.json();

  assert.equal(response.status, 200);
  assert.equal(typeof corpo.token, "string");
});

test("email inexistente e palavra-passe errada têm a mesma resposta", async () => {
  const respostas = await Promise.all(
    ["ana@exemplo.pt", "inexistente@exemplo.pt"].map((email) =>
      fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password: "incorreta" }),
      })
    )
  );
  const corpos = await Promise.all(respostas.map((resposta) => resposta.json()));

  assert.equal(respostas[0].status, 401);
  assert.equal(respostas[1].status, 401);
  assert.deepEqual(corpos[0], corpos[1]);
});

test("a aplicação falha ao arrancar sem JWT_SECRET", () => {
  const resultado = spawnSync(
    process.execPath,
    ["-e", "require('./src/config')"],
    {
      cwd: path.join(__dirname, ".."),
      env: { ...process.env, JWT_SECRET: "" },
      encoding: "utf8",
    }
  );

  assert.notEqual(resultado.status, 0);
  assert.match(resultado.stderr, /JWT_SECRET/);
});

test("um utilizador não consulta a encomenda de outra pessoa", async () => {
  const response = await fetch(`${baseUrl}/encomendas/102`, {
    headers: { authorization: `Bearer ${tokenFor(1)}` },
  });

  assert.ok([403, 404].includes(response.status));
});

test("um identificador de encomenda inválido é recusado", async () => {
  const response = await fetch(`${baseUrl}/encomendas/abc`, {
    headers: { authorization: `Bearer ${tokenFor(1)}` },
  });

  assert.equal(response.status, 400);
});

test("o perfil não expõe o hash da palavra-passe", async () => {
  const response = await fetch(`${baseUrl}/utilizadores/me`, {
    headers: { authorization: `Bearer ${tokenFor(1)}` },
  });
  const perfil = await response.json();

  assert.equal(Object.hasOwn(perfil, "passwordHash"), false);
});

test("o perfil não expõe o NIF", async () => {
  const response = await fetch(`${baseUrl}/utilizadores/me`, {
    headers: { authorization: `Bearer ${tokenFor(1)}` },
  });
  const perfil = await response.json();

  assert.equal(Object.hasOwn(perfil, "nif"), false);
});
