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

// Registrar o guardar usuario con contraseña hasheada
app.post('/api/usuarios', async (req, res) => {
  try {
    const { usuario, password } = req.body;

    if (!usuario || !password) {
      return res.status(400).json({ error: 'Ingresa usuario y contraseña' });
    }

    const usuarios = leerUsuarios();
    const existente = usuarios.find((u) => u.usuario === usuario);

    if (existente) {
      return res.status(200).json({
        mensaje: 'Usuario verificado correctamente',
        usuario: existente.usuario,
        password: '********'
      });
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

// Listar usuarios con contraseña filtrada/enmascarada
app.get('/api/usuarios', (req, res) => {
  const usuariosFiltrados = leerUsuarios().map((u) => ({
    id: u.id,
    usuario: u.usuario,
    password: '********',
    creadoEn: u.creadoEn
  }));
  res.json(usuariosFiltrados);
});

// Eliminar un usuario específico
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

// Resetear todos los usuarios (DELETE y POST /reset)
app.delete('/api/usuarios', (req, res) => {
  res.json(ejecutarResetUsuarios());
});

app.post('/api/usuarios/reset', (req, res) => {
  res.json(ejecutarResetUsuarios());
});

app.listen(PORT, () => {
  console.log(`API corriendo en http://localhost:${PORT}`);
});