/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Student, AttendanceRecord, TrimestralGrades, ProgressLog, RealtimeNotification, PlatformAccessConfig } from './types';

export type EducationalLevel = 'Preparatoria' | 'Elemental' | 'Media' | 'Superior' | 'Bachillerato';

export const TUTOR_ONLY_SUBJECTS: string[] = [
  'Orientación Vocacional',
  'Orientación Vocacional y Profesional',
  'Cívica',
  'Cívica y Ética',
  'Acompañamiento Integral en el Aula',
  'Animación a la Lectura'
];

export function isTutorOnlySubject(subjectName: string): boolean {
  if (!subjectName) return false;
  const norm = subjectName.toLowerCase().trim();
  return (
    norm.includes('orientaci') ||
    norm.includes('cívica') ||
    norm.includes('civica') ||
    norm.includes('acompañamiento integral') ||
    norm.includes('animación a la lectura') ||
    norm.includes('animacion a la lectura')
  );
}

export const SUBJECTS_BY_LEVEL: Record<EducationalLevel, string[]> = {
  Preparatoria: [
    'Identidad y Autonomía',
    'Convivencia',
    'Descubrimiento y Comprensión del Medio Natural y Cultural',
    'Relaciones Lógico-Matemáticas',
    'Comprensión y Expresión Oral y Escrita',
    'Educación Cultural y Artística',
    'Educación Física',
    'Inglés',
    'Proyectos Escolares',
    'Acompañamiento Integral en el Aula',
    'Animación a la Lectura'
  ],
  Elemental: [
    'Matemáticas',
    'Lengua y Literatura',
    'Ciencias Naturales',
    'Estudios Sociales',
    'Educación Cultural y Artística',
    'Educación Física',
    'Inglés',
    'Animación a la Lectura',
    'Acompañamiento Integral en el Aula',
    'Cívica'
  ],
  Media: [
    'Matemáticas',
    'Lengua y Literatura',
    'Ciencias Naturales',
    'Estudios Sociales',
    'Educación Cultural y Artística',
    'Educación Física',
    'Inglés',
    'Animación a la Lectura',
    'Acompañamiento Integral en el Aula',
    'Cívica'
  ],
  Superior: [
    'Matemáticas',
    'Lengua y Literatura',
    'Ciencias Naturales',
    'Estudios Sociales',
    'Educación Cultural y Artística',
    'Educación Física',
    'Inglés',
    'Computación',
    'Orientación Vocacional',
    'Animación a la Lectura',
    'Acompañamiento Integral en el Aula',
    'Cívica'
  ],
  Bachillerato: [
    'Matemáticas',
    'Lengua y Literatura',
    'Física',
    'Química',
    'Biología',
    'Historia',
    'Educación para la Ciudadanía',
    'Filosofía',
    'Emprendimiento y Gestión',
    'Inglés',
    'Educación Física',
    'Orientación Vocacional',
    'Animación a la Lectura',
    'Acompañamiento Integral en el Aula',
    'Cívica'
  ]
};

