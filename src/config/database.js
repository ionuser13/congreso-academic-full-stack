import Sequelize from 'sequelize'
import pg from 'pg'

// En la PC: se lee el archivo .env (que NO se sube a GitHub).
// En Vercel: no hay .env; la variable se configura en Environment Variables.
try {
  process.loadEnvFile();
} catch {
  // Sin archivo .env: se usa la variable de entorno del sistema.
}

const url = process.env.DATABASE_URL || '';

const sequelize = new Sequelize(url, {
  dialect: 'postgres',
  dialectModule: pg,
  logging: false,
  dialectOptions: {
    // Neon exige conexiones cifradas (SSL).
    ssl: { require: true, rejectUnauthorized: false }
  }
});

export default sequelize;
