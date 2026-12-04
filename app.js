import express from 'express'
import bodyParser from 'body-parser';
import cors from 'cors';
import edicionesRouter from './src/routes/ediciones.js'; // <-- Importamos el router

// HU-1 — Cuenta y acceso
import usuariosRouter from './src/routes/usuarios.routes.js'
import invitacionesRouter from './src/routes/invitaciones.routes.js'
import recuperacionRouter from './src/routes/recuperacion.routes.js'

// HU-3: ENVIO TRABAJOS
import trabajosRouter from './src/routes/trabajos.routes.js'

const app = express();
app.use(bodyParser.json());
app.use(cors());

app.get('/', (req, resp) => {
  return resp.json({ message: "HEALTHY", code: 200 })
})

// HU-1
app.use('/usuarios', usuariosRouter);
app.use('/invitaciones', invitacionesRouter);
app.use('/recuperacion', recuperacionRouter);

// HU-2
app.use('/ediciones', edicionesRouter); // <-- Registramos el router

//HU-3
app.use('/trabajos', trabajosRouter);

export default app;