export const DEFAULT_GRADE_SUBJECT_TEACHERS: Record<string, string> = {
  // Preparatoria (1ro)
  "1ro Año de Básica - Paralelo A - Identidad y Autonomía": "Lic. Mariela Garcés",
  "1ro Año de Básica - Paralelo A - Convivencia": "Lic. Mariela Garcés",
  "1ro Año de Básica - Paralelo A - Descubrimiento y Comprensión del Medio Natural y Cultural": "Lic. Mariela Garcés",
  "1ro Año de Básica - Paralelo A - Relaciones Lógico-Matemáticas": "Lic. Mariela Garcés",
  "1ro Año de Básica - Paralelo A - Comprensión y Expresión Oral y Escrita": "Lic. Mariela Garcés",
  "1ro Año de Básica - Paralelo A - Educación Cultural y Artística": "Lic. Mariela Garcés",
  "1ro Año de Básica - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "1ro Año de Básica - Paralelo A - Inglés": "Lic. Esperanza Delgado",
  "1ro Año de Básica - Paralelo A - Proyectos Escolares": "Lic. Mariela Garcés",
  "1ro Año de Básica - Paralelo A - Acompañamiento Integral en el Aula": "Lic. Mariela Garcés",
  "1ro Año de Básica - Paralelo A - Animación a la Lectura": "Lic. Mariela Garcés",

  // Elemental (2do a 4to)
  "2do Año de Básica - Paralelo A - Matemáticas": "MSc. Mayra Tituaña",
  "2do Año de Básica - Paralelo A - Lengua y Literatura": "MSc. Mayra Tituaña",
  "2do Año de Básica - Paralelo A - Ciencias Naturales": "MSc. Mayra Tituaña",
  "2do Año de Básica - Paralelo A - Estudios Sociales": "MSc. Mayra Tituaña",
  "2do Año de Básica - Paralelo A - Educación Cultural y Artística": "MSc. Mayra Tituaña",
  "2do Año de Básica - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "2do Año de Básica - Paralelo A - Inglés": "Lic. Diego Lapuerta",
  "2do Año de Básica - Paralelo A - Animación a la Lectura": "MSc. Mayra Tituaña",
  "2do Año de Básica - Paralelo A - Acompañamiento Integral en el Aula": "MSc. Mayra Tituaña",

  "3ro Año de Básica - Paralelo A - Matemáticas": "Lic. Patricia Martinez",
  "3ro Año de Básica - Paralelo A - Lengua y Literatura": "Lic. Patricia Martinez",
  "3ro Año de Básica - Paralelo A - Ciencias Naturales": "Lic. Patricia Martinez",
  "3ro Año de Básica - Paralelo A - Estudios Sociales": "Lic. Patricia Martinez",
  "3ro Año de Básica - Paralelo A - Educación Cultural y Artística": "MSc. Marcelo Delgado",
  "3ro Año de Básica - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "3ro Año de Básica - Paralelo A - Inglés": "Lic. Diego Lapuerta",
  "3ro Año de Básica - Paralelo A - Animación a la Lectura": "Lic. Patricia Martinez",
  "3ro Año de Básica - Paralelo A - Acompañamiento Integral en el Aula": "Lic. Patricia Martinez",

  "4to Año de Básica - Paralelo A - Matemáticas": "Lic. Tatiana Cabezas",
  "4to Año de Básica - Paralelo A - Lengua y Literatura": "Lic. Tatiana Cabezas",
  "4to Año de Básica - Paralelo A - Ciencias Naturales": "Lic. Tatiana Cabezas",
  "4to Año de Básica - Paralelo A - Estudios Sociales": "Lic. Tatiana Cabezas",
  "4to Año de Básica - Paralelo A - Educación Cultural y Artística": "Lic. Tatiana Cabezas",
  "4to Año de Básica - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "4to Año de Básica - Paralelo A - Inglés": "Lic. Diego Lapuerta",
  "4to Año de Básica - Paralelo A - Animación a la Lectura": "Lic. Tatiana Cabezas",
  "4to Año de Básica - Paralelo A - Acompañamiento Integral en el Aula": "Lic. Tatiana Cabezas",

  // Media (5to a 7mo)
  "5to Año de Básica - Paralelo A - Matemáticas": "Prof. Alicia Bolaños",
  "5to Año de Básica - Paralelo A - Lengua y Literatura": "Prof. Alicia Bolaños",
  "5to Año de Básica - Paralelo A - Ciencias Naturales": "Prof. Alicia Bolaños",
  "5to Año de Básica - Paralelo A - Estudios Sociales": "Prof. Alicia Bolaños",
  "5to Año de Básica - Paralelo A - Educación Cultural y Artística": "MSc. Marcelo Delgado",
  "5to Año de Básica - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "5to Año de Básica - Paralelo A - Inglés": "Lic. Mónica Nuñez",
  "5to Año de Básica - Paralelo A - Animación a la Lectura": "Prof. Alicia Bolaños",
  "5to Año de Básica - Paralelo A - Acompañamiento Integral en el Aula": "Prof. Alicia Bolaños",

  "6to Año de Básica - Paralelo A - Matemáticas": "MSc. Juan Vargas",
  "6to Año de Básica - Paralelo A - Lengua y Literatura": "MSc. Juan Vargas",
  "6to Año de Básica - Paralelo A - Ciencias Naturales": "MSc. Juan Vargas",
  "6to Año de Básica - Paralelo A - Estudios Sociales": "MSc. Juan Vargas",
  "6to Año de Básica - Paralelo A - Educación Cultural y Artística": "MSc. Marcelo Delgado",
  "6to Año de Básica - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "6to Año de Básica - Paralelo A - Inglés": "Lic. Mónica Nuñez",
  "6to Año de Básica - Paralelo A - Animación a la Lectura": "MSc. Juan Vargas",
  "6to Año de Básica - Paralelo A - Acompañamiento Integral en el Aula": "MSc. Juan Vargas",

  "7mo Año de Básica - Paralelo A - Matemáticas": "MSc. Rosa Ortíz",
  "7mo Año de Básica - Paralelo A - Lengua y Literatura": "MSc. Rosa Ortíz",
  "7mo Año de Básica - Paralelo A - Ciencias Naturales": "MSc. Rosa Ortíz",
  "7mo Año de Básica - Paralelo A - Estudios Sociales": "MSc. Rosa Ortíz",
  "7mo Año de Básica - Paralelo A - Educación Cultural y Artística": "MSc. Marcelo Delgado",
  "7mo Año de Básica - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "7mo Año de Básica - Paralelo A - Inglés": "Lic. Mónica Nuñez",
  "7mo Año de Básica - Paralelo A - Animación a la Lectura": "MSc. Rosa Ortíz",
  "7mo Año de Básica - Paralelo A - Acompañamiento Integral en el Aula": "MSc. Rosa Ortíz",

  // Superior (8vo a 10mo)
  "8vo Año de Básica - Paralelo A - Matemáticas": "MSc. Andrés R. Carvajal P.",
  "8vo Año de Básica - Paralelo A - Lengua y Literatura": "Lic. Diego Lapuerta",
  "8vo Año de Básica - Paralelo A - Ciencias Naturales": "Lic. Regina Vaca",
  "8vo Año de Básica - Paralelo A - Estudios Sociales": "MSc. Gloria Vasquez",
  "8vo Año de Básica - Paralelo A - Educación Cultural y Artística": "MSc. Marcelo Delgado",
  "8vo Año de Básica - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "8vo Año de Básica - Paralelo A - Inglés": "Lic. Mónica Nuñez",
  "8vo Año de Básica - Paralelo A - Orientación Vocacional": "MSc. Reinaldo Rosado",
  "8vo Año de Básica - Paralelo A - Animación a la Lectura": "MSc. Gloria Vasquez",
  "8vo Año de Básica - Paralelo A - Acompañamiento Integral en el Aula": "MSc. Reinaldo Rosado",

  "9no Año de Básica - Paralelo A - Matemáticas": "MSc. Andrés R. Carvajal P.",
  "9no Año de Básica - Paralelo A - Lengua y Literatura": "Lic. Diego Lapuerta",
  "9no Año de Básica - Paralelo A - Ciencias Naturales": "Lic. Regina Vaca",
  "9no Año de Básica - Paralelo A - Estudios Sociales": "MSc. Gloria Vasquez",
  "9no Año de Básica - Paralelo A - Educación Cultural y Artística": "MSc. Marcelo Delgado",
  "9no Año de Básica - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "9no Año de Básica - Paralelo A - Inglés": "Lic. Mónica Nuñez",
  "9no Año de Básica - Paralelo A - Orientación Vocacional": "MSc. Andrés R. Carvajal P.",
  "9no Año de Básica - Paralelo A - Animación a la Lectura": "MSc. Gloria Vasquez",
  "9no Año de Básica - Paralelo A - Acompañamiento Integral en el Aula": "MSc. Andrés R. Carvajal P.",

  "10mo Año de Básica - Paralelo A - Matemáticas": "Ing. Diana Pineda",
  "10mo Año de Básica - Paralelo A - Lengua y Literatura": "Ing. Diana Pineda",
  "10mo Año de Básica - Paralelo A - Ciencias Naturales": "Lic. Regina Vaca",
  "10mo Año de Básica - Paralelo A - Estudios Sociales": "MSc. Gloria Vasquez",
  "10mo Año de Básica - Paralelo A - Educación Cultural y Artística": "MSc. Marcelo Delgado",
  "10mo Año de Básica - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "10mo Año de Básica - Paralelo A - Inglés": "Lic. Mónica Nuñez",
  "10mo Año de Básica - Paralelo A - Orientación Vocacional": "MSc. Gloria Vasquez",
  "10mo Año de Básica - Paralelo A - Animación a la Lectura": "Ing. Diana Pineda",
  "10mo Año de Básica - Paralelo A - Acompañamiento Integral en el Aula": "MSc. Gloria Vasquez",

  // Bachillerato (1ero a 3ero BGU)
  "1ero de Bachillerato - Paralelo A - Matemáticas": "MSc. Javier Lima",
  "1ero de Bachillerato - Paralelo A - Lengua y Literatura": "Ing. Diana Pineda",
  "1ero de Bachillerato - Paralelo A - Física": "MSc. Javier Lima",
  "1ero de Bachillerato - Paralelo A - Química": "Lic. Regina Vaca",
  "1ero de Bachillerato - Paralelo A - Biología": "Lic. Regina Vaca",
  "1ero de Bachillerato - Paralelo A - Historia": "MSc. Gloria Vasquez",
  "1ero de Bachillerato - Paralelo A - Educación para la Ciudadanía": "Lic. Esperanza Delgado",
  "1ero de Bachillerato - Paralelo A - Filosofía": "Lic. Esperanza Delgado",
  "1ero de Bachillerato - Paralelo A - Emprendimiento y Gestión": "Lic. Esperanza Delgado",
  "1ero de Bachillerato - Paralelo A - Inglés": "Lic. Mónica Nuñez",
  "1ero de Bachillerato - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "1ero de Bachillerato - Paralelo A - Acompañamiento Integral en el Aula": "Lic. Mónica Nuñez",

  "2do de Bachillerato - Paralelo A - Matemáticas": "MSc. Javier Lima",
  "2do de Bachillerato - Paralelo A - Física": "MSc. Javier Lima",
  "2do de Bachillerato - Paralelo A - Lengua y Literatura": "Ing. Diana Pineda",
  "2do de Bachillerato - Paralelo A - Química": "Lic. Regina Vaca",
  "2do de Bachillerato - Paralelo A - Biología": "Lic. Regina Vaca",
  "2do de Bachillerato - Paralelo A - Historia": "MSc. Gloria Vasquez",
  "2do de Bachillerato - Paralelo A - Filosofía": "Lic. Esperanza Delgado",
  "2do de Bachillerato - Paralelo A - Emprendimiento y Gestión": "Lic. Esperanza Delgado",
  "2do de Bachillerato - Paralelo A - Inglés": "Lic. Mónica Nuñez",
  "2do de Bachillerato - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "2do de Bachillerato - Paralelo A - Acompañamiento Integral en el Aula": "Ing. Diana Pineda",

  "3ero de Bachillerato - Paralelo A - Matemáticas": "MSc. Javier Lima",
  "3ero de Bachillerato - Paralelo A - Física": "MSc. Javier Lima",
  "3ero de Bachillerato - Paralelo A - Lengua y Literatura": "Ing. Diana Pineda",
  "3ero de Bachillerato - Paralelo A - Química": "Lic. Regina Vaca",
  "3ero de Bachillerato - Paralelo A - Biología": "Lic. Regina Vaca",
  "3ero de Bachillerato - Paralelo A - Historia": "MSc. Gloria Vasquez",
  "3ero de Bachillerato - Paralelo A - Educación para la Ciudadanía": "Lic. Esperanza Delgado",
  "3ero de Bachillerato - Paralelo A - Emprendimiento y Gestión": "Lic. Esperanza Delgado",
  "3ero de Bachillerato - Paralelo A - Inglés": "Lic. Diego Lapuerta",
  "3ero de Bachillerato - Paralelo A - Educación Física": "MSc. Reinaldo Rosado",
  "3ero de Bachillerato - Paralelo A - Acompañamiento Integral en el Aula": "Lic. Diego Lapuerta"
};

