const express = require('express');
const bcrypt = require('bcrypt');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'usuarios.json');

app.use(cors());
app.use(express.json());

function leerUsuarios() {
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([], null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function guardarUsuarios(usuarios) {
  fs.writeFileSync(DB_FILE, JSON.stringify(usuarios, null, 2));
}

function ejecutarResetUsuarios() {
  guardarUsuarios([]);
  return {
    mensaje: 'API reseteada: todos los usuarios guardados fueron eliminados',
    usuarios: []
  };
}

// Guardar usuario con contraseña hasheada y respuesta filtrada
app.post('/api/usuarios', async (req, res) => {
  try {
    const { usuario, password } = req.body;

    if (!usuario || !password) {
      return res.status(400).json({ error: 'Ingresa usuario y contraseña' });
    }

    const usuarios = leerUsuarios();
    if (usuarios.some((u) => u.usuario === usuario)) {
      return res.status(409).json({ error: 'El usuario ya está registrado' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const nuevoUsuario = {
      id: Date.now(),
      usuario,
      passwordHash,
      creadoEn: new Date().toISOString()
    };

    usuarios.push(nuevoUsuario);
    guardarUsuarios(usuarios);

    return res.status(201).json({
      mensaje: 'Usuario guardado correctamente',
      usuario: nuevoUsuario.usuario,
      password: '********'
    });
  } catch (error) {
    return res.status(500).json({ error: 'Error al guardar el usuario' });
  }
});

// Consultar usuarios sin mostrar contraseñas reales
app.get('/api/usuarios', (req, res) => {
  const usuariosFiltrados = leerUsuarios().map((u) => ({
    id: u.id,
    usuario: u.usuario,
    password: '********',
    creadoEn: u.creadoEn
  }));

  res.json(usuariosFiltrados);
});

// Borrar un usuario específico por nombre
app.delete('/api/usuarios/:usuario', (req, res) => {
  const usuarioObjetivo = req.params.usuario;
  const usuarios = leerUsuarios();
  const filtrados = usuarios.filter((u) => u.usuario !== usuarioObjetivo);

  if (filtrados.length === usuarios.length) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  guardarUsuarios(filtrados);
  res.json({ mensaje: `Usuario "${usuarioObjetivo}" eliminado` });
});

// API Reset: borrar todos los usuarios guardados (DELETE y POST)
app.delete('/api/usuarios', (req, res) => {
  res.json(ejecutarResetUsuarios());
});

app.post('/api/usuarios/reset', (req, res) => {
  res.json(ejecutarResetUsuarios());
});

app.listen(PORT, () => {
  console.log(`API corriendo en http://localhost:${PORT}`);
});