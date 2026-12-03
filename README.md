# Congreso Académico Estudiantil — API REST

API del proyecto final de **Programación Web (2026-2), Universidad de Lima**.
Atiende al aplicativo web (repositorio `congreso-academico`) y guarda los datos en PostgreSQL.

| Pieza | Tecnología | Despliegue |
|---|---|---|
| API REST | Node.js + Express 5 | Vercel (Function) |
| Acceso a datos | Sequelize 6 (modelos, asociaciones y patrón Repository) | — |
| Base de datos | PostgreSQL | Neon, creado desde Vercel → Storage |

## Estructura (patrón del curso)

```
app.js                  Express: middlewares y routers
index.js                sincroniza la BD y levanta el servidor (local)
src/
  config/database.js    conexión Sequelize; lee DATABASE_URL
  models/               un archivo por entidad + relaciones.js (asociaciones)
  repositories/         RepositoryBase.js + un repositorio por entidad (único acceso a datos)
  services/             reglas de negocio y validaciones del servidor
  controllers/          reciben la petición y arman la respuesta HTTP
  routes/               verbos y rutas de cada recurso
  utils/                validaciones, cifrado de contraseñas, errores
  data/
    semilla/            datos semilla de la primera entrega (JSON)
    migrate.js          crea las tablas y carga los datos (npm run migrate)
    generar-sql.js      genera sql/inserts.sql (npm run sql)
  tests/                archivos .http para probar cada recurso
sql/inserts.sql         tablas + datos, para pegar en el SQL Editor de Neon
```

Reglas: los controladores no acceden a la base de datos (lo hacen los repositorios),
las validaciones se repiten en el servidor, las contraseñas se guardan cifradas (scrypt)
y la cadena de conexión **nunca** se sube al repositorio.

## Ejecutar en local

1. `npm install`
2. Copia `.env.example` como `.env` y pega la cadena `DATABASE_URL` de Neon.
3. `npm run migrate` → crea las tablas y carga los datos semilla.
4. `npm run dev` → API en `http://localhost:3005`.
5. Prueba con los archivos de `src/tests/` (extensión REST Client de VS Code).

> En una PC de la universidad, si no conecta: abre Neon → SQL Editor, pega `sql/inserts.sql` y ejecuta **Run**.

## Despliegue en Vercel

1. Vercel → **Add New → Project** → importar este repositorio (Vercel detecta Express).
2. **Environment Variables**: `DATABASE_URL` = cadena de Neon.
3. **Deploy**. Cada `git push` a `main` vuelve a desplegar.

## Endpoints

### HU-1 — Cuenta y acceso

| Verbo | Ruta | Descripción | Respuestas |
|---|---|---|---|
| POST | `/usuarios` | Registro de participante (autor, revisor o ambos) | 201 · 400 · 409 |
| POST | `/usuarios/login` | Inicio de sesión (bloqueo temporal tras 5 intentos) | 200 · 400 · 401 · 403 · 429 |
| GET | `/usuarios?rol=revisor` | Listado de usuarios con sus líneas de interés | 200 |
| GET | `/usuarios/existe?correo=` | ¿El correo ya está registrado? | 200 |
| GET | `/usuarios/:id` | Datos de la cuenta | 200 · 404 |
| PUT | `/usuarios/:id` | Editar cuenta y líneas de interés | 200 · 400 · 404 |
| PATCH | `/usuarios/:id/contrasena` | Cambio de contraseña | 200 · 400 · 404 |
| GET | `/invitaciones/:codigo` | Validar invitación del comité | 200 · 404 · 409 · 410 |
| POST | `/invitaciones/:codigo/registro` | Registro del comité por invitación | 201 · 400 · 409 |
| POST | `/recuperacion` | Generar enlace de recuperación | 200 |
| GET | `/recuperacion/:token` | Verificar enlace | 200 · 404 |
| PUT | `/recuperacion/:token` | Guardar nueva contraseña | 200 · 400 · 404 |

Errores: `{ "success": false, "codigo": "CORREO_DUPLICADO", "message": "…", "errores": { campo: mensaje } }`

### HU-5 — Revisión y dictamen

| Verbo | Ruta | Descripción | Respuestas |
|---|---|---|---|
| GET | `/evaluaciones?revisorId=&trabajoId=&estado=` | Lista evaluaciones (bandeja del revisor y consolidado del comité) | 200 · 400 |
| GET | `/evaluaciones/:revisionId` | Una evaluación, con el promedio ponderado | 200 · 404 |
| PUT | `/evaluaciones/:revisionId` | Guarda el borrador (puntajes parciales permitidos) | 200 · 400 · 403 · 409 |
| POST | `/evaluaciones/:revisionId/enviar` | Envío definitivo (valida los 4 criterios, recomendación y comentarios) | 201 · 400 · 403 · 409 |
| GET | `/decisiones/:trabajoId` | Decisión final del comité | 200 · 404 |
| PUT | `/decisiones/:trabajoId` | Guarda la decisión sin publicar | 200 · 400 · 409 |
| POST | `/decisiones/:trabajoId/publicar` | Publica la decisión (no se puede deshacer) | 201 · 400 · 409 |

### HU-2, HU-3, HU-4 y HU-6
_Cada integrante agrega aquí la tabla de sus endpoints._

## Cómo agregar tu historia (HU-2 a HU-6)

1. `git checkout main && git pull` y crea tu rama: `git checkout -b hu-X-nombre`.
2. **Modelos**: un archivo por entidad en `src/models/` (con `tableName`), e impórtalos en `relaciones.js` con sus `hasMany` / `belongsTo`.
3. **Repositorio**: `new RepositoryBase(TuModelo)`; sobrescribe `findAll`/`findOne` si necesitas `include`.
4. **Servicio** (reglas y validaciones) → **controlador** → **router**, y regístralo en `app.js`.
5. **Datos semilla**: copia tu JSON a `src/data/semilla/` y agrega tu `bulkCreate` en `migrate.js` (respetando el orden de dependencias).
6. **Pruebas**: tu archivo `.http` en `src/tests/`.
7. Commits pequeños con mensajes claros y PR a `main`, revisado por otro integrante.

Orden de integración: HU-1 → HU-2 → HU-3 → HU-4 → HU-5 → HU-6.

## Equipo — Grupo 5

| Historia | Integrante |
|---|---|
| HU-1 — Cuenta y acceso | Alexis Matos Abisrror |
| HU-2 — Configuración de la edición | Adriano Fernando Madrid Ibarra |
| HU-3 — Envío de trabajos | John (completar apellidos) |
| HU-4 — Asignación de revisiones | Mathias (completar apellidos) |
| HU-5 — Revisión y dictamen | Leonel (completar apellidos) |
| HU-6 — Programa del congreso | Mariana Martínez (completar apellidos) |
