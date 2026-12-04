import express from 'express'
import bodyParser from 'body-parser';
import cors from 'cors';
import sequelize from './src/config/database.js';
import edicionesRouter from './src/routes/ediciones.js'; // <-- Importamos el router

// HU-1 — Cuenta y acceso
import usuariosRouter from './src/routes/usuarios.routes.js'
import invitacionesRouter from './src/routes/invitaciones.routes.js'
import recuperacionRouter from './src/routes/recuperacion.routes.js'

// HU-3: ENVIO TRABAJOS
import trabajosRouter from './src/routes/trabajos.routes.js'
// HU-4 — Asignación de revisiones
import revisionesRouter from './src/routes/revisiones.routes.js'

// HU-5 — Revisión y dictamen
import evaluacionesRouter from './src/routes/evaluaciones.routes.js'
import decisionesRouter from './src/routes/decisiones.routes.js'

// HU-6 - Programa del congreso
import programaRouter from './src/routes/programa.routes.js'

const app = express();
app.use(bodyParser.json());
app.use(cors());

app.get('/', (req, resp) => {
  return resp.json({ message: "HEALTHY", code: 200 })
})

app.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate();
    return res.status(200).json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Health check: no se pudo conectar a la base de datos:', error);
    return res.status(503).json({ status: 'error', database: 'disconnected' });
  }
});

// HU-1
app.use('/usuarios', usuariosRouter);
app.use('/invitaciones', invitacionesRouter);
app.use('/recuperacion', recuperacionRouter);

// HU-2
app.use('/ediciones', edicionesRouter); // <-- Registramos el router

//HU-3
app.use('/trabajos', trabajosRouter);
// HU-4
app.use('/revisiones', revisionesRouter);

// HU-5
app.use('/evaluaciones', evaluacionesRouter);
app.use('/decisiones', decisionesRouter);

// HU-6 - Programa del congreso
app.use('/programa', programaRouter);
export default app;