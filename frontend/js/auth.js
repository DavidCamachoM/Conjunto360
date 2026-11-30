const API_BASE = 'http://localhost:3000/api';
const API_URL = `${API_BASE}/usuarios`;

// ---------- Funciones auxiliares (también usables desde la consola) ----------
async function resetearUsuariosAPI() {
  const respuesta = await fetch(`${API_URL}/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  const data = await respuesta.json();
  localStorage.removeItem('usuarioConjunto360');
  localStorage.removeItem('rolConjunto360');
  return data;
}

async function borrarUsuarioAPI(usuario) {
  const respuesta = await fetch(`${API_URL}/${encodeURIComponent(usuario)}`, {
    method: 'DELETE'
  });
  return await respuesta.json();
}

async function listarUsuariosAPI() {
  const respuesta = await fetch(API_URL);
  return await respuesta.json();
}

window.resetearUsuariosAPI = resetearUsuariosAPI;
window.borrarUsuarioAPI = borrarUsuarioAPI;
window.listarUsuariosAPI = listarUsuariosAPI;

// ---------- Formulario de acceso (index.html) ----------
document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form');
  if (!form) return;

  const estado = document.createElement('p');
  estado.id = 'estado-auth';
  estado.setAttribute('role', 'status');
  estado.setAttribute('aria-live', 'polite');
  form.appendChild(estado);

  // Botón "Registrarme" (se agrega junto al botón de iniciar sesión)
  const botonRegistro = document.createElement('button');
  botonRegistro.type = 'button';
  botonRegistro.id = 'btn-registro';
  botonRegistro.textContent = 'Registrarme';
  botonRegistro.className = 'btn w';
  botonRegistro.style.cssText = 'padding:1rem;font-size:1.125rem;margin-top:.75rem;background:#fff;color:#4338ca;border:2px solid #4338ca;box-shadow:none';
  const botonLogin = form.querySelector('button[type="submit"]');
  if (botonLogin) botonLogin.insertAdjacentElement('afterend', botonRegistro);
  else form.appendChild(botonRegistro);

  function leerCampos() {
    const inputUsuario =
      form.querySelector('#usuario') ||
      form.querySelector('input[name="usuario"]') ||
      form.querySelector('input[type="text"]');
    const inputPassword =
      form.querySelector('#password') ||
      form.querySelector('input[name="password"]') ||
      form.querySelector('input[type="password"]');
    return {
      usuario: inputUsuario ? inputUsuario.value.trim() : '',
      password: inputPassword ? inputPassword.value : ''
    };
  }

  async function enviar(ruta) {
    const { usuario, password } = leerCampos();
    if (!usuario || !password) {
      estado.textContent = 'Completa usuario y contraseña.';
      return null;
    }
    try {
      const respuesta = await fetch(`${API_BASE}${ruta}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password })
      });
      const data = await respuesta.json();
      if (!respuesta.ok) {
        estado.textContent = data.error || 'No se pudo completar la acción.';
        return null;
      }
      return data;
    } catch (error) {
      estado.textContent = 'No se pudo conectar con la API en http://localhost:3000.';
      return null;
    }
  }

  // Iniciar sesión: valida contra la base de datos y redirige según el rol
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = await enviar('/login');
    if (!data) return;
    localStorage.setItem('usuarioConjunto360', data.usuario);
    localStorage.setItem('rolConjunto360', data.rol);
    estado.textContent = `${data.mensaje} | Usuario: ${data.usuario} | Rol: ${data.rol}`;
    form.reset();
    window.location.href = data.rol === 'admin' ? 'admin-dashboard.html' : 'residente-inicio.html';
  });

  // Registrarse: crea el usuario en la base de datos y avisa
  botonRegistro.addEventListener('click', async () => {
    const data = await enviar('/usuarios');
    if (!data) return;
    estado.textContent = `${data.mensaje} | Usuario: ${data.usuario} | Contraseña: ${data.password}. Ahora inicia sesión.`;
    form.reset();
  });
});
