# Integración HU-6 (después de merge HU-3 y HU-4)
En app.js agregar `import programaRouter from './src/routes/programa.routes.js';` y antes de export default agregar `app.use('/programa', programaRouter);`. No sustituir app.js ni relaciones.js de otros integrantes. Los modelos HU6 se registran por importación del router. Confirmar que relaciones.js importa Trabajo y Coautor y sus asociaciones originales. No ejecutar migrate (force:true). El equipo debe revisar y crear únicamente las tres tablas nuevas mediante su procedimiento de despliegue. El arranque index.js ejecuta sync; no arrancar contra Neon sin autorización. No se incluye .env. La variable HU6_PERMITIR_ID_INSEGURO=true habilita exclusivamente pruebas controladas con el contrato x-usuario-id de HU3, no producción. Sustituir usuario() por autenticación real acordada. No habilitar en Vercel público.


## Parche adicional de seguridad
index.js ahora usa sequelize.authenticate() en lugar de sequelize.sync().
El SQL sql/hu6_creacion_no_destructiva.sql crea exclusivamente tablas HU6, requiere aprobación y ejecución por responsable de BD. No ejecutar el migrador global.
Las operaciones privadas seguirán devolviendo 503 hasta disponer de autenticación verificable de HU1. No habilitar HU6_PERMITIR_ID_INSEGURO en una API pública.
