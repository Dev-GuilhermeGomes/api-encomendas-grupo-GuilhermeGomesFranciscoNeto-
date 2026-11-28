// Camada de dados.
//
// Nota: para efeitos do workshop não há base de dados real. A função query()
// recebe uma string SQL, regista-a e devolve linhas de um conjunto em memória.
// O importante aqui é COMO a string SQL é construída por quem chama.

const bcrypt = require("bcryptjs");

const utilizadores = [
  { id: 1, email: "ana@exemplo.pt", nome: "Ana Dias", passwordHash: bcrypt.hashSync("ana-test-password", 4), perfil: "cliente", nif: "500000000" },
  { id: 2, email: "rui@exemplo.pt", nome: "Rui Matos", passwordHash: bcrypt.hashSync("rui-test-password", 4), perfil: "cliente", nif: "500000001" },
];

const encomendas = [
  { id: 101, utilizadorId: 1, total: 42.5, estado: "enviada" },
  { id: 102, utilizadorId: 2, total: 19.9, estado: "pendente" },
  { id: 103, utilizadorId: 2, total: 310.0, estado: "paga" },
];

function query(sql, params = []) {
  console.log("[SQL]", sql);

  const tabela = sql.includes("encomendas") ? encomendas : utilizadores;
  let linhas = tabela;

  if (params.length === 2) {
    linhas = linhas.filter(
      (linha) =>
        String(linha.id) === String(params[0]) &&
        String(linha.utilizadorId) === String(params[1])
    );
  } else if (params.length === 1 && /email\s*=\s*\?/i.test(sql)) {
    linhas = linhas.filter((linha) => linha.email === params[0]);
  } else if (params.length === 1 && /id\s*=\s*\?/i.test(sql)) {
    linhas = linhas.filter((linha) => String(linha.id) === String(params[0]));
  }

  const selecao = sql.match(/^\s*SELECT\s+(.+?)\s+FROM/i);
  if (selecao && selecao[1].trim() !== "*") {
    const campos = selecao[1].split(",").map((campo) => campo.trim());
    linhas = linhas.map((linha) =>
      Object.fromEntries(
        campos
          .filter((campo) => Object.hasOwn(linha, campo))
          .map((campo) => [campo, linha[campo]])
      )
    );
  }

  return Promise.resolve(linhas);
}

module.exports = { query };
