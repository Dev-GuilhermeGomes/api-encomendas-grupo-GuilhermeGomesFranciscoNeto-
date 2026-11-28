// Configuração da aplicação.
// TODO (João, há 14 meses): mover estes valores para variáveis de ambiente
// antes de passar a produção.

const config = {
  porta: process.env.PORT || 3000,
  ambiente: process.env.NODE_ENV || "development",

  jwtSecret: process.env.JWT_SECRET,
  apiKeyPagamentos: process.env.API_KEY_PAGAMENTOS,
};

if (!config.jwtSecret) {
  throw new Error("JWT_SECRET tem de estar definida.");
}

module.exports = config;
