const express = require("express");
const cors = require("cors");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, "usuarios.json");

app.use(cors({ origin: "*" }));
app.use(express.json());

function leerUsuarios() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, "[]", "utf8");
    return [];
  }
  const contenido = fs.readFileSync(DB_PATH, "utf8").trim();
  return contenido ? JSON.parse(contenido) : [];
}

function guardarUsuarios(lista) {
  fs.writeFileSync(DB_PATH, JSON.stringify(lista, null, 2), "utf8");
}

function hashPassword(password) {
  return crypto.createHash("sha256").update(String(password)).digest("hex");
}

app.get("/", (req, res) => {
  res.json({ ok: true, mensaje: "API Conjunto360 activa" });
});

app.post("/api/auth/login", (req, res) => {
  const username = String((req.body && req.body.username) || "").trim();
  const password = String((req.body && req.body.password) || "");
  const rol = String((req.body && req.body.rol) || "residente").trim();

  if (!username || !password) {
    return res.status(400).json({ error: "Falta usuario o contraseña" });
  }

  const usuarios = leerUsuarios();
  const passwordHash = hashPassword(password);
  const existente = usuarios.find(
    (u) => u.username.toLowerCase() === username.toLowerCase()
  );

  if (existente) {
    if (existente.passwordHash !== passwordHash) {
      return res.status(401).json({ error: "Contraseña incorrecta" });
    }
    console.log("Login existente:", existente.username);
    return res.json({ ok: true, username: existente.username, rol: existente.rol });
  }

  const nuevo = {
    id: Date.now(),
    username,
    rol,
    passwordHash,
    creadoEn: new Date().toISOString()
  };

  usuarios.push(nuevo);
  guardarUsuarios(usuarios);
  console.log("Usuario guardado en usuarios.json:", nuevo.username);

  return res.status(201).json({ ok: true, username: nuevo.username, rol: nuevo.rol });
});

app.listen(PORT, () => {
  leerUsuarios();
  console.log(`Servidor activo en http://localhost:${PORT}`);
  console.log(`Guardando en: ${DB_PATH}`);
});