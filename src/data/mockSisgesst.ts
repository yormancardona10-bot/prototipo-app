// Semilla de datos simulados de SISGESST Mobile.
// Espejo exacto de ../prototipo/src/data/mockSisgesst.ts

import { MESES } from '@/constants/normativa';
import type {
  Actividad,
  CatalogoItem,
  CategoriaPeligro,
  Control,
  Empresa,
  EstadoCelda,
  EstadoEstandar,
  EstadoRequisito,
  EstadoSisgesst,
  Estandar,
  EvaluacionEstandar,
  FilaCronograma,
  Mes,
  Peligro,
  Proceso,
  RegistroMensual,
  Requisito,
  RequisitoEmpresa,
  Tarea,
  TipoControl,
} from '@/types/sst';

// ---------------------------------------------------------------------------
// Empresas
// ---------------------------------------------------------------------------

export const EMPRESAS_SEMILLA: Empresa[] = [
  {
    id: 'metal',
    nombre: 'Metalmecánica Andina S.A.S.',
    nit: '901.245.870-3',
    ciudad: 'Bogotá D.C.',
    sector: 'Metalmecánica',
    tamano: 'pequena',
    trabajadores: 38,
    actividadEconomica: 'Fabricación de productos metálicos para uso estructural',
    responsableSst: 'Laura Cárdenas',
  },
  {
    id: 'alimentos',
    nombre: 'Alimentos del Valle S.A.S.',
    nit: '890.412.336-7',
    ciudad: 'Cali',
    sector: 'Alimentos y bebidas',
    tamano: 'mediana',
    trabajadores: 120,
    actividadEconomica: 'Procesamiento y empacado de frutas y verduras',
    responsableSst: 'Andrés Salazar',
  },
  {
    id: 'plasticos',
    nombre: 'Plásticos del Caribe S.A.S.',
    nit: '900.778.124-5',
    ciudad: 'Barranquilla',
    sector: 'Plásticos',
    tamano: 'micro',
    trabajadores: 24,
    actividadEconomica: 'Fabricación de envases y perfiles plásticos',
    responsableSst: 'Yolanda Prada',
  },
];

// ---------------------------------------------------------------------------
// Estándares mínimos (Resolución 0312 de 2019)
// Pesos: Planear 25, Hacer 60, Verificar 5, Actuar 10. Total 100.
// ---------------------------------------------------------------------------

export const ESTANDARES_SEMILLA: Estandar[] = [
  { id: 'est-p1', fase: 'planear', codigo: '1.1', nombre: 'Responsable del SG-SST', descripcion: 'Asignación de una persona responsable del SG-SST con funciones, recursos y capacitación.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 1.1' },
  { id: 'est-p2', fase: 'planear', codigo: '1.2', nombre: 'Matriz legal y plan de acción', descripcion: 'Identificación y actualización de la legislación aplicable y plan de acción derivado.', peso: 5, referencia: 'Resolución 0312 de 2019, numeral 1.2' },
  { id: 'est-p3', fase: 'planear', codigo: '1.3', nombre: 'Identificación de peligros y valoración de riesgos', descripcion: 'Metodología GTC-45 aplicada con participación de los trabajadores y controles definidos.', peso: 5, referencia: 'Resolución 0312 de 2019, numeral 1.3' },
  { id: 'est-p4', fase: 'planear', codigo: '1.4', nombre: 'Objetivos y metas del SG-SST', descripcion: 'Objetivos medibles, coherentes con la política y con los riesgos priorizados.', peso: 4, referencia: 'Resolución 0312 de 2019, numeral 1.4' },
  { id: 'est-p5', fase: 'planear', codigo: '1.5', nombre: 'Programa anual de trabajo', descripcion: 'Plan de trabajo con responsables, recursos y fechas para el periodo.', peso: 5, referencia: 'Resolución 0312 de 2019, numeral 1.5' },
  { id: 'est-h1', fase: 'hacer', codigo: '2.1', nombre: 'Política de SST', descripcion: 'Política firmada por la alta dirección, publicada y difundida a todos los trabajadores.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 2.1' },
  { id: 'est-h2', fase: 'hacer', codigo: '2.2', nombre: 'Ejecución del plan de trabajo', descripcion: 'Evidencias de ejecución de las actividades programadas durante el periodo.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 2.2' },
  { id: 'est-h3', fase: 'hacer', codigo: '2.3', nombre: 'Programa de capacitación', descripcion: 'Capacitación y entrenamiento en SST con cobertura y evaluación de aprendizaje.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 2.3' },
  { id: 'est-h4', fase: 'hacer', codigo: '2.4', nombre: 'Exámenes médicos ocupacionales', descripcion: 'Evaluaciones médicas de ingreso, periódicas y de egreso según el riesgo del cargo.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 2.4' },
  { id: 'est-h5', fase: 'hacer', codigo: '2.5', nombre: 'Elementos de protección personal', descripcion: 'Identificación, suministro, reposición y verificación del uso del EPP.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 2.5' },
  { id: 'est-h6', fase: 'hacer', codigo: '2.6', nombre: 'Mantenimiento de instalaciones y equipos', descripcion: 'Programa de mantenimiento preventivo y correctivo con registros.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 2.6' },
  { id: 'est-h7', fase: 'hacer', codigo: '2.7', nombre: 'Plan de emergencias', descripcion: 'Plan de prevención y respuesta ante emergencias, brigada y simulacros.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 2.7' },
  { id: 'est-h8', fase: 'hacer', codigo: '2.8', nombre: 'Gestión de contratistas', descripcion: 'Verificación de afiliación, inducción y control de riesgos de contratistas.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 2.8' },
  { id: 'est-h9', fase: 'hacer', codigo: '2.9', nombre: 'Investigación de accidentes e incidentes', descripcion: 'Investigación, reporte y adopción de acciones frente a eventos laborales.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 2.9' },
  { id: 'est-h10', fase: 'hacer', codigo: '2.10', nombre: 'Vigilancia de la salud', descripcion: 'Seguimiento del ausentismo y de las condiciones de salud de la población trabajadora.', peso: 6, referencia: 'Resolución 0312 de 2019, numeral 2.10' },
  { id: 'est-v1', fase: 'verificar', codigo: '3.1', nombre: 'Medición de indicadores', descripcion: 'Cálculo y análisis de los indicadores del SG-SST con metas definidas.', peso: 2, referencia: 'Resolución 0312 de 2019, numeral 3.1' },
  { id: 'est-v2', fase: 'verificar', codigo: '3.2', nombre: 'Auditoría interna anual', descripcion: 'Auditoría interna del SG-SST con informe y plan de acción.', peso: 1, referencia: 'Resolución 0312 de 2019, numeral 3.2' },
  { id: 'est-v3', fase: 'verificar', codigo: '3.3', nombre: 'Revisión por la alta dirección', descripcion: 'Revisión anual del SG-SST con decisiones y recursos asignados.', peso: 1, referencia: 'Resolución 0312 de 2019, numeral 3.3' },
  { id: 'est-v4', fase: 'verificar', codigo: '3.4', nombre: 'Verificación de acciones correctivas', descripcion: 'Seguimiento y cierre de las acciones preventivas y correctivas.', peso: 1, referencia: 'Resolución 0312 de 2019, numeral 3.4' },
  { id: 'est-a1', fase: 'actuar', codigo: '4.1', nombre: 'Acciones preventivas y correctivas', descripcion: 'Plan de acción derivado de incidentes, auditorías y hallazgos.', peso: 5, referencia: 'Resolución 0312 de 2019, numeral 4.1' },
  { id: 'est-a2', fase: 'actuar', codigo: '4.2', nombre: 'Mejora continua documentada', descripcion: 'Mecanismo documentado de mejora con seguimiento a resultados.', peso: 5, referencia: 'Resolución 0312 de 2019, numeral 4.2' },
];

