import express from 'express'
import bodyParser from 'body-parser';
import cors from 'cors';
import edicionesRouter from './src/routes/ediciones.js'; // <-- Importamos el router

const app = express();
app.use(bodyParser.json());
app.use(cors());

app.get('/', (req, resp) => {
  return resp.json({ message: "HEALTHY", code: 200 })
})

// HU-1 a HU-6: cada integrante importa su router arriba y lo registra aquí.
app.use('/ediciones', edicionesRouter); // <-- Registramos el router

export default app;