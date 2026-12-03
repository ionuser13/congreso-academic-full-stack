export const edicionInicial = {
  nombre: 'VIII Congreso Académico Estudiantil',
  año: 2026,
  sede: 'Auditorio Central, Universidad de Lima',
  descripcion:
    'Espacio académico para la presentación y discusión de investigaciones estudiantiles en tecnología, ingeniería, gestión y ciencias sociales.',
  estado: 'recepcion_abierta',
  estadoEtiqueta: 'Recepción abierta',
  fechaCierreRecepcion: '2026-09-30T23:59',
};

export const ejesTematicosIniciales = [
  {
    nombre: 'Ingeniería de Software y Sistemas',
    descripcion: 'Arquitectura, calidad de software, sistemas distribuidos y transformación digital.',
    responsable: 'Dr. Carlos Mendoza',
    trabajosAsociados: 6,
  },
  {
    nombre: 'Inteligencia Artificial y Ciencia de Datos',
    descripcion: 'Aprendizaje automático, procesamiento de lenguaje, visión por computadora y analítica.',
    responsable: 'Dra. Ana Salazar',
    trabajosAsociados: 5,
  },
  {
    nombre: 'Gestión de Operaciones y Transformación Empresarial',
    descripcion: 'Optimización de procesos, logística, modelos de negocio y gobierno TI.',
    responsable: 'Mg. Luis Paredes',
    trabajosAsociados: 3,
  },
];

export const tiposTrabajoIniciales = [
  {
    nombre: 'Artículo completo',
    extensionMaxima: 10,
    unidadExtension: 'páginas',
    formatoEsperado: 'PDF (plantilla IEEE)',
    admiteCoautores: true,
    maxCoautores: 4,
  },
  {
    nombre: 'Resumen extendido',
    extensionMaxima: 4,
    unidadExtension: 'páginas',
    formatoEsperado: 'PDF',
    admiteCoautores: true,
    maxCoautores: 3,
  },
  {
    nombre: 'Póster científico',
    extensionMaxima: 1,
    unidadExtension: 'lámina A1',
    formatoEsperado: 'PDF / PNG alta resolución',
    admiteCoautores: true,
    maxCoautores: 3,
  },
];

export const fechasLimiteIniciales = [
  {
    claveEtapa: 'recepcion',
    etapa: 'Cierre de recepción de trabajos',
    fecha: '2026-09-30',
    hora: '23:59',
    color: '#2563eb',
  },
  {
    claveEtapa: 'revision',
    etapa: 'Cierre de evaluación y revisión',
    fecha: '2026-10-20',
    hora: '23:59',
    color: '#d97706',
  },
  {
    claveEtapa: 'resultados',
    etapa: 'Publicación de resultados',
    fecha: '2026-10-30',
    hora: '18:00',
    color: '#16a34a',
  },
];

export const criteriosEvaluacionIniciales = [
  {
    nombre: 'Originalidad y aporte',
    descripcion: 'Novedad del enfoque o problema abordado frente a trabajos previos.',
    pesoPorcentaje: 30,
  },
  {
    nombre: 'Rigurosidad metodológica',
    descripcion: 'Solidez del método, diseño experimental, análisis o validación.',
    pesoPorcentaje: 35,
  },
  {
    nombre: 'Claridad y redacción',
    descripcion: 'Estructura lógica, precisión técnica y calidad de presentación.',
    pesoPorcentaje: 20,
  },
  {
    nombre: 'Pertinencia al eje temático',
    descripcion: 'Alineación con los objetivos y alcance del eje seleccionado.',
    pesoPorcentaje: 15,
  },
];