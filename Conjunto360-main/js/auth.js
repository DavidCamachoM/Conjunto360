const API_URL = 'http://localhost:3000/api/usuarios';

async function resetearUsuariosAPI() {
  const respuesta = await fetch(`${API_URL}/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  const data = await respuesta.json();
  localStorage.removeItem('usuarioConjunto360');
  return data;
}

async function borrarUsuarioAPI(usuario) {
  const respuesta = await fetch(`${API_URL}/${encodeURIComponent(usuario)}`, {
    method: 'DELETE'
  });
  return await respuesta.json();
}

window.resetearUsuariosAPI = resetearUsuariosAPI;
window.borrarUsuarioAPI = borrarUsuarioAPI;

document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form');
  if (!form) return;

  let estado = document.getElementById('estado-auth');
  if (!estado) {
    estado = document.createElement('p');
    estado.id = 'estado-auth';
    estado.style.marginTop = '0.75rem';
    estado.style.fontSize = '0.9rem';
    form.appendChild(estado);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const inputUsuario =
      form.querySelector('#usuario') ||
      form.querySelector('input[name="usuario"]') ||
      form.querySelector('input[type="text"]');

    const inputPassword =
      form.querySelector('#password') ||
      form.querySelector('input[name="password"]') ||
      form.querySelector('input[type="password"]');

    const usuario = inputUsuario ? inputUsuario.value.trim() : '';
    const password = inputPassword ? inputPassword.value : '';

    if (!usuario || !password) {
      estado.textContent = 'Completa usuario y contraseña.';
      return;
    }

    try {
      const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usuario, password })
      });

      const data = await respuesta.json();

      if (!respuesta.ok) {
        estado.textContent = data.error || 'No se pudo guardar.';
        return;
      }

      localStorage.setItem('usuarioConjunto360', data.usuario);
      estado.textContent = `${data.mensaje} | Usuario: ${data.usuario} | Contraseña: ${data.password}`;
      form.reset();

      window.location.href = 'residente-inicio.html';
    } catch (error) {
      estado.textContent = 'No se pudo conectar con la API en http://localhost:3000.';
    }
  });
});