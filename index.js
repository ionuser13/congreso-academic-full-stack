
import app from './app.js';
import sequelize from './src/config/database.js';
import './src/models/relaciones.js';

async function main() {
  try {
    // Comprobar la conexión sin modificar las tablas existentes.
    await sequelize.sync({ force: false });

    console.log('Base de datos sincronizada.');

    const PORT = process.env.PORT || 3005;

    app.listen(PORT, () => {
      console.log('Aplicación ejecutándose en el puerto ' + PORT);
    });
  } catch (error) {
    console.error('Error al iniciar el backend:', error);
    process.exitCode = 1;
  }
}

main();