export function getLevelFromGrade(grade: string): EducationalLevel {
  const g = (grade || '').toLowerCase().trim();

  // 0. Preparatoria
  if (g.includes('preparatoria') || g.includes('primer año de básica') || g.includes('1ro de básica') || g.includes('1ero de básica') || g.includes('1er año de básica') || ( (g.includes('1ro') || g.includes('1ero') || g.includes('1er')) && !g.includes('bachillerato') && !g.includes('bgu') && !g.includes('bach'))) {
    return 'Preparatoria';
  }

  // 1. Explicit Bachillerato
  if (g.includes('bachillerato') || g.includes('bgu') || g.includes('b.g.u') || g.includes('bach')) {
    return 'Bachillerato';
  }

  // 2. Elemental: 2do, 3ro, 3er, 3ero, 4to EGB / Básica
  if (
    g.includes('elemental') ||
    g.includes('2do') || g.includes('segundo') ||
    g.includes('3ro') || g.includes('3er') || g.includes('3ero') || g.includes('tercero') || g.includes('tercer') ||
    g.includes('4to') || g.includes('cuarto')
  ) {
    return 'Elemental';
  }

  // 3. Media: 5to, 6to, 7mo EGB / Básica
  if (
    g.includes('media') || g.includes('medio') ||
    g.includes('5to') || g.includes('quinto') ||
    g.includes('6to') || g.includes('sexto') ||
    g.includes('7mo') || g.includes('séptimo') || g.includes('septimo')
  ) {
    return 'Media';
  }

  // 4. Superior: 8vo, 8avo, 9no, 10mo EGB / Básica
  if (
    g.includes('superior') ||
    g.includes('8vo') || g.includes('8avo') || g.includes('octavo') ||
    g.includes('9no') || g.includes('noveno') ||
    g.includes('10mo') || g.includes('décimo') || g.includes('decimo')
  ) {
    return 'Superior';
  }

  // 5. Bachillerato fallback check
  if (
    g.includes('1ero') || g.includes('1ro') || g.includes('1er') || g.includes('primero') ||
    g.includes('2do') || g.includes('3ero') || g.includes('3er')
  ) {
    return 'Bachillerato';
  }

  return 'Elemental';
}

