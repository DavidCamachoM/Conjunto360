# Conjunto360

Plataforma web para la gestión de conjuntos residenciales, con un portal para **residentes** y un módulo de **administración**.

## Estructura

```
Conjunto360/
├── frontend/          Páginas HTML5 + CSS3 + JavaScript
│   ├── index.html     Acceso (iniciar sesión / registrarse)
│   ├── residente-*.html   inicio, noticias, pagos, parqueadero, pqrs, reservas
│   ├── admin-*.html       dashboard, residentes, reservas, pqrs, parqueadero, finanzas
│   ├── styles.css
│   └── js/auth.js     Comunicación con el API
└── backend/           API REST (Node.js + Express + SQLite)
    ├── server.js
    └── package.json
```

## Requisitos

- Node.js 18 o superior (probado con Node 22)
- npm

## Cómo ejecutarlo

1. **Backend** (puerto 3000):
   ```bash
   cd backend
   npm install
   npm start
   ```
   Se muestra `API corriendo en http://localhost:3000`. La base de datos SQLite (`backend/conjunto360.db`) se crea automáticamente.

2. **Frontend**: abrir `frontend/index.html` en el navegador (o con la extensión *Live Server* de VS Code).

> Demo del frontend en GitHub Pages: https://davidcamachom.github.io/Conjunto360/ (solo muestra las páginas; para iniciar sesión o registrarse el API debe estar corriendo en local, en `http://localhost:3000`).

### Usuarios de prueba

- Administrador: usuario `admin`, contraseña `admin123` (se crea automáticamente).
- Residente: usar el botón **Registrarme** para crear uno y luego **Iniciar sesión**.
- Los botones "Residente Demo" y "Admin Demo" de la pantalla de acceso solo navegan, sin usar el API.

## API REST

Base: `http://localhost:3000/api`

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| POST | `/usuarios` | Registra un usuario (contraseña cifrada con bcrypt) | 201, 400, 409 |
| POST | `/login` | Valida usuario y contraseña; devuelve el rol | 200, 400, 401 |
| GET | `/usuarios` | Lista los usuarios (sin mostrar contraseñas) | 200 |
| DELETE | `/usuarios/:usuario` | Elimina un usuario | 200, 404 |
| DELETE | `/usuarios` | Elimina todos los usuarios | 200 |
| POST | `/usuarios/reset` | Igual que el anterior | 200 |

Ejemplo:

```bash
curl -X POST http://localhost:3000/api/usuarios \
  -H "Content-Type: application/json" \
  -d '{"usuario":"Apto 101","password":"abc123"}'
```

## Base de datos

SQLite (archivo `backend/conjunto360.db`), tabla `usuarios`:

| Campo | Tipo | Notas |
|---|---|---|
| id | INTEGER | clave primaria, autoincremental |
| usuario | TEXT | único |
| password_hash | TEXT | hash bcrypt, nunca texto plano |
| rol | TEXT | `residente` (por defecto) o `admin` |
| creado_en | TEXT | fecha de creación |

## Flujo de trabajo (Git)

- `main`: versión estable.
- `desarollo`: desarrollo del equipo.
- `errores`: corrección de fallos.
- Los cambios se integran a `main` mediante Pull Request.

## Equipo

Grupo [X]: [nombre 1], [nombre 2], [nombre 3], [nombre 4]
