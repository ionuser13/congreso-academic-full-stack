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
2. Copia `.env.example` como `.env` y reemplaza `DATABASE_URL` con la cadena de conexión de Neon.
3. Solo si la base está vacía y es desechable: `npm run migrate` crea las tablas y carga datos semilla.
4. `npm run dev` → API en `http://localhost:3005`.
5. Comprueba `http://localhost:3005/health` para verificar también la conexión a PostgreSQL.

> **Cuidado:** `npm run migrate` ejecuta `sequelize.sync({ force: true })`; elimina y vuelve a crear las tablas. No lo ejecutes contra una base con datos que quieras conservar. Además, `sql/inserts.sql` no representa actualmente todo el esquema de la aplicación; no lo uses como instalación completa de una base vacía.

## Despliegue en Vercel

La aplicación Express exportada desde el `app.js` de la raíz es la entrada que Vercel detecta y ejecuta como una Function. No hace falta agregar `vercel.json` ni desplegar `index.js`: ese archivo es el servidor para ejecución local y llama a `app.listen()`.

1. **Prepara Neon.**
   - Usa la base de datos correcta para el entorno (producción o pruebas) y conserva su cadena de conexión.
   - Asegúrate de que el esquema y los datos necesarios existan **antes** de probar las rutas. Vercel no ejecuta `npm run migrate` automáticamente.
   - Para una base existente a la que solo le falten las claves foráneas de HU-3, ejecuta `sql/relaciones-trabajos.sql` en Neon → **SQL Editor**. Requiere que ya existan las tablas indicadas en el encabezado del archivo; si quedan referencias a IDs inexistentes, corrige esas filas primero.
2. **Importa el repositorio.** En Vercel, **Add New → Project**, importa `ionuser13/congreso-academic-full-stack` y selecciona la rama que quieras desplegar.
3. **Revisa la configuración del proyecto.**
   - Framework Preset: Express (o la detección automática).
   - Root Directory: `.` si el proyecto está en la raíz del repositorio.
   - No configures un Output Directory ni un Build Command personalizado; Vercel puede instalar las dependencias desde `package.json`.
   - Usa Node.js 20.12 o posterior, según `engines` en `package.json`.
4. **Configura la variable de entorno.** En **Settings → Environment Variables**, agrega `DATABASE_URL` con la cadena de Neon. Selecciona **Production** y también **Preview** si usarás despliegues de prueba; agrega **Development** solo si vas a usar `vercel dev`. No pegues la URL en el código, en Git ni en el frontend.
5. **Despliega.** Pulsa **Deploy**. Al cambiar una variable de entorno, vuelve a desplegar para que el nuevo deployment la reciba. Los `push` a la rama conectada generan deployments automáticamente.
6. **Verifica la API.** Con la URL asignada por Vercel, prueba:
   - `GET https://<tu-dominio>/` → confirma que la aplicación responde; **no** comprueba la base de datos.
   - `GET https://<tu-dominio>/health` → debe devolver `200` y `{"status":"ok","database":"connected"}`. Si devuelve `503`, revisa `DATABASE_URL`, la conectividad de Neon y los Runtime Logs en Vercel.
   - Luego prueba una ruta real, por ejemplo `GET https://<tu-dominio>/ediciones`, y las rutas de `/usuarios` o `/trabajos` según corresponda.
7. **Conecta el frontend.** Configura en el proyecto frontend su variable pública de URL base para que apunte al dominio de esta API (no a `localhost`). El nombre exacto depende de cómo el frontend lea su configuración. Vuelve a desplegar el frontend después de cambiarla.

Según la [guía oficial de Express en Vercel](https://vercel.com/docs/frameworks/backend/express), la aplicación se despliega como una Vercel Function. Por eso, que Vercel muestre el deployment como **Ready** o que `/` responda no garantiza que la base de datos esté conectada; usa `/health` para distinguirlo.

### Problemas frecuentes en Vercel

| Síntoma | Qué revisar |
|---|---|
| `/` funciona, pero las rutas de datos fallan | Prueba `/health`; revisa `DATABASE_URL`, que las tablas existan y los Runtime Logs. |
| `DATABASE_URL` aparece como indefinida | Está agregada al entorno equivocado (Production/Preview) o falta un nuevo deployment. |
| Error de relación/tabla inexistente | El esquema no se crea al desplegar. Aplica la migración adecuada en Neon; no uses `npm run migrate` en una base con datos que quieras conservar. |
| El frontend da error de red | Verifica que use el dominio HTTPS de la API desplegada, la ruta correcta y no una URL local. |
| Vercel no detecta Express | Confirma que `app.js` y `package.json` estén en el Root Directory del proyecto y que `app.js` exporte la aplicación Express. |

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

### HU-2, HU-3 y HU-4
_Cada integrante agrega aquí la tabla de sus endpoints._

### HU-6 — Programa del congreso

| Verbo | Ruta | Descripción | Respuestas habituales |
|---|---|---|---|
| GET | `/programa/:edicionId` | Consultar comité | 200 · 401 · 403 · 404 |
| GET | `/programa/:edicionId/publico` | Consultar programa público (fecha, ejeId, sala) | 200 · 404 |
| GET | `/programa/:edicionId/mi-presentacion` | Consultar presentación personal | 200 · 401 · 403 · 404 |
| POST | `/programa/:edicionId/sesiones` | Crear sesión | 201 · 400 · 401 · 403 · 409 |
| PUT | `/programa/:edicionId/sesiones/:sesionId` | Editar sesión | 200 · 400 · 401 · 403 · 404 · 409 |
| DELETE | `/programa/:edicionId/sesiones/:sesionId` | Eliminar sesión | 200 · 401 · 403 · 404 |
| PUT | `/programa/:edicionId/sesiones/:sesionId/trabajos` | Asignar o reordenar (trabajoIds, ordenAnterior) | 200 · 400 · 401 · 403 · 404 · 409 |
| POST | `/programa/:edicionId/publicar` | Publicar programa | 200 · 401 · 403 · 404 · 409 |

Las rutas privadas actuales usan `x-usuario-id`; esta identificación no equivale a autenticación segura. Las 4 sesiones semilla vienen publicadas; el trabajo 9, el único aceptado, está asignado a la sesión del eje 103. Las asignaciones requieren dictámenes aceptados y publicados.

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
