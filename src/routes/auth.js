const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const config = require("../config");
const db = require("../db");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};

  const linhas = await db.query(
    "SELECT * FROM utilizadores WHERE email = ?",
    [email]
  );
  const utilizador = linhas[0];

  if (
    !utilizador ||
    typeof password !== "string" ||
    !(await bcrypt.compare(password, utilizador.passwordHash))
  ) {
    return res.status(401).json({ erro: "credenciais inválidas" });
  }

  const token = jwt.sign(
    { sub: utilizador.id, perfil: utilizador.perfil },
    config.jwtSecret,
    { expiresIn: "2h" }
  );

  res.json({ token });
});

module.exports = router;