export function getSubjectsForGrade(grade: string): string[] {
  const level = getLevelFromGrade(grade);
  return SUBJECTS_BY_LEVEL[level] || SUBJECTS;
}

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 'est-0',
    name: 'Mateo Carvajal',
    grade: '1ro Año de Básica - Paralelo A',
    email: 'mateo.carvajal@colegio.edu.ec',
    parentName: 'Andrés Carvajal',
    parentEmail: 'acarvajalparedes@gmail.com',
    parentPhone: '+593 99 123 4567',
    needsSpecialAttention: false,
    photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120',
    accessCode: 'MAT001'
  } as Student,
  {
    id: 'est-1',
    name: 'Santiago Rojas',
    grade: '10mo Año de Básica - Paralelo A',
    email: 'santiago.rojas@colegio.edu.ec',
    parentName: 'Andrés Rojas Silva',
    parentEmail: 'santiago.rojas.parent@gmail.com',
    parentPhone: '+593 98 421 2345',
    needsSpecialAttention: false,
    photoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120',
    accessCode: 'SAN921'
  } as Student,
  {
    id: 'est-2',
    name: 'Camila Ortiz',
    grade: '10mo Año de Básica - Paralelo A',
    email: 'camila.ortiz@colegio.edu.ec',
    parentName: 'Patricia Paredes Carvajal',
    parentEmail: 'acarvajalparedes@gmail.com', // Directing to user's registered metadata email so it feels hyper-personalized!
    parentPhone: '+593 99 783 9102',
    needsSpecialAttention: true,
    specialNeedsDetail: 'Dislexia de tipo fonológica. Requiere adaptaciones de texto, fuentes de alta legibilidad, evaluaciones orales de refuerzo y apoyo en lectura guiada.',
    accommodations: [
      'Uso de tipografía adaptada (OpenDyslexic) y espaciado doble en material impreso.',
      'Sustitución parcial de exámenes escritos extensos por evaluaciones orales.',
      'Disposición de tiempo adicional (30%) en tareas y exámenes formativos.',
      'Apoyo docente y uso de grabadoras para resúmenes de clase.'
    ],
    photoUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120',
    accessCode: 'CAM783',
    milestones: [
      { id: 'm-1', title: 'Lectura comprensiva de texto corto (200 pal/min con apoyo)', completed: true, dateCompleted: '2026-04-12' },
      { id: 'm-2', title: 'Completar evaluación trimestral oral de Lengua sin frustración', completed: true, dateCompleted: '2026-05-18' },
      { id: 'm-3', title: 'Redactar un ensayo corto usando el corrector ortográfico adaptativo', completed: false },
      { id: 'm-4', title: 'Presentación grupal oral autónoma utilizando esquemas visuales', completed: false }
    ]
  } as Student,
  {
    id: 'est-3',
    name: 'Mateo Fernández',
    grade: '10mo Año de Básica - Paralelo A',
    email: 'mateo.fernandez@colegio.edu.ec',
    parentName: 'Verónica Fernández López',
    parentEmail: 'v.fernandez@gmail.com',
    parentPhone: '+593 98 123 4567',
    needsSpecialAttention: false,
    photoUrl: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&q=80&w=120',
    accessCode: 'MAT123'
  } as Student,
  {
    id: 'est-4',
    name: 'Valentina Gómez',
    grade: '10mo Año de Básica - Paralelo A',
    email: 'valentina.gomez@colegio.edu.ec',
    parentName: 'Diana Gómez Franco',
    parentEmail: 'diana.g@hotmail.com',
    parentPhone: '+593 96 456 7890',
    needsSpecialAttention: false,
    photoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    accessCode: 'VAL456'
  } as Student,
  {
    id: 'est-5',
    name: 'Sebastián Mendoza',
    grade: '10mo Año de Básica - Paralelo A',
    email: 'sebastian.mendoza@colegio.edu.ec',
    parentName: 'Roberto Mendoza Flores',
    parentEmail: 'roberto.mendoza@corp.com',
    parentPhone: '+593 97 890 1234',
    needsSpecialAttention: true,
    specialNeedsDetail: 'TDAH (Trastorno por Déficit de Atención e Hiperactividad) de subtipo combinado. Requiere pausas activas breves, ubicación estratégica en la primera fila, y fragmentación de tareas largas en pasos modulares.',
    accommodations: [
      'Pausas activas de 3 minutos cada 25 minutos de trabajo sostenido.',
      'Asignación de roles de responsabilidad (ej. repartir material) para canalizar energía.',
      'Ubicación en primera fila libre de distracciones directas (ventanas, pasillos).',
      'Fragmentación de proyectos y exámenes en folios de entrega sucesivos.'
    ],
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=120',
    accessCode: 'SEB890',
    milestones: [
      { id: 'm-5', title: 'Mantener foco durante bloques enteros de 25 min (Método Pomodoro)', completed: true, dateCompleted: '2026-05-10' },
      { id: 'm-6', title: 'Organizar la libreta de notas diaria de forma autónoma durante 1 semana', completed: true, dateCompleted: '2026-06-02' },
      { id: 'm-7', title: 'Entregar proyecto de Ciencias Naturales dividido en 3 entregables', completed: false },
      { id: 'm-8', title: 'Participación propositiva respetando turnos en debates grupales', completed: false }
    ]
  } as Student,
  {
    id: 'est-6',
    name: 'Sofía Castro',
    grade: '10mo Año de Básica - Paralelo A',
    email: 'sofia.castro@colegio.edu.ec',
    parentName: 'Gabriela Castro',
    parentEmail: 'gaby.castro@gmail.com',
    parentPhone: '+593 99 555 4321',
    needsSpecialAttention: false,
    photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=120',
    accessCode: 'SOF555'
  } as Student,
  {
    id: 'est-7',
    name: 'Luisa María Peralta',
    grade: '2do Año de Básica - Paralelo A',
    email: 'luisa.peralta@colegio.edu.ec',
    parentName: 'María Clara Peralta',
    parentEmail: 'm.peralta@hotmail.com',
    parentPhone: '+593 99 111 2222',
    needsSpecialAttention: false,
    photoUrl: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&q=80&w=120',
    accessCode: 'LUI111'
  } as Student,
  {
    id: 'est-8',
    name: 'Bruno Alejandro Valarezo',
    grade: '4to Año de Básica - Paralelo A',
    email: 'bruno.valarezo@colegio.edu.ec',
    parentName: 'Alejandro Valarezo Ruiz',
    parentEmail: 'a.valarezo@yahoo.com',
    parentPhone: '+593 99 333 4444',
    needsSpecialAttention: false,
    photoUrl: 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&q=80&w=120',
    accessCode: 'BRU333'
  } as Student,
  {
    id: 'est-9',
    name: 'Daniela Estefanía Chango',
    grade: '6to Año de Básica - Paralelo A',
    email: 'daniela.chango@colegio.edu.ec',
    parentName: 'Estefanía Chango Soria',
    parentEmail: 'e.chango@outlook.com',
    parentPhone: '+593 99 555 6666',
    needsSpecialAttention: false,
    photoUrl: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=120',
    accessCode: 'DAN555'
  } as Student,
  {
    id: 'est-10',
    name: 'Ángel Gabriel Cisneros',
    grade: '7mo Año de Básica - Paralelo A',
    email: 'angel.cisneros@colegio.edu.ec',
    parentName: 'Gabriel Cisneros Silva',
    parentEmail: 'g.cisneros@gmail.com',
    parentPhone: '+593 99 777 8888',
    needsSpecialAttention: false,
    photoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=120',
    accessCode: 'ANG777'
  } as Student,
  {
    id: 'est-11',
    name: 'Kevin Sebastián Noboa',
    grade: '3ero de Bachillerato - Paralelo A',
    email: 'kevin.noboa@colegio.edu.ec',
    parentName: 'Sebastián Noboa Lasso',
    parentEmail: 's.noboa@gmail.com',
    parentPhone: '+593 99 999 0000',
    needsSpecialAttention: false,
    photoUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=120',
    accessCode: 'KEV999'
  } as Student
];