// ---------------------------------------------------------------------------
// Requisitos legales (40)
// ---------------------------------------------------------------------------

export const REQUISITOS_SEMILLA: Requisito[] = [
  { id: 'rl-01', codigo: 'RL-001', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.8', descripcion: 'Designar el responsable del SG-SST y asignar sus funciones y recursos.', categoria: 'Gestión' },
  { id: 'rl-02', codigo: 'RL-002', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.5', descripcion: 'Política de seguridad y salud en el trabajo firmada y difundida.', categoria: 'Gestión' },
  { id: 'rl-03', codigo: 'RL-003', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.12', descripcion: 'Objetivos y metas del SG-SST definidos y medibles.', categoria: 'Gestión' },
  { id: 'rl-04', codigo: 'RL-004', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.15', descripcion: 'Programa anual de trabajo con responsables y cronograma.', categoria: 'Gestión' },
  { id: 'rl-05', codigo: 'RL-005', norma: 'Resolución 0312 de 2019', articulo: 'Art. 4', descripcion: 'Autoevaluación anual de los estándares mínimos del SG-SST.', categoria: 'Gestión' },
  { id: 'rl-06', codigo: 'RL-006', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.16', descripcion: 'Matriz legal actualizada con la normativa aplicable.', categoria: 'Gestión' },
  { id: 'rl-07', codigo: 'RL-007', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.24', descripcion: 'Identificación de peligros y valoración de riesgos con GTC-45.', categoria: 'Seguridad' },
  { id: 'rl-08', codigo: 'RL-008', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.24', descripcion: 'Plan de prevención, preparación y respuesta ante emergencias.', categoria: 'Emergencias' },
  { id: 'rl-09', codigo: 'RL-009', norma: 'Resolución 2346 de 2007', articulo: 'Art. 4', descripcion: 'Evaluaciones médicas ocupacionales de ingreso y periódicas.', categoria: 'Salud' },
  { id: 'rl-10', codigo: 'RL-010', norma: 'Resolución 2346 de 2007', articulo: 'Art. 11', descripcion: 'Certificado de aptitud laboral vigente por trabajador.', categoria: 'Salud' },
  { id: 'rl-11', codigo: 'RL-011', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.28', descripcion: 'Programa de vigilancia de la salud y seguimiento al ausentismo.', categoria: 'Salud' },
  { id: 'rl-12', codigo: 'RL-012', norma: 'Resolución 0312 de 2019', articulo: 'Art. 4', descripcion: 'Registro y análisis del ausentismo por causa médica.', categoria: 'Salud' },
  { id: 'rl-13', codigo: 'RL-013', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.21', descripcion: 'Programa de capacitación y entrenamiento en SST.', categoria: 'Capacitación' },
  { id: 'rl-14', codigo: 'RL-014', norma: 'Resolución 0312 de 2019', articulo: 'Art. 4', descripcion: 'Inducción y reinducción en SST documentadas.', categoria: 'Capacitación' },
  { id: 'rl-15', codigo: 'RL-015', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.14', descripcion: 'Comité paritario de seguridad y salud o vigía constituido.', categoria: 'Gestión' },
  { id: 'rl-16', codigo: 'RL-016', norma: 'Ley 1562 de 2012', articulo: 'Art. 13', descripcion: 'Funciones y actas del COPASST o vigía de SST.', categoria: 'Gestión' },
  { id: 'rl-17', codigo: 'RL-017', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.31', descripcion: 'Investigación de accidentes e incidentes con plan de acción.', categoria: 'Gestión' },
  { id: 'rl-18', codigo: 'RL-018', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.32', descripcion: 'Reporte de accidentes de trabajo a la ARL y a la autoridad laboral.', categoria: 'Documental' },
  { id: 'rl-19', codigo: 'RL-019', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.34', descripcion: 'Registro de accidentes, incidentes y enfermedades laborales.', categoria: 'Documental' },
  { id: 'rl-20', codigo: 'RL-020', norma: 'Resolución 0312 de 2019', articulo: 'Art. 4', descripcion: 'Plan de acción anual con seguimiento a su ejecución.', categoria: 'Gestión' },
  { id: 'rl-21', codigo: 'RL-021', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.20', descripcion: 'Suministro de elementos de protección personal certificados.', categoria: 'Seguridad' },
  { id: 'rl-22', codigo: 'RL-022', norma: 'Resolución 0312 de 2019', articulo: 'Art. 4', descripcion: 'Matriz de EPP por cargo con registros de entrega.', categoria: 'Seguridad' },
  { id: 'rl-23', codigo: 'RL-023', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.22', descripcion: 'Programa de mantenimiento preventivo de instalaciones y equipos.', categoria: 'Seguridad' },
  { id: 'rl-24', codigo: 'RL-024', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.23', descripcion: 'Evaluación y selección de proveedores con criterios de SST.', categoria: 'Contractual' },
  { id: 'rl-25', codigo: 'RL-025', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.30', descripcion: 'Verificación de afiliación y capacitación de contratistas.', categoria: 'Contractual' },
  { id: 'rl-26', codigo: 'RL-026', norma: 'Resolución 0312 de 2019', articulo: 'Art. 4', descripcion: 'Control de riesgos de contratistas en el centro de trabajo.', categoria: 'Contractual' },
  { id: 'rl-27', codigo: 'RL-027', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.29', descripcion: 'Auditoría anual del SG-SST con informe de resultados.', categoria: 'Gestión' },
  { id: 'rl-28', codigo: 'RL-028', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.31', descripcion: 'Revisión anual del SG-SST por la alta dirección.', categoria: 'Gestión' },
  { id: 'rl-29', codigo: 'RL-029', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.33', descripcion: 'Acciones preventivas y correctivas con responsable y fecha.', categoria: 'Gestión' },
  { id: 'rl-30', codigo: 'RL-030', norma: 'Resolución 0312 de 2019', articulo: 'Art. 4', descripcion: 'Plan de mejora documentado y verificado.', categoria: 'Gestión' },
  { id: 'rl-31', codigo: 'RL-031', norma: 'Ley 1562 de 2012', articulo: 'Art. 14', descripcion: 'Afiliación de todos los trabajadores al sistema de riesgos laborales.', categoria: 'Contractual' },
  { id: 'rl-32', codigo: 'RL-032', norma: 'Decreto 723 de 2013', articulo: 'Art. 6', descripcion: 'Afiliación de contratistas y trabajadores independientes.', categoria: 'Contractual' },
  { id: 'rl-33', codigo: 'RL-033', norma: 'Resolución 2400 de 1979', articulo: 'Art. 11', descripcion: 'Orden y limpieza en áreas de trabajo y vías de circulación.', categoria: 'Seguridad' },
  { id: 'rl-34', codigo: 'RL-034', norma: 'Resolución 2400 de 1979', articulo: 'Art. 200', descripcion: 'Señalización de seguridad y demarcación de áreas.', categoria: 'Seguridad' },
  { id: 'rl-35', codigo: 'RL-035', norma: 'Resolución 2400 de 1979', articulo: 'Art. 176', descripcion: 'Niveles de iluminación adecuados para cada labor.', categoria: 'Higiene' },
  { id: 'rl-36', codigo: 'RL-036', norma: 'Resolución 2400 de 1979', articulo: 'Art. 129', descripcion: 'Control de ruido y ventilación en áreas de producción.', categoria: 'Higiene' },
  { id: 'rl-37', codigo: 'RL-037', norma: 'Resolución 2400 de 1979', articulo: 'Art. 300', descripcion: 'Servicios sanitarios, agua potable y vestieres.', categoria: 'Higiene' },
  { id: 'rl-38', codigo: 'RL-038', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.26', descripcion: 'Brigada de emergencias conformada y capacitada.', categoria: 'Emergencias' },
  { id: 'rl-39', codigo: 'RL-039', norma: 'Resolución 0312 de 2019', articulo: 'Art. 4', descripcion: 'Simulacros de evacuación programados y evaluados.', categoria: 'Emergencias' },
  { id: 'rl-40', codigo: 'RL-040', norma: 'Decreto 1072 de 2015', articulo: 'Art. 2.2.4.6.35', descripcion: 'Conservación y custodia de documentos del SG-SST.', categoria: 'Documental' },
];

// ---------------------------------------------------------------------------
// Procesos, actividades, tareas y peligros (estructura completa)
// ---------------------------------------------------------------------------

interface PeligroSemilla {
  categoria: CategoriaPeligro;
  descripcion: string;
  fuente: string;
  efectos: string;
  nd: number;
  ne: number;
  nc: number;
}

interface ControlSemilla {
  tipo: TipoControl;
  descripcion: string;
}

interface TareaSemilla {
  nombre: string;
  descripcion: string;
  frecuencia: string;
  peligro: PeligroSemilla;
  controles: ControlSemilla[];
}

interface ActividadSemilla {
  nombre: string;
  tareas: TareaSemilla[];
}

interface ProcesoSemilla {
  nombre: string;
  responsable: string;
  tipo: Proceso['tipo'];
  actividades: ActividadSemilla[];
}

const SEMILLAS_POR_EMPRESA: Record<string, ProcesoSemilla[]> = {
  metal: [
    {
      nombre: 'Corte y conformado',
      responsable: 'Jorge Peña',
      tipo: 'misional',
      actividades: [
        {
          nombre: 'Preparación de material',
          tareas: [
            {
              nombre: 'Recepción y marcado de láminas',
              descripcion: 'Descargue, conteo y marcado de láminas de acero de hasta 3 metros.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'ergonomico', descripcion: 'Manipulación manual de cargas', fuente: 'Láminas de acero de 25 a 40 kg', efectos: 'Lumbalgia y lesiones osteomusculares', nd: 2, ne: 4, nc: 25 },
              controles: [{ tipo: 'administrativo', descripcion: 'Uso de mesa de rodillos y rotación de operarios.' }, { tipo: 'epp', descripcion: 'Guantes anticorte y botas de seguridad.' }],
            },
            {
              nombre: 'Corte en guillotina hidráulica',
              descripcion: 'Corte de láminas según orden de producción.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'mecanico', descripcion: 'Atrapamiento de manos en la cuchilla', fuente: 'Guillotina hidráulica sin guarda frontal', efectos: 'Amputación o fractura de dedos', nd: 6, ne: 3, nc: 100 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Guarda fija con sensor de presencia y doble mando.' }, { tipo: 'administrativo', descripcion: 'Procedimiento de bloqueo y etiquetado (LOTO).' }, { tipo: 'epp', descripcion: 'Guantes anticorte nivel 5.' }],
            },
          ],
        },
        {
          nombre: 'Conformado',
          tareas: [
            {
              nombre: 'Plegado en prensa hidráulica',
              descripcion: 'Plegado de perfiles metálicos en prensa de 80 toneladas.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'mecanico', descripcion: 'Golpe por pieza expulsada', fuente: 'Prensa hidráulica sin cortina de luz', efectos: 'Contusión y fractura', nd: 6, ne: 2, nc: 60 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Cortina de luz y válvula de doble mando.' }, { tipo: 'epp', descripcion: 'Gafas de seguridad y guantes.' }],
            },
          ],
        },
      ],
    },
    {
      nombre: 'Soldadura y ensamble',
      responsable: 'Marcela Ruiz',
      tipo: 'misional',
      actividades: [
        {
          nombre: 'Preparación de juntas',
          tareas: [
            {
              nombre: 'Limpieza y biselado de piezas',
              descripcion: 'Limpieza con solventes y biselado de bordes antes de soldar.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'quimico', descripcion: 'Exposición a solventes orgánicos', fuente: 'Acetona y thinner en recipientes abiertos', efectos: 'Dermatitis e irritación respiratoria', nd: 6, ne: 2, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Extracción localizada y recipientes cerrados.' }, { tipo: 'epp', descripcion: 'Guantes de nitrilo y respirador con filtro orgánico.' }],
            },
          ],
        },
        {
          nombre: 'Soldadura y armado',
          tareas: [
            {
              nombre: 'Soldadura MIG',
              descripcion: 'Soldadura de estructuras metálicas con proceso MIG.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'fisico', descripcion: 'Radiación UV y humos metálicos', fuente: 'Arco de soldadura y consumibles', efectos: 'Quemadura ocular y neumoconiosis', nd: 6, ne: 4, nc: 60 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Campana de extracción sobre la mesa de soldadura.' }, { tipo: 'epp', descripcion: 'Careta fotosensible, respirador P100 y peto de cuero.' }],
            },
            {
              nombre: 'Armado y atornillado de estructuras',
              descripcion: 'Armado de conjuntos con pistola neumática.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'ergonomico', descripcion: 'Posturas forzadas y vibración mano-brazo', fuente: 'Uso continuo de pistola neumática', efectos: 'Tendinitis y síndrome de túnel carpiano', nd: 2, ne: 3, nc: 25 },
              controles: [{ tipo: 'administrativo', descripcion: 'Pausas activas y rotación de tareas cada dos horas.' }, { tipo: 'epp', descripcion: 'Guantes antivibración.' }],
            },
          ],
        },
      ],
    },
    {
      nombre: 'Tratamiento de superficies',
      responsable: 'Óscar Medina',
      tipo: 'misional',
      actividades: [
        {
          nombre: 'Desengrase y lijado',
          tareas: [
            {
              nombre: 'Desengrase de piezas metálicas',
              descripcion: 'Inmersión de piezas en tanque de desengrasante alcalino.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'quimico', descripcion: 'Contacto con desengrasante alcalino', fuente: 'Tanque de inmersión a 60 °C', efectos: 'Quemadura química y dermatitis', nd: 6, ne: 2, nc: 60 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Ventilación forzada y cubierta del tanque.' }, { tipo: 'epp', descripcion: 'Guantes de neopreno, delantal y careta facial.' }],
            },
            {
              nombre: 'Lijado y pulido',
              descripcion: 'Lijado de superficies con herramienta orbital.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'fisico', descripcion: 'Ruido y polvo respirable', fuente: 'Lijadora orbital de 90 dB(A)', efectos: 'Hipoacusia y enfermedad respiratoria', nd: 6, ne: 3, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Cabina con extracción y aislamiento acústico.' }, { tipo: 'epp', descripcion: 'Protección auditiva y respirador N95.' }],
            },
          ],
        },
        {
          nombre: 'Pintura',
          tareas: [
            {
              nombre: 'Aplicación de pintura epóxica',
              descripcion: 'Pintura de estructuras en cabina con pistola aerográfica.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'quimico', descripcion: 'Inhalación de vapores de pintura', fuente: 'Cabina de pintura y solventes epóxicos', efectos: 'Neumonitis química y mareo', nd: 6, ne: 3, nc: 60 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Cabina con flujo cruzado y filtros.' }, { tipo: 'epp', descripcion: 'Respirador con filtro químico y overol desechable.' }],
            },
          ],
        },
      ],
    },
    {
      nombre: 'Logística y despacho',
      responsable: 'Diana Torres',
      tipo: 'apoyo',
      actividades: [
        {
          nombre: 'Almacenamiento',
          tareas: [
            {
              nombre: 'Cargue manual de estibas',
              descripcion: 'Movilización de estibas desde el almacén a la zona de despacho.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'ergonomico', descripcion: 'Levantamiento repetitivo de cargas', fuente: 'Estibas de 20 kg', efectos: 'Lumbalgia y lesión discal', nd: 2, ne: 4, nc: 25 },
              controles: [{ tipo: 'administrativo', descripcion: 'Ayuda mecánica y límite de peso por persona.' }, { tipo: 'epp', descripcion: 'Faja lumbar y guantes.' }],
            },
            {
              nombre: 'Operación de montacargas',
              descripcion: 'Movilización de producto y materias primas con montacargas.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'mecanico', descripcion: 'Atropellamiento o volcamiento', fuente: 'Montacargas en zonas compartidas con peatones', efectos: 'Trauma grave o muerte', nd: 6, ne: 2, nc: 100 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Rutas separadas, espejos y alarmas de reversa.' }, { tipo: 'administrativo', descripcion: 'Licencia vigente y límite de velocidad de 10 km/h.' }, { tipo: 'epp', descripcion: 'Chaleco reflectivo y casco.' }],
            },
          ],
        },
        {
          nombre: 'Despacho',
          tareas: [
            {
              nombre: 'Cargue de camiones',
              descripcion: 'Cargue de estructuras terminadas sobre plataforma.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'locativo', descripcion: 'Caída de altura desde plataforma', fuente: 'Plataforma de cargue sin baranda', efectos: 'Fractura o trauma craneoencefálico', nd: 6, ne: 2, nc: 60 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Baranda y plataforma niveladora.' }, { tipo: 'epp', descripcion: 'Arnés con línea de vida.' }],
            },
          ],
        },
      ],
    },
  ],
  alimentos: [
    {
      nombre: 'Recepción de materia prima',
      responsable: 'Andrés Salazar',
      tipo: 'misional',
      actividades: [
        {
          nombre: 'Recibo de materia prima',
          tareas: [
            {
              nombre: 'Pesaje y descargue de bultos',
              descripcion: 'Recepción y pesaje de frutas y verduras en bultos de 50 kg.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'ergonomico', descripcion: 'Manipulación de bultos de 50 kg', fuente: 'Descargue manual desde el vehículo', efectos: 'Lesión lumbar aguda', nd: 2, ne: 4, nc: 25 },
              controles: [{ tipo: 'administrativo', descripcion: 'Uso de gato hidráulico y trabajo en parejas.' }, { tipo: 'epp', descripcion: 'Guantes y faja lumbar.' }],
            },
          ],
        },
        {
          nombre: 'Inspección y lavado',
          tareas: [
            {
              nombre: 'Inspección de calidad',
              descripcion: 'Verificación de madurez, color y sanidad de la fruta.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'biologico', descripcion: 'Contacto con materia orgánica', fuente: 'Frutas y verduras sin lavar', efectos: 'Infección gastrointestinal', nd: 2, ne: 3, nc: 25 },
              controles: [{ tipo: 'administrativo', descripcion: 'Protocolo de lavado de manos y utensilios.' }, { tipo: 'epp', descripcion: 'Guantes y tapabocas.' }],
            },
            {
              nombre: 'Lavado de canastillas',
              descripcion: 'Sanitización de canastillas con solución de hipoclorito.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'quimico', descripcion: 'Exposición a hipoclorito de sodio', fuente: 'Solución de sanitización', efectos: 'Irritación respiratoria y dérmica', nd: 2, ne: 3, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Ventilación del área de lavado.' }, { tipo: 'epp', descripcion: 'Guantes y protección respiratoria.' }],
            },
          ],
        },
      ],
    },
    {
      nombre: 'Procesamiento de alimentos',
      responsable: 'Paula Ríos',
      tipo: 'misional',
      actividades: [
        {
          nombre: 'Preparación',
          tareas: [
            {
              nombre: 'Corte y molienda de fruta',
              descripcion: 'Corte y molienda de fruta para pulpa.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'mecanico', descripcion: 'Atrapamiento en la molienda', fuente: 'Molino industrial sin guarda', efectos: 'Amputación de dedos', nd: 6, ne: 2, nc: 100 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Guarda de rejilla y parada de emergencia.' }, { tipo: 'administrativo', descripcion: 'Limpieza solo con el equipo desenergizado.' }],
            },
            {
              nombre: 'Cocción en marmitas',
              descripcion: 'Cocción de pulpa en marmitas a 90 °C.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'fisico', descripcion: 'Quemadura por vapor y superficies calientes', fuente: 'Marmitas y tuberías sin aislamiento', efectos: 'Quemadura de segundo grado', nd: 2, ne: 3, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Aislamiento térmico de tuberías y válvulas.' }, { tipo: 'epp', descripcion: 'Guantes térmicos y delantal.' }],
            },
          ],
        },
        {
          nombre: 'Enfriamiento',
          tareas: [
            {
              nombre: 'Enfriamiento rápido en túnel',
              descripcion: 'Enfriamiento de producto en túnel a 4 °C.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'fisico', descripcion: 'Exposición a frío intenso', fuente: 'Túnel de enfriamiento a 4 °C', efectos: 'Hipotermia y lesiones dérmicas', nd: 2, ne: 2, nc: 25 },
              controles: [{ tipo: 'administrativo', descripcion: 'Rotación y pausas de recuperación térmica.' }, { tipo: 'epp', descripcion: 'Ropa térmica y guantes.' }],
            },
          ],
        },
      ],
    },
    {
      nombre: 'Empaque y etiquetado',
      responsable: 'Camilo Vargas',
      tipo: 'misional',
      actividades: [
        {
          nombre: 'Empaque',
          tareas: [
            {
              nombre: 'Sellado de bolsas',
              descripcion: 'Sellado térmico de bolsas de pulpa.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'mecanico', descripcion: 'Quemadura y atrapamiento en selladora', fuente: 'Selladora térmica continua', efectos: 'Quemadura y contusión', nd: 2, ne: 3, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Resguardo de la mordaza y parada de emergencia.' }, { tipo: 'administrativo', descripcion: 'Procedimiento de operación segura.' }],
            },
            {
              nombre: 'Etiquetado manual',
              descripcion: 'Etiquetado y verificación de lote.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'ergonomico', descripcion: 'Movimiento repetitivo de muñeca', fuente: 'Etiquetado manual continuo', efectos: 'Tendinitis de muñeca', nd: 2, ne: 4, nc: 10 },
              controles: [{ tipo: 'administrativo', descripcion: 'Rotación de puestos y pausas activas.' }],
            },
          ],
        },
        {
          nombre: 'Paletizado',
          tareas: [
            {
              nombre: 'Paletizado de cajas',
              descripcion: 'Formación de estibas con cajas de producto terminado.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'ergonomico', descripcion: 'Levantamiento repetitivo de cajas', fuente: 'Cajas de 15 kg', efectos: 'Lumbalgia', nd: 2, ne: 4, nc: 25 },
              controles: [{ tipo: 'administrativo', descripcion: 'Mesa de altura ajustable y rotación.' }, { tipo: 'epp', descripcion: 'Guantes de manipulación.' }],
            },
          ],
        },
      ],
    },
    {
      nombre: 'Distribución',
      responsable: 'Sandra Ospina',
      tipo: 'apoyo',
      actividades: [
        {
          nombre: 'Cargue',
          tareas: [
            {
              nombre: 'Cargue de producto terminado',
              descripcion: 'Cargue de cajas y estibas en vehículos refrigerados.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'locativo', descripcion: 'Caída de cajas durante el cargue', fuente: 'Estiba manual sin topes', efectos: 'Contusión y fractura', nd: 2, ne: 3, nc: 10 },
              controles: [{ tipo: 'administrativo', descripcion: 'Secuencia de cargue y límite de altura.' }, { tipo: 'epp', descripcion: 'Casco y botas de seguridad.' }],
            },
          ],
        },
        {
          nombre: 'Ruta y entrega',
          tareas: [
            {
              nombre: 'Conducción de vehículo repartidor',
              descripcion: 'Transporte de producto a clientes en ruta urbana y nacional.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'transito', descripcion: 'Colisión en carretera', fuente: 'Ruta urbana y nacional', efectos: 'Trauma grave o muerte', nd: 6, ne: 3, nc: 100 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Telemetría, frenos ABS y revisión preoperacional.' }, { tipo: 'administrativo', descripcion: 'Plan de rutas, descansos y límite de velocidad.' }],
            },
            {
              nombre: 'Descargue en cliente',
              descripcion: 'Entrega y descargue de producto en instalaciones del cliente.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'publico', descripcion: 'Agresión en zona de descargue', fuente: 'Atención al público en horarios nocturnos', efectos: 'Lesión y estrés postraumático', nd: 2, ne: 2, nc: 25 },
              controles: [{ tipo: 'administrativo', descripcion: 'Protocolo de seguridad y acompañamiento en ruta.' }],
            },
          ],
        },
      ],
    },
  ],
  plasticos: [
    {
      nombre: 'Extrusión de plástico',
      responsable: 'Hernán Gil',
      tipo: 'misional',
      actividades: [
        {
          nombre: 'Alimentación de tolva',
          tareas: [
            {
              nombre: 'Alimentación de resina',
              descripcion: 'Cargue de resina plástica en la tolva de extrusión.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'ergonomico', descripcion: 'Manipulación de sacos y postura forzada', fuente: 'Sacos de resina de 25 kg', efectos: 'Lesión lumbar', nd: 2, ne: 3, nc: 25 },
              controles: [{ tipo: 'administrativo', descripcion: 'Plataforma de altura y ayuda mecánica.' }, { tipo: 'epp', descripcion: 'Guantes y faja lumbar.' }],
            },
          ],
        },
        {
          nombre: 'Extrusión',
          tareas: [
            {
              nombre: 'Operación de extrusora',
              descripcion: 'Operación y ajuste de extrusora de perfiles.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'fisico', descripcion: 'Contacto con superficie caliente', fuente: 'Barril de extrusión a 220 °C', efectos: 'Quemadura', nd: 6, ne: 2, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Aislamiento térmico y barreras.' }, { tipo: 'epp', descripcion: 'Guantes térmicos y gafas.' }],
            },
            {
              nombre: 'Corte de perfiles',
              descripcion: 'Corte de perfiles a la medida del pedido.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'mecanico', descripcion: 'Corte por cuchilla', fuente: 'Cortadora sin protección', efectos: 'Laceración', nd: 6, ne: 2, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Guarda fija y sensor de la cuchilla.' }, { tipo: 'epp', descripcion: 'Guantes anticorte.' }],
            },
          ],
        },
      ],
    },
    {
      nombre: 'Inyección y moldeo',
      responsable: 'Yolanda Prada',
      tipo: 'misional',
      actividades: [
        {
          nombre: 'Preparación de molde',
          tareas: [
            {
              nombre: 'Montaje de molde',
              descripcion: 'Montaje y ajuste de moldes en la inyectora.',
              frecuencia: 'Por evento',
              peligro: { categoria: 'ergonomico', descripcion: 'Sobreesfuerzo por molde pesado', fuente: 'Molde de 35 kg', efectos: 'Lesión lumbar', nd: 2, ne: 2, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Polipasto y mesa de montaje.' }, { tipo: 'administrativo', descripcion: 'Trabajo en parejas y procedimiento.' }],
            },
          ],
        },
        {
          nombre: 'Inyección',
          tareas: [
            {
              nombre: 'Operación de inyectora',
              descripcion: 'Inyección de piezas plásticas en molde de acero.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'fisico', descripcion: 'Quemadura por plástico fundido', fuente: 'Boquilla de inyección a 230 °C', efectos: 'Quemadura', nd: 6, ne: 2, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Resguardo y extracción localizada.' }, { tipo: 'epp', descripcion: 'Guantes térmicos y careta.' }],
            },
            {
              nombre: 'Desmolde manual',
              descripcion: 'Retiro manual de piezas y verificación de acabado.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'mecanico', descripcion: 'Atrapamiento en el molde', fuente: 'Cierre del molde', efectos: 'Amputación', nd: 6, ne: 3, nc: 100 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Cortina de seguridad y bloqueo del molde.' }, { tipo: 'administrativo', descripcion: 'Procedimiento LOTO y verificación de cero energía.' }],
            },
          ],
        },
      ],
    },
    {
      nombre: 'Impresión y acabados',
      responsable: 'Felipe Castro',
      tipo: 'misional',
      actividades: [
        {
          nombre: 'Impresión',
          tareas: [
            {
              nombre: 'Impresión flexográfica',
              descripcion: 'Impresión de envases con tintas base solvente.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'quimico', descripcion: 'Inhalación de tintas y solventes', fuente: 'Tintas base solvente', efectos: 'Irritación y daño hepático', nd: 6, ne: 3, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Extracción localizada en la unidad impresora.' }, { tipo: 'epp', descripcion: 'Respirador con filtro químico.' }],
            },
          ],
        },
        {
          nombre: 'Acabados',
          tareas: [
            {
              nombre: 'Corte y sellado de rollos',
              descripcion: 'Corte y sellado de rollos impresos.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'mecanico', descripcion: 'Atrapamiento en rodillos', fuente: 'Selladora de rodillos', efectos: 'Contusión o amputación', nd: 6, ne: 2, nc: 60 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Guarda y sensor de movimiento.' }],
            },
            {
              nombre: 'Limpieza de rodillos',
              descripcion: 'Limpieza de rodillos con solvente.',
              frecuencia: 'Semanal',
              peligro: { categoria: 'quimico', descripcion: 'Contacto con solvente de limpieza', fuente: 'Rodillos impregnados de tinta', efectos: 'Dermatitis', nd: 2, ne: 2, nc: 25 },
              controles: [{ tipo: 'administrativo', descripcion: 'Uso de solvente de menor toxicidad.' }, { tipo: 'epp', descripcion: 'Guantes de nitrilo.' }],
            },
          ],
        },
      ],
    },
    {
      nombre: 'Almacén y despacho',
      responsable: 'Nubia Ramírez',
      tipo: 'apoyo',
      actividades: [
        {
          nombre: 'Almacén',
          tareas: [
            {
              nombre: 'Ubicación de producto terminado',
              descripcion: 'Ubicación de rollos y cajas en estantería.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'locativo', descripcion: 'Caída de rollos apilados', fuente: 'Estantería sin topes', efectos: 'Contusión', nd: 2, ne: 3, nc: 25 },
              controles: [{ tipo: 'ingenieria', descripcion: 'Topes y estantería certificada.' }],
            },
          ],
        },
        {
          nombre: 'Despacho',
          tareas: [
            {
              nombre: 'Cargue de camiones',
              descripcion: 'Cargue de producto terminado en patio.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'transito', descripcion: 'Atropellamiento en patio', fuente: 'Circulación de camiones', efectos: 'Trauma grave', nd: 6, ne: 2, nc: 100 },
              controles: [{ tipo: 'administrativo', descripcion: 'Rutas peatonales y señalización.' }],
            },
            {
              nombre: 'Facturación y cierre de despachos',
              descripcion: 'Cierre documental de despachos y atención a transportadores.',
              frecuencia: 'Diaria',
              peligro: { categoria: 'psicosocial', descripcion: 'Carga mental y presión de tiempos', fuente: 'Cierre de despachos y metas diarias', efectos: 'Estrés y fatiga', nd: 2, ne: 3, nc: 10 },
              controles: [{ tipo: 'administrativo', descripcion: 'Rotación de turnos y pausas activas.' }],
            },
          ],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Función para expandir semillas en entidades completas con IDs
// ---------------------------------------------------------------------------

function expandirSemillas(): EstadoSisgesst {
  const empresas = EMPRESAS_SEMILLA;
  const procesos: Proceso[] = [];
  const actividades: Actividad[] = [];
  const tareas: Tarea[] = [];
  const peligros: Peligro[] = [];
  const controles: Control[] = [];

  let procesoCounter = 0;
  let actividadCounter = 0;
  let tareaCounter = 0;
  let peligroCounter = 0;
  let controlCounter = 0;

  for (const empresa of empresas) {
    const semillasEmpresa = SEMILLAS_POR_EMPRESA[empresa.id] ?? [];
    for (const procSemilla of semillasEmpresa) {
      procesoCounter++;
      const procesoId = `proc-${empresa.id}-${procesoCounter}`;
      procesos.push({
        id: procesoId,
        empresaId: empresa.id,
        nombre: procSemilla.nombre,
        responsable: procSemilla.responsable,
        tipo: procSemilla.tipo,
      });

      for (const actSemilla of procSemilla.actividades) {
        actividadCounter++;
        const actividadId = `act-${procesoId}-${actividadCounter}`;
        actividades.push({
          id: actividadId,
          procesoId,
          nombre: actSemilla.nombre,
        });

        for (const tareaSemilla of actSemilla.tareas) {
          tareaCounter++;
          const tareaId = `tarea-${actividadId}-${tareaCounter}`;
          tareas.push({
            id: tareaId,
            actividadId,
            nombre: tareaSemilla.nombre,
            descripcion: tareaSemilla.descripcion,
            frecuencia: tareaSemilla.frecuencia,
          });

          peligroCounter++;
          const peligroId = `pel-${tareaId}-${peligroCounter}`;
          const { nd, ne, nc } = tareaSemilla.peligro;
          peligros.push({
            id: peligroId,
            tareaId,
            categoria: tareaSemilla.peligro.categoria,
            descripcion: tareaSemilla.peligro.descripcion,
            fuente: tareaSemilla.peligro.fuente,
            efectos: tareaSemilla.peligro.efectos,
            nd,
            ne,
            nc,
          });

          for (const controlSemilla of tareaSemilla.controles) {
            controlCounter++;
            controles.push({
              id: `ctrl-${peligroId}-${controlCounter}`,
              peligroId,
              tipo: controlSemilla.tipo,
              descripcion: controlSemilla.descripcion,
            });
          }
        }
      }
    }
  }

  // Requisitos empresa (todos en 'cumple' por defecto para demo)
  const requisitosEmpresa: RequisitoEmpresa[] = REQUISITOS_SEMILLA.flatMap((req) =>
    empresas.map((emp) => ({
      id: `req-emp-${emp.id}-${req.id}`,
      empresaId: emp.id,
      requisitoId: req.id,
      estado: 'cumple' as EstadoRequisito,
    }))
  );

  // Evaluaciones estándares (todas en 'cumple' por defecto)
  const evaluaciones: EvaluacionEstandar[] = ESTANDARES_SEMILLA.flatMap((est) =>
    empresas.map((emp) => ({
      id: `eval-${emp.id}-${est.id}`,
      empresaId: emp.id,
      estandarId: est.id,
      estado: 'cumple' as EstadoEstandar,
    }))
  );

  // Cronograma vacío (todas las celdas en 'vacio')
  const cronograma: FilaCronograma[] = empresas.flatMap((emp) =>
    procesos
      .filter((p) => p.empresaId === emp.id)
      .flatMap((proc) =>
        actividades
          .filter((a) => a.procesoId === proc.id)
          .map((act) => {
            const mesesVacios: Record<Mes, EstadoCelda> = {} as Record<Mes, EstadoCelda>;
            for (const mes of MESES) {
              mesesVacios[mes.id] = 'vacio';
            }
            return {
              id: `cron-${emp.id}-${act.id}`,
              empresaId: emp.id,
              procesoId: proc.id,
              actividadId: act.id,
              nombre: act.nombre,
              meses: mesesVacios,
            };
          })
      )
  );

  // Registros mensuales vacíos
  const anioActual = new Date().getFullYear();
  const registrosMensuales: RegistroMensual[] = empresas.flatMap((emp) =>
    MESES.map((mes) => ({
      id: `reg-${emp.id}-${anioActual}-${mes.id}`,
      empresaId: emp.id,
      anio: anioActual,
      mes: mes.id,
      accidentes: 0,
      diasPerdidos: 0,
      horasHombre: emp.trabajadores * 240,
      diasAusencia: 0,
      diasProgramados: 22,
    }))
  );

  // Catálogos básicos
  const catalogos: CatalogoItem[] = [
    { id: 'cat-unidad-1', catalogo: 'unidades', nombre: 'Planta Principal', descripcion: 'Unidad operativa principal', activo: true },
    { id: 'cat-unidad-2', catalogo: 'unidades', nombre: 'Planta Satélite', descripcion: 'Unidad operativa secundaria', activo: true },
    { id: 'cat-frec-1', catalogo: 'frecuencias', nombre: 'Diaria', descripcion: 'Actividad diaria', activo: true },
    { id: 'cat-frec-2', catalogo: 'frecuencias', nombre: 'Semanal', descripcion: 'Actividad semanal', activo: true },
    { id: 'cat-frec-3', catalogo: 'frecuencias', nombre: 'Mensual', descripcion: 'Actividad mensual', activo: true },
    { id: 'cat-frec-4', catalogo: 'frecuencias', nombre: 'Por evento', descripcion: 'Actividad por evento', activo: true },
    { id: 'cat-tipo-ind-1', catalogo: 'tipos-indicador', nombre: 'Frecuencia', descripcion: 'Índice de frecuencia', activo: true },
    { id: 'cat-tipo-ind-2', catalogo: 'tipos-indicador', nombre: 'Severidad', descripcion: 'Índice de severidad', activo: true },
    { id: 'cat-tipo-ind-3', catalogo: 'tipos-indicador', nombre: 'Ausentismo', descripcion: 'Tasa de ausentismo', activo: true },
    { id: 'cat-tipo-ind-4', catalogo: 'tipos-indicador', nombre: 'Cumplimiento PHVA', descripcion: 'Porcentaje de cumplimiento', activo: true },
  ];

  return {
    version: 1,
    rol: 'coordinador',
    empresaActivaId: 'metal',
    empresas,
    procesos,
    actividades,
    tareas,
    peligros,
    controles,
    requisitos: REQUISITOS_SEMILLA,
    requisitosEmpresa,
    estandares: ESTANDARES_SEMILLA,
    evaluaciones,
    cronograma,
    registrosMensuales,
    catalogos,
    pines3d: [],
    simulaciones3d: {},
    simuladorRadio3d: {},
  };
}

export const ESTADO_INICIAL: EstadoSisgesst = expandirSemillas();