# Conjunto360

Plataforma web para la gestión de conjuntos residenciales, con un portal para **residentes** y un módulo de **administración**.

## Tecnologías

- **Frontend:** HTML5, CSS3 y JavaScript (versión móvil y escritorio)
- **Backend:** Node.js + Express (API REST)
- **Almacenamiento:** archivo JSON (`usuarios.json`), creado automáticamente
- **Seguridad:** contraseñas cifradas con bcrypt (nunca se guardan en texto plano)

## Estructura

```
/
├── README.md
├── Conjunto360-main/             Frontend (HTML5 + CSS3 + JavaScript)
│   ├── index.html                Acceso (iniciar sesión)
│   ├── residente-inicio.html     Portal del residente
│   ├── residente-noticias.html
│   ├── residente-pagos.html
│   ├── residente-parqueadero.html
│   ├── residente-pqrs.html
│   ├── residente-reservas.html
│   ├── admin-dashboard.html      Módulo de administración
│   ├── admin-residentes.html
│   ├── admin-reservas.html
│   ├── admin-pqrs.html
│   ├── admin-parqueadero.html
│   ├── admin-finanzas.html
│   ├── styles.css
│   ├── logo.svg
│   └── js/auth.js                Comunicación con el API
└── api-conjunto360/              Backend (API REST)
    ├── server.js
    ├── package.json
    └── usuarios.json             Se crea al usar el API por primera vez
```

## Requisitos

- Node.js 18 o superior
- npm

## Cómo ejecutarlo

1. **Backend** (puerto 3000):

   ```bash
   cd api-conjunto360
   npm install
   npm start
   ```

   Se muestra `API corriendo en http://localhost:3000`.

2. **Frontend:** abrir `Conjunto360-main/index.html` en el navegador (o con la extensión *Live Server* de VS Code).

3. En la pantalla de acceso, escribir un usuario (por ejemplo `Apto 101`) y una contraseña, y pulsar **Iniciar Sesión**. Si el usuario no existe, se crea y se guarda con la contraseña cifrada; después se abre el portal del residente.

> **Demo del frontend en GitHub Pages:** https://davidcamachom.github.io/Conjunto360/
> Solo muestra las páginas; para guardar usuarios el API debe estar corriendo en local, en `http://localhost:3000`.

Los enlaces **Residente Demo** y **Admin Demo** de la pantalla de acceso solo navegan a las páginas, sin usar el API.

## API REST

Base: `http://localhost:3000/api`

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| POST | `/usuarios` | Registra un usuario con la contraseña cifrada. Si el usuario ya existe, responde que fue verificado | 201, 200, 400, 500 |
| GET | `/usuarios` | Lista los usuarios (la contraseña se muestra enmascarada) | 200 |
| DELETE | `/usuarios/:usuario` | Elimina un usuario | 200, 404 |
| DELETE | `/usuarios` | Elimina todos los usuarios | 200 |
| POST | `/usuarios/reset` | Equivalente a `DELETE /usuarios` | 200 |

Significado de los códigos: `200` OK · `201` usuario creado · `400` faltan usuario o contraseña · `404` usuario no encontrado · `500` error del servidor.

### Ejemplos

Registrar un usuario:

```bash
curl -X POST http://localhost:3000/api/usuarios \
  -H "Content-Type: application/json" \
  -d '{"usuario":"Apto 101","password":"abc123"}'
```

Respuesta (`201`):

```json
{ "mensaje": "Usuario guardado correctamente", "usuario": "Apto 101", "password": "********" }
```

Listar usuarios:

```bash
curl http://localhost:3000/api/usuarios
```

Eliminar un usuario:

```bash
curl -X DELETE "http://localhost:3000/api/usuarios/Apto%20101"
```

## Almacenamiento de datos

Los usuarios se guardan en `api-conjunto360/usuarios.json`, como una lista de objetos:

| Campo | Tipo | Notas |
|---|---|---|
| id | número | Identificador (marca de tiempo de creación) |
| usuario | texto | Nombre de usuario, único |
| passwordHash | texto | Hash bcrypt de la contraseña |
| creadoEn | texto | Fecha de creación (ISO 8601) |

## Flujo de trabajo (Git)

| Rama | Uso |
|---|---|
| `main` | Versión estable |
| `desarrollo` | Desarrollo del equipo |
| `errores` | Corrección de fallos |

Los cambios se integran a `main` mediante Pull Request.

## Equipo

Grupo [X]

- [Nombre 1]
- [Nombre 2]
- [Nombre 3]
- [Nombre 4]