export const SUBJECTS: string[] = [
  'Matemáticas',
  'Lengua y Literatura',
  'Ciencias Naturales',
  'Estudios Sociales',
  'Educación Cultural y Artística',
  'Educación Física',
  'Inglés',
  'Computación',
  'Física',
  'Química',
  'Biología',
  'Historia',
  'Educación para la Ciudadanía',
  'Filosofía',
  'Emprendimiento y Gestión',
  'Orientación Vocacional',
  'Animación a la Lectura',
  'Acompañamiento Integral en el Aula',
  'Cívica'
];

export const INITIAL_ATTENDANCE: AttendanceRecord[] = [
  { id: 'att-1', studentId: 'est-1', date: '2026-06-15', status: 'atraso', minutesLate: 15, justification: 'Tráfico pesado por lluvia', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-15T07:15:00Z' },
  { id: 'att-2', studentId: 'est-1', date: '2026-06-16', status: 'atraso', minutesLate: 20, justification: 'Se quedó dormido', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-16T07:20:00Z' },
  { id: 'att-3', studentId: 'est-1', date: '2026-06-17', status: 'falta', justification: 'Cita médica odontológica', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-17T07:05:00Z' },
  { id: 'att-4', studentId: 'est-1', date: '2026-06-18', status: 'atraso', minutesLate: 8, justification: 'Inconvenientes con el bus escolar', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-18T07:08:00Z' },
  { id: 'att-5', studentId: 'est-2', date: '2026-06-15', status: 'asistencia', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-15T07:00:00Z' },
  { id: 'att-6', studentId: 'est-2', date: '2026-06-16', status: 'asistencia', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-16T06:58:00Z' },
  { id: 'att-7', studentId: 'est-2', date: '2026-06-17', status: 'asistencia', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-17T07:01:00Z' },
  { id: 'att-8', studentId: 'est-2', date: '2026-06-18', status: 'asistencia', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-18T06:55:00Z' },
  { id: 'att-9', studentId: 'est-3', date: '2026-06-18', status: 'asistencia', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-18T07:00:00Z' },
  { id: 'att-10', studentId: 'est-4', date: '2026-06-18', status: 'asistencia', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-18T07:01:00Z' },
  { id: 'att-11', studentId: 'est-5', date: '2026-06-18', status: 'asistencia', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-18T07:00:00Z' },
  { id: 'att-12', studentId: 'est-6', date: '2026-06-18', status: 'falta', justification: 'Fiebre alta persistente', author: 'MSc. Andrés Carvajal', timestamp: '2026-06-18T07:05:00Z' }
];

export const INITIAL_GRADES: TrimestralGrades[] = [];

export const INITIAL_PROGRESS_LOGS: ProgressLog[] = [
  { id: 'log-1', studentId: 'est-2', date: '2026-06-15', subject: 'Lengua y Literatura', score: 8, participation: 'Alta', comment: 'Camila se desenvolvió de manera notable en la lectura guiada oral usando la tipografía adaptada en su libreta escolar.', flaggedForParent: true, timestamp: '2026-06-15T10:30:00Z' },
  { id: 'log-2', studentId: 'est-1', date: '2026-06-15', subject: 'Matemáticas', score: 5, participation: 'Baja', comment: 'Santiago ingresó bastante tarde (15 min) y se lo notaba distraído durante la resolución del taller de ecuaciones cuadráticas.', flaggedForParent: true, timestamp: '2026-06-15T09:15:00Z' },
  { id: 'log-3', studentId: 'est-5', date: '2026-06-16', subject: 'Ciencias Naturales', score: 9, participation: 'Alta', comment: 'Sebastián completó con éxito el modelo de la célula tras realizar dos pausas activas breves en el aula.', flaggedForParent: false, timestamp: '2026-06-16T11:45:00Z' },
  { id: 'log-4', studentId: 'est-4', date: '2026-06-17', subject: 'Inglés', score: 9, participation: 'Alta', comment: 'Excelente progreso en conversación informal, demostrando soltura y vocabulario amplio.', flaggedForParent: false, timestamp: '2026-06-17T11:00:00Z' },
  { id: 'log-5', studentId: 'est-2', date: '2026-06-17', subject: 'Matemáticas', score: 8, participation: 'Media', comment: 'Se estructuró de manera gráfica el problema de fracciones logrando excelente entendimiento y resolución por parte de Camila.', flaggedForParent: false, timestamp: '2026-06-17T09:30:00Z' }
];

export const INITIAL_NOTIFICATIONS: RealtimeNotification[] = [
  {
    id: 'not-1',
    studentId: 'est-1',
    type: 'atraso',
    title: 'Atraso Registrado',
    body: 'Su representado, Santiago Rojas, ingresó a la institución con 15 minutos de atraso el día de hoy (MSc. Andrés Carvajal).',
    sentAt: '2026-06-15T07:16:00Z',
    read: true,
    emailSent: true,
    parentEmail: 'santiago.rojas.parent@gmail.com'
  },
  {
    id: 'not-2',
    studentId: 'est-1',
    type: 'falta',
    title: 'Falta Injustificada',
    body: 'Se ha registrado una inasistencia para Santiago Rojas correspondiente al día de hoy, miércoles 17 de junio.',
    sentAt: '2026-06-17T07:10:00Z',
    read: false,
    emailSent: true,
    parentEmail: 'santiago.rojas.parent@gmail.com'
  },
  {
    id: 'not-3',
    studentId: 'est-2',
    type: 'nee',
    title: 'Progreso NEE - Reporte Diario',
    body: 'Camila ha completado con éxito la meta formativa de Lengua y Literatura con un puntaje diario de 8/10 y alta participación activa.',
    sentAt: '2026-06-15T10:35:00Z',
    read: true,
    emailSent: true,
    parentEmail: 'acarvajalparedes@gmail.com'
  }
];

export const DEFAULT_PLATFORM_ACCESS_CONFIG: PlatformAccessConfig = {
  isOpen: true,
  mode: 'scheduled',
  startDate: '2026-08-01T07:00',
  endDate: '2026-11-30T23:59',
  announcementTitle: 'AVISO OFICIAL: CRONOGRAMA DE APERTURA Y CIERRE DE LA PLATAFORMA',
  announcementBody: '«Estimada Comunidad Educativa de la Unidad Educativa "Atahualpa": Se informa que el acceso para el registro, edición de calificaciones trimestrales, gestión docente y seguimiento estudiantil, se encuentra regulado bajo el cronograma establecido por el Creador de ésta Plataforma Institucional.»',
  closedReason: 'La plataforma se encuentra temporalmente CERRADA para el ingreso general. El acceso estará habilitado exclusivamente dentro de las fechas programadas o cuando el Administrador otorgue la debida apertura oficial.',
  creatorName: 'MSc. Andrés R. Carvajal P.',
  creatorRole: 'Implementación de la Plataforma y Administrador',
  lastUpdated: '2026-08-21T07:00:00Z'
};

export interface AccessCheckResult {
  isAccessible: boolean;
  status: 'open' | 'closed_before' | 'closed_after' | 'closed_manual' | 'creator_override';
  statusLabel: string;
  reason: string;
  isWithinDates: boolean;
  startDateFormatted?: string;
  endDateFormatted?: string;
}

export function getPlatformAccessStatus(config: PlatformAccessConfig, isCreator: boolean): AccessCheckResult {
  const formatDate = (isoStr: string) => {
    if (!isoStr) return 'Sin fecha fijada';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('es-EC', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return isoStr;
    }
  };

  const startFormatted = formatDate(config.startDate);
  const endFormatted = formatDate(config.endDate);

  if (isCreator) {
    return {
      isAccessible: true,
      status: 'creator_override',
      statusLabel: 'ACCESO TOTAL ADMINISTRADOR',
      reason: 'El Administrador de la plataforma (MSc. Andrés R. Carvajal P.) tiene acceso total e irrestricto para gestionar y autorizar la apertura en cualquier fecha.',
      isWithinDates: true,
      startDateFormatted: startFormatted,
      endDateFormatted: endFormatted
    };
  }

  if (config.mode === 'manual') {
    if (config.isOpen) {
      return {
        isAccessible: true,
        status: 'open',
        statusLabel: 'Plataforma Abierta (Apertura Manual)',
        reason: 'La plataforma ha sido aperturada manualmente por el Administrador para toda la institución.',
        isWithinDates: true,
        startDateFormatted: startFormatted,
        endDateFormatted: endFormatted
      };
    } else {
      return {
        isAccessible: false,
        status: 'closed_manual',
        statusLabel: 'Plataforma Cerrada por el Administrador',
        reason: config.closedReason || 'La plataforma se encuentra cerrada temporalmente por disposición del Administrador institucional.',
        isWithinDates: false,
        startDateFormatted: startFormatted,
        endDateFormatted: endFormatted
      };
    }
  }

  // Scheduled mode
  const now = new Date();
  const start = config.startDate ? new Date(config.startDate) : null;
  const end = config.endDate ? new Date(config.endDate) : null;

  if (start && now < start) {
    return {
      isAccessible: false,
      status: 'closed_before',
      statusLabel: 'Apertura Próxima (No Disponible)',
      reason: `La plataforma aún no está habilitada. La fecha oficial de apertura indicada por el Administrador es el ${startFormatted}.`,
      isWithinDates: false,
      startDateFormatted: startFormatted,
      endDateFormatted: endFormatted
    };
  }

  if (end && now > end) {
    return {
      isAccessible: false,
      status: 'closed_after',
      statusLabel: 'Periodo Concluido (Cerrada)',
      reason: `El periodo de acceso a la plataforma concluyó el ${endFormatted}. Para solicitudes de apertura extraordinaria, contactar al Administrador de la plataforma.`,
      isWithinDates: false,
      startDateFormatted: startFormatted,
      endDateFormatted: endFormatted
    };
  }

  if (!config.isOpen) {
    return {
      isAccessible: false,
      status: 'closed_manual',
      statusLabel: 'Acceso Pausado por el Administrador',
      reason: config.closedReason || 'La plataforma se encuentra pausada temporalmente por el Administrador institucional.',
      isWithinDates: true,
      startDateFormatted: startFormatted,
      endDateFormatted: endFormatted
    };
  }

  return {
    isAccessible: true,
    status: 'open',
    statusLabel: 'Plataforma Aperturada',
    reason: `La plataforma se encuentra abierta en el periodo oficial: del ${startFormatted} al ${endFormatted}.`,
    isWithinDates: true,
    startDateFormatted: startFormatted,
    endDateFormatted: endFormatted
  };
}
