const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Base de datos (SQLite, archivo conjunto360.db) ----------
const db = new Database(path.join(__dirname, 'conjunto360.db'));
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario       TEXT    NOT NULL UNIQUE,
    password_hash TEXT    NOT NULL,
    rol           TEXT    NOT NULL DEFAULT 'residente',
    creado_en     TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

// Usuario administrador de demostración (se crea si no existe)
function crearAdminDemo() {
  const existe = db.prepare('SELECT 1 FROM usuarios WHERE usuario = ?').get('admin');
  if (!existe) {
    db.prepare('INSERT INTO usuarios (usuario, password_hash, rol) VALUES (?, ?, ?)')
      .run('admin', bcrypt.hashSync('admin123', 10), 'admin');
  }
}
crearAdminDemo();

app.use(cors());
app.use(express.json());

function resetUsuarios() {
  db.prepare('DELETE FROM usuarios').run();
  db.prepare("DELETE FROM sqlite_sequence WHERE name = 'usuarios'").run();
  crearAdminDemo();
  return { mensaje: 'API reseteada: usuarios eliminados (se recreó el admin de demostración)' };
}

// ---------- Rutas ----------

// Registro: crea un usuario con la contraseña cifrada (bcrypt)
app.post('/api/usuarios', async (req, res) => {
  try {
    const { usuario, password } = req.body || {};
    if (!usuario || !password) {
      return res.status(400).json({ error: 'Ingresa usuario y contraseña' });
    }
    if (db.prepare('SELECT 1 FROM usuarios WHERE usuario = ?').get(usuario)) {
      return res.status(409).json({ error: 'El usuario ya está registrado' });
    }
    const hash = await bcrypt.hash(password, 10);
    db.prepare('INSERT INTO usuarios (usuario, password_hash) VALUES (?, ?)').run(usuario, hash);
    return res.status(201).json({
      mensaje: 'Usuario guardado correctamente',
      usuario,
      rol: 'residente',
      password: '********'
    });
  } catch (error) {
    return res.status(500).json({ error: 'Error al guardar el usuario' });
  }
});

// Login: verifica usuario y contraseña contra el hash guardado
app.post('/api/login', async (req, res) => {
  try {
    const { usuario, password } = req.body || {};
    if (!usuario || !password) {
      return res.status(400).json({ error: 'Ingresa usuario y contraseña' });
    }
    const fila = db.prepare('SELECT * FROM usuarios WHERE usuario = ?').get(usuario);
    const ok = fila && (await bcrypt.compare(password, fila.password_hash));
    if (!ok) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
    }
    return res.json({ mensaje: 'Inicio de sesión correcto', usuario: fila.usuario, rol: fila.rol });
  } catch (error) {
    return res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

// Consultar usuarios (nunca se devuelve el hash)
app.get('/api/usuarios', (req, res) => {
  const filas = db.prepare('SELECT id, usuario, rol, creado_en FROM usuarios ORDER BY id').all();
  res.json(filas.map((u) => ({ ...u, password: '********' })));
});

// Eliminar un usuario por nombre
app.delete('/api/usuarios/:usuario', (req, res) => {
  const info = db.prepare('DELETE FROM usuarios WHERE usuario = ?').run(req.params.usuario);
  if (info.changes === 0) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }
  res.json({ mensaje: `Usuario "${req.params.usuario}" eliminado` });
});

// Reset: borrar todos los usuarios
app.delete('/api/usuarios', (req, res) => res.json(resetUsuarios()));
app.post('/api/usuarios/reset', (req, res) => res.json(resetUsuarios()));

app.listen(PORT, () => {
  console.log(`API corriendo en http://localhost:${PORT}`);
});
