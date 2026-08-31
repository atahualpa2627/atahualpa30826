/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Building2, BookOpen, Users, Key, Plus, Trash2, Edit2, Save, 
  ShieldCheck, Lock, CheckCircle, Search, FileSpreadsheet, Eye, EyeOff, 
  RefreshCw, Printer, Wand2, Sparkles, Copy, Check, GraduationCap, 
  Award, X, ShieldAlert, CheckSquare, Layers, Clock, AlertCircle, Camera,
  CheckCircle2, HelpCircle, Sliders, Download, AlertTriangle, FileText, ArrowRight
} from 'lucide-react';
import * as XLSX from 'xlsx';
import PhotoUpload from './PhotoUpload';
import { Student, Docente, TeacherCredential } from '../types';
import { SUBJECTS_BY_LEVEL, EducationalLevel, SUBJECTS, getLevelFromGrade, DEFAULT_GRADE_SUBJECT_TEACHERS } from '../data';
import { generateAutoPasscode, autoAssignAllCredentials } from '../utils/credentials';

export interface CourseItem {
  id: string;
  name: string;
  tutorDocente: string;
  room?: string;
  session?: 'Matutina' | 'Vespertina' | 'Nocturna';
}

export const LOEI_ACADEMIC_AREAS = [
  'Matemáticas y Lógica',
  'Lengua y Literatura',
  'Ciencias Naturales y Experimentales',
  'Ciencias Sociales e Historia',
  'Lengua Extranjera (Inglés / Francés)',
  'Educación Cultural y Artística',
  'Educación Física y Deporte',
  'Informática, Computación y Robótica',
  'Emprendimiento, Gestión y Finanzas',
  'Acompañamiento Integral en el Aula',
  'Área Optativa / Interdisciplinaria'
];

export const LEVEL_METADATA: Record<EducationalLevel, { title: string; range: string; grades: string; iconBg: string; badgeColor: string }> = {
  Preparatoria: { 
    title: 'Subnivel Preparatoria (1ro EGB)', 
    range: '1ro Grado EGB', 
    grades: '1ro de Básica', 
    iconBg: 'bg-amber-500',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300'
  },
  Elemental: { 
    title: 'Educación General Básica Elemental', 
    range: '2do, 3ro y 4to Grado EGB', 
    grades: '2do a 4to de Básica', 
    iconBg: 'bg-emerald-600',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300'
  },
  Media: { 
    title: 'Educación General Básica Media', 
    range: '5to, 6to y 7mo Grado EGB', 
    grades: '5to a 7mo de Básica', 
    iconBg: 'bg-blue-600',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-300'
  },
  Superior: { 
    title: 'Educación General Básica Superior', 
    range: '8vo, 9no y 10mo Grado EGB', 
    grades: '8vo a 10mo de Básica', 
    iconBg: 'bg-indigo-600',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-300'
  },
  Bachillerato: { 
    title: 'Bachillerato General Unificado (BGU)', 
    range: '1ero, 2do y 3ero Curso BGU', 
    grades: '1ero a 3ero de Bachillerato', 
    iconBg: 'bg-purple-600',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-300'
  }
};

export const LEVEL_PRESETS: Record<EducationalLevel, { name: string; area: string; hours: number; description: string }[]> = {
  Preparatoria: [
    { name: 'Identidad y Autonomía', area: 'Acompañamiento Integral en el Aula', hours: 4, description: 'Desarrollo de la identidad y autonomía personal' },
    { name: 'Convivencia', area: 'Ciencias Sociales e Historia', hours: 4, description: 'Interacción social y normas de convivencia' },
    { name: 'Descubrimiento y Comprensión del Medio Natural y Cultural', area: 'Ciencias Naturales y Experimentales', hours: 4, description: 'Exploración del entorno natural y cultural' },
    { name: 'Relaciones Lógico-Matemáticas', area: 'Matemáticas y Lógica', hours: 5, description: 'Nociones espaciales, temporales y numéricas' },
    { name: 'Comprensión y Expresión Oral y Escrita', area: 'Lengua y Literatura', hours: 5, description: 'Desarrollo del lenguaje y expresión comunicativa' },
    { name: 'Educación Cultural y Artística', area: 'Educación Cultural y Artística', hours: 3, description: 'Expresión plástica, musical y escénica' },
    { name: 'Educación Física', area: 'Educación Física y Deporte', hours: 5, description: 'Esquema corporal y motricidad gruesa' },
    { name: 'Inglés', area: 'Lengua Extranjera (Inglés / Francés)', hours: 3, description: 'Introducción al idioma inglés' },
    { name: 'Proyectos Escolares', area: 'Área Optativa / Interdisciplinaria', hours: 2, description: 'Proyectos integradores e interdisciplinarios' }
  ],
  Elemental: [
    { name: 'Lectura Guiada y Animación', area: 'Lengua y Literatura', hours: 3, description: 'Desarrollo de fluidez lectora y comprensión inicial' },
    { name: 'Robótica y Pensamiento Lógico Inicial', area: 'Informática, Computación y Robótica', hours: 2, description: 'Introducción a secuencias y lógica con material lúdico' },
    { name: 'Educación Emocional y Convivencia', area: 'Acompañamiento Integral en el Aula', hours: 2, description: 'Habilidades socioemocionales, valores y empatía' },
    { name: 'Expresión Corporal y Danza', area: 'Educación Cultural y Artística', hours: 2, description: 'Ritmo, motricidad y expresión artística corporal' },
    { name: 'Inglés Fonético Lúdico', area: 'Lengua Extranjera (Inglés / Francés)', hours: 3, description: 'Vocabulario y fonética inglesa mediante canciones y juegos' }
  ],
  Media: [
    { name: 'Animación a la Lectura y Redacción Creativa', area: 'Lengua y Literatura', hours: 3, description: 'Taller de producción escrita y comprensión de textos' },
    { name: 'Computación y Habilidades Digitales', area: 'Informática, Computación y Robótica', hours: 3, description: 'Herramientas ofimáticas, mecanografía e investigación web' },
    { name: 'Educación Financiera Inicial', area: 'Emprendimiento, Gestión y Finanzas', hours: 2, description: 'Ahorro, presupuesto personal y economía familiar' },
    { name: 'Ajedrez Escolar y Razonamiento Lógico', area: 'Matemáticas y Lógica', hours: 2, description: 'Estrategia, concentración y resolución analítica' },
    { name: 'Ecología, Huertos Escolares y Sostenibilidad', area: 'Ciencias Naturales y Experimentales', hours: 2, description: 'Proyectos ambientales y cuidado de la naturaleza' }
  ],
  Superior: [
    { name: 'Robótica, Programación y Pensamiento Computacional', area: 'Informática, Computación y Robótica', hours: 3, description: 'Algoritmos, Scratch, Python y automatización básica' },
    { name: 'Lectura Crítica y Ensayística', area: 'Lengua y Literatura', hours: 3, description: 'Análisis argumentativo y redacción académica formativa' },
    { name: 'Acompañamiento Integral y Orientación Vocacional', area: 'Acompañamiento Integral en el Aula', hours: 2, description: 'Tutoría grupal, proyecto de vida y liderazgo' },
    { name: 'Francés como Segunda Lengua Extranjera', area: 'Lengua Extranjera (Inglés / Francés)', hours: 3, description: 'Competencia comunicativa básica en lengua francesa' },
    { name: 'Razonamiento Lógico Matemático y Estadística', area: 'Matemáticas y Lógica', hours: 3, description: 'Pensamiento abstracto, probabilidad y modelado' },
    { name: 'Proyectos Interdisciplinarios STEAM', area: 'Ciencias Naturales y Experimentales', hours: 3, description: 'Integración práctica de ciencias, tecnología, arte y matemáticas' }
  ],
  Bachillerato: [
    { name: 'Lectura Crítica, Redacción Académica y APA', area: 'Lengua y Literatura', hours: 3, description: 'Ensayos científicos, normas de citación e investigación' },
    { name: 'Informática Aplicada y Ciencia de Datos', area: 'Informática, Computación y Robótica', hours: 3, description: 'Hojas de cálculo avanzadas, bases de datos y análisis' },
    { name: 'Investigación Científica y Metodología', area: 'Ciencias Naturales y Experimentales', hours: 3, description: 'Diseño de experimentos y proyectos de grado de titulación' },
    { name: 'Educación Financiera, Tributación y Emprendimiento', area: 'Emprendimiento, Gestión y Finanzas', hours: 3, description: 'Planes de negocio, finanzas y declaraciones SRI' },
    { name: 'Dibujo Técnico y Geometría Descriptiva', area: 'Matemáticas y Lógica', hours: 3, description: 'Planos técnicos, vistas ortogonales y diseño asistido' },
    { name: 'Francés Técnico y Comunicativo', area: 'Lengua Extranjera (Inglés / Francés)', hours: 3, description: 'Competencia lingüística B1 en lengua francesa' },
    { name: 'Anatomía, Fisiología y Salud Comunitaria', area: 'Ciencias Naturales y Experimentales', hours: 3, description: 'Fundamentos de medicina, nutrición y primeros auxilios' }
  ]
};

export function getSubjectAreaName(subject: string): string {
  const s = subject.toLowerCase();
  if (s.includes('matemática') || s.includes('lógica') || s.includes('álgebra') || s.includes('geometría') || s.includes('ajedrez') || s.includes('estadística')) return 'Matemáticas y Lógica';
  if (s.includes('lengua') || s.includes('literatura') || s.includes('lectura') || s.includes('redacción') || s.includes('escritura') || s.includes('ensayo') || s.includes('apa')) return 'Lengua y Literatura';
  if (s.includes('ciencias') || s.includes('naturales') || s.includes('biología') || s.includes('química') || s.includes('física') || s.includes('anatomía') || s.includes('salud') || s.includes('ecología') || s.includes('investigación') || s.includes('steam')) return 'Ciencias Naturales y Experimentales';
  if (s.includes('sociales') || s.includes('historia') || s.includes('filosofía') || s.includes('ciudadanía') || s.includes('cívica') || s.includes('geografía') || s.includes('sociología')) return 'Ciencias Sociales e Historia';
  if (s.includes('inglés') || s.includes('francés') || s.includes('idioma') || s.includes('extranjera')) return 'Lengua Extranjera (Inglés / Francés)';
  if (s.includes('artística') || s.includes('cultural') || s.includes('música') || s.includes('dibujo') || s.includes('danza') || s.includes('teatro') || s.includes('arte')) return 'Educación Cultural y Artística';
  if (s.includes('educación física') || s.includes('deporte') || (s.includes('física') && !s.includes('química') && !s.includes('matemática')) || s.includes('corporal')) return 'Educación Física y Deporte';
  if (s.includes('computación') || s.includes('informática') || s.includes('robótica') || s.includes('tecnología') || s.includes('programación') || s.includes('datos') || s.includes('digital')) return 'Informática, Computación y Robótica';
  if (s.includes('emprendimiento') || s.includes('gestión') || s.includes('financiera') || s.includes('finanzas') || s.includes('economía') || s.includes('tributación')) return 'Emprendimiento, Gestión y Finanzas';
  if (s.includes('acompañamiento') || s.includes('tutoría') || s.includes('emocional') || s.includes('orientación') || s.includes('convivencia') || s.includes('vida')) return 'Acompañamiento Integral en el Aula';
  return 'Área Optativa / Interdisciplinaria';
}

export const DEFAULT_INSTITUTIONAL_COURSES: CourseItem[] = [
  { id: 'c-0', name: '1ro Año de Básica - Paralelo A', tutorDocente: 'Lic. Mariela Garcés', room: 'Aula 100', session: 'Matutina' },
  { id: 'c-1', name: '2do Año de Básica - Paralelo A', tutorDocente: 'MSc. Mayra Tituaña', room: 'Aula 101', session: 'Matutina' },
  { id: 'c-2', name: '3ro Año de Básica - Paralelo A', tutorDocente: 'Lic. Patricia Martinez', room: 'Aula 102', session: 'Matutina' },
  { id: 'c-3', name: '4to Año de Básica - Paralelo A', tutorDocente: 'Lic. Tatiana Cabezas', room: 'Aula 103', session: 'Matutina' },
  { id: 'c-4', name: '5to Año de Básica - Paralelo A', tutorDocente: 'Prof. Alicia Bolaños', room: 'Aula 104', session: 'Matutina' },
  { id: 'c-5', name: '6to Año de Básica - Paralelo A', tutorDocente: 'MSc. Juan Vargas', room: 'Aula 105', session: 'Matutina' },
  { id: 'c-6', name: '7mo Año de Básica - Paralelo A', tutorDocente: 'MSc. Rosa Ortíz', room: 'Aula 106', session: 'Matutina' },
  { id: 'c-7', name: '8vo Año de Básica - Paralelo A', tutorDocente: 'MSc. Reinaldo Rosado', room: 'Aula 201', session: 'Matutina' },
  { id: 'c-8', name: '9no Año de Básica - Paralelo A', tutorDocente: 'MSc. Andrés R. Carvajal P.', room: 'Aula 202', session: 'Matutina' },
  { id: 'c-9', name: '10mo Año de Básica - Paralelo A', tutorDocente: 'MSc. Gloria Vasquez', room: 'Aula 12', session: 'Matutina' },
  { id: 'c-10', name: '1ero de Bachillerato - Paralelo A', tutorDocente: 'Lic. Mónica Nuñez', room: 'Aula B1', session: 'Matutina' },
  { id: 'c-11', name: '2do de Bachillerato - Paralelo A', tutorDocente: 'Ing. Diana Pineda', room: 'Aula B2', session: 'Matutina' },
  { id: 'c-12', name: '3ero de Bachillerato - Paralelo A', tutorDocente: 'Lic. Diego Lapuerta', room: 'Aula B3', session: 'Matutina' }
];

export const DEFAULT_INSTITUTIONAL_TEACHERS: Docente[] = [
  {
    id: 'doc-0',
    name: 'Lic. Mariela Garcés',
    email: 'mariela.garces@educacion.gob.ec',
    phone: '+593 997074695',
    specialty: 'Preparatoria',
    assignedCourses: ['1ro Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-1',
    name: 'MSc. Andrés R. Carvajal P.',
    email: 'andres.carvajal@educacion.gob.ec',
    phone: '+593 99 4548368',
    specialty: 'Matemáticas / Rectoría',
    assignedCourses: ['9no Año de Básica - Paralelo A', '8vo Año de Básica - Paralelo A', '3ero de Bachillerato - Paralelo A', '10mo Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-2',
    name: 'Ing. Diana Pineda',
    email: 'diana.pineda@educacion.gob.ec',
    phone: '+593 99 155 9357',
    specialty: 'Lengua y Literatura',
    assignedCourses: ['2do de Bachillerato - Paralelo A', '3ero de Bachillerato - Paralelo A', '10mo Año de Básica - Paralelo A', '1ero de Bachillerato - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-3',
    name: 'Lic. Regina Vaca',
    email: 'regina.vaca@educacion.gob.ec',
    phone: '+593 99 305 6192',
    specialty: 'Ciencias Naturales / Química / Biología',
    assignedCourses: ['9no Año de Básica - Paralelo A', '10mo Año de Básica - Paralelo A', '1ero de Bachillerato - Paralelo A', '2do de Bachillerato - Paralelo A', '3ero de Bachillerato - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-4',
    name: 'Lic. Diego Lapuerta',
    email: 'diego.lapuerta@educacion.ec',
    phone: '+593 98 702 7210',
    specialty: 'Inglés',
    assignedCourses: ['3ero de Bachillerato - Paralelo A', '2do Año de Básica - Paralelo A', '3ro Año de Básica - Paralelo A', '4to Año de Básica - Paralelo A', '8vo Año de Básica - Paralelo A', '9no Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-5',
    name: 'MSc. Mayra Tituaña',
    email: 'mayra.tituana@educacion.gob.ec',
    phone: '+593 96 885 2079',
    specialty: 'Educación Elemental (2do)',
    assignedCourses: ['2do Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-6',
    name: 'Lic. Patricia Martinez',
    email: 'zulma.martinez@educacion.gob.ec',
    phone: '+593 98 303 2944',
    specialty: 'Educación Elemental (3ro)',
    assignedCourses: ['3ro Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-7',
    name: 'Lic. Tatiana Cabezas',
    email: 'lucia.cabezas@educacion.gob.ec',
    phone: '+593 98 391 3431',
    specialty: 'Educación Elemental (4to)',
    assignedCourses: ['4to Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-8',
    name: 'Prof. Alicia Bolaños',
    email: 'alicia.bolanos@educacion.gob.ec',
    phone: '+593 99 504 5961',
    specialty: 'Educación Media (5to)',
    assignedCourses: ['5to Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-9',
    name: 'MSc. Juan Vargas',
    email: 'juan.vargasc@educacion.gob.ec',
    phone: '+593 98 114 2185',
    specialty: 'Educación Media (6to)',
    assignedCourses: ['6to Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-10',
    name: 'MSc. Rosa Ortíz',
    email: 'rosa.ortiza@educacion.gob.ec',
    phone: '+593 99 479 1275',
    specialty: 'Educación Media (7mo)',
    assignedCourses: ['7mo Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-11',
    name: 'MSc. Reinaldo Rosado',
    email: 'reinaldo.rosado@educacion.gob.ec',
    phone: '+593 99 821 7806',
    specialty: 'Educación Física',
    assignedCourses: ['8vo Año de Básica - Paralelo A', '2do Año de Básica - Paralelo A', '3ro Año de Básica - Paralelo A', '4to Año de Básica - Paralelo A', '5to Año de Básica - Paralelo A', '6to Año de Básica - Paralelo A', '7mo Año de Básica - Paralelo A', '9no Año de Básica - Paralelo A', '10mo Año de Básica - Paralelo A', '1ero de Bachillerato - Paralelo A', '2do de Bachillerato - Paralelo A', '3ero de Bachillerato - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-12',
    name: 'Lic. Esperanza Delgado',
    email: 'esperanzan.delgado@educacion.gob.ec',
    phone: '+593 98 435 9343',
    specialty: 'Emprendimiento y Gestión / Filosofía',
    assignedCourses: ['1ero de Bachillerato - Paralelo A', '2do de Bachillerato - Paralelo A', '3ero de Bachillerato - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-13',
    name: 'Lic. Mónica Nuñez',
    email: 'monicaf.nunez@educacion.gob.ec',
    phone: '+593 98 443 6839',
    specialty: 'Inglés',
    assignedCourses: ['1ero de Bachillerato - Paralelo A', '5to Año de Básica - Paralelo A', '6to Año de Básica - Paralelo A', '7mo Año de Básica - Paralelo A', '8vo Año de Básica - Paralelo A', '9no Año de Básica - Paralelo A', '10mo Año de Básica - Paralelo A', '2do de Bachillerato - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-14',
    name: 'MSc. Javier Lima',
    email: 'jhon.lima@educacion.gob.ec',
    phone: '+593 99 119 9944',
    specialty: 'Física / Matemáticas',
    assignedCourses: ['8vo Año de Básica - Paralelo A', '1ero de Bachillerato - Paralelo A', '2do de Bachillerato - Paralelo A', '3ero de Bachillerato - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-15',
    name: 'MSc. Gloria Vasquez',
    email: 'gloriae.vasquez@educacion.gob.ec',
    phone: '+593 98 902 5760',
    specialty: 'Estudios Sociales / Historia',
    assignedCourses: ['10mo Año de Básica - Paralelo A', '8vo Año de Básica - Paralelo A', '9no Año de Básica - Paralelo A', '1ero de Bachillerato - Paralelo A', '2do de Bachillerato - Paralelo A', '3ero de Bachillerato - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-16',
    name: 'MSc. Marcelo Delgado',
    email: 'juanm.delgado@educacion.gob.ec',
    phone: '+593 99 893 8240',
    specialty: 'Educación Cultural y Artística',
    assignedCourses: ['3ro Año de Básica - Paralelo A', '4to Año de Básica - Paralelo A', '5to Año de Básica - Paralelo A', '6to Año de Básica - Paralelo A', '7mo Año de Básica - Paralelo A', '8vo Año de Básica - Paralelo A', '9no Año de Básica - Paralelo A', '10mo Año de Básica - Paralelo A', '1ero de Bachillerato - Paralelo A', '2do de Bachillerato - Paralelo A'],
    status: 'Activo'
  }
];

interface GestionInstitucionalProps {
  students: Student[];
  courses: CourseItem[];
  onUpdateCourses: (courses: CourseItem[]) => void;
  teachers: Docente[];
  onUpdateTeachers: (teachers: Docente[]) => void;
  credentials: TeacherCredential[];
  onUpdateCredentials: (credentials: TeacherCredential[]) => void;
  onResetCredentialsToDefaults: () => void;
  loggedTeacherName: string | null;
  onTeacherLogin: (course: string, teacherName: string) => void;
  levelSubjects?: Record<EducationalLevel, string[]>;
  onUpdateLevelSubjects?: (levelSubjects: Record<EducationalLevel, string[]> | ((prev: Record<EducationalLevel, string[]>) => Record<EducationalLevel, string[]>)) => void;
  gradeSubjectTeachers?: Record<string, string>;
  onUpdateGradeSubjectTeachers?: (teachers: Record<string, string> | ((prev: Record<string, string>) => Record<string, string>)) => void;
  onSaveCentralDatabase?: () => Promise<void>;
}

export default function GestionInstitucional({
  students,
  courses,
  onUpdateCourses,
  teachers,
  onUpdateTeachers,
  credentials,
  onUpdateCredentials,
  onResetCredentialsToDefaults,
  loggedTeacherName,
  onTeacherLogin,
  levelSubjects: propsLevelSubjects,
  onUpdateLevelSubjects,
  gradeSubjectTeachers: propsGradeSubjectTeachers,
  onUpdateGradeSubjectTeachers,
  onSaveCentralDatabase
}: GestionInstitucionalProps) {

  // Check creator identity
  const isCreator = loggedTeacherName && (
    loggedTeacherName.toLowerCase().includes('andrés carvajal') || 
    loggedTeacherName.toLowerCase().includes('andres carvajal') ||
    loggedTeacherName.toLowerCase().includes('carvajal')
  );

  // Unlock password state for non-creators
  const [passwordInput, setPasswordInput] = useState('');
  const [unlockError, setUnlockError] = useState('');

  const handleUnlockCreator = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === 'Andy220667#12') {
      onTeacherLogin('10mo Año de Básica - Paralelo A', 'MSc. Andrés R. Carvajal P.');
      setPasswordInput('');
      setUnlockError('');
    } else {
      setUnlockError('Clave de seguridad máster incorrecta. Por favor intente nuevamente.');
    }
  };

  // Sub-tab selection inside Gestion Institucional
  const [activeSubTab, setActiveSubTab] = useState<'courses' | 'matrix' | 'teachers' | 'passcodes'>('courses');

  // ================= 1. COURSES MANAGEMENT STATES =================
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [courseNameInput, setCourseNameInput] = useState('');
  const [courseTutorInput, setCourseTutorInput] = useState('');
  const [courseRoomInput, setCourseRoomInput] = useState('Aula 101');
  const [courseSessionInput, setCourseSessionInput] = useState<'Matutina' | 'Vespertina' | 'Nocturna'>('Matutina');

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseNameInput.trim()) return;

    if (editingCourse) {
      const updated = courses.map(c => c.id === editingCourse.id ? {
        ...c,
        name: courseNameInput.trim(),
        tutorDocente: courseTutorInput.trim() || 'Docente Asignado',
        room: courseRoomInput.trim(),
        session: courseSessionInput
      } : c);
      onUpdateCourses(updated);
      setEditingCourse(null);
    } else {
      const newCourse: CourseItem = {
        id: `c-${Date.now()}`,
        name: courseNameInput.trim(),
        tutorDocente: courseTutorInput.trim() || 'Docente Asignado',
        room: courseRoomInput.trim(),
        session: courseSessionInput
      };
      onUpdateCourses([...courses, newCourse]);

      // Also ensure a credential slot exists for this course
      const existingCred = credentials.find(cr => cr.courseName === newCourse.name);
      if (!existingCred) {
        const newCred: TeacherCredential = {
          id: `cred-${Date.now()}`,
          courseName: newCourse.name,
          tutorName: newCourse.tutorDocente,
          passcode: generateAutoPasscode(newCourse.name, newCourse.tutorDocente),
          updatedAt: new Date().toISOString()
        };
        onUpdateCredentials([...credentials, newCred]);
      }
    }

    setCourseNameInput('');
    setCourseTutorInput('');
    setCourseRoomInput('Aula 101');
    setShowAddCourseModal(false);
  };

  const handleDeleteCourse = (courseId: string, courseName: string) => {
    onUpdateCourses(courses.filter(c => c.id !== courseId));
    onUpdateCredentials(credentials.filter(c => c.courseName !== courseName));
  };

  const handleExportCoursesExcel = () => {
    const data = courses.map((c, idx) => {
      const studentCount = students.filter(s => s.grade === c.name).length;
      return {
        'Nº': idx + 1,
        'Curso / Paralelo': c.name,
        'Docente Tutor': c.tutorDocente,
        'Aula Asignada': c.room || 'Sin Aula',
        'Jornada': c.session || 'Matutina',
        'Total Estudiantes': studentCount
      };
    });
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Cursos Institucionales");
    XLSX.writeFile(wb, `Cursos_Unidad_Educativa_Atahualpa_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // ================= 2. CURRICULUM MATRIX STATES =================
  const [selectedLevel, setSelectedLevel] = useState<EducationalLevel>('Superior');
  const [toastMessage, setToastMessage] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Local fallback if levelSubjects prop isn't passed
  const [localLevelSubjects, setLocalLevelSubjects] = useState<Record<EducationalLevel, string[]>>(() => {
    const cached = localStorage.getItem('school_level_subjects');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // fallback
      }
    }
    return SUBJECTS_BY_LEVEL;
  });

  const levelSubjects = propsLevelSubjects || localLevelSubjects;

  const handleUpdateLevelSubjectsState = (
    updater: (prev: Record<EducationalLevel, string[]>) => Record<EducationalLevel, string[]>
  ) => {
    if (onUpdateLevelSubjects) {
      onUpdateLevelSubjects(updater);
    } else {
      setLocalLevelSubjects(prev => {
        const next = updater(prev);
        localStorage.setItem('school_level_subjects', JSON.stringify(next));
        return next;
      });
    }
  };

  const [customHours, setCustomHours] = useState<Record<string, number>>(() => {
    const cached = localStorage.getItem('school_malla_hours');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // fallback
      }
    }
    return {
      'Matemáticas': 6,
      'Lengua y Literatura': 6,
      'Ciencias Naturales': 4,
      'Estudios Sociales': 4,
      'Inglés': 5,
      'Educación Física': 3,
      'Computación': 2,
      'Identidad y Autonomía': 2,
      'Convivencia': 2,
      'Descubrimiento y Comprensión del Medio Natural y Cultural': 3,
      'Relaciones Lógico-Matemáticas': 5,
      'Comprensión y Expresión Oral y Escrita': 5,
      'Educación Cultural y Artística': 3,
      'Proyectos Escolares': 2,
      'Acompañamiento Integral en el Aula': 2,
      'Animación a la Lectura': 3
    };
  });

  const [specialistTeachersByLevel, setSpecialistTeachersByLevel] = useState<Record<string, string>>(() => {
    const cached = localStorage.getItem('school_malla_specialists');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        return {};
      }
    }
    return {};
  });

  // Modal and form states for adding new subjects
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectLevel, setNewSubjectLevel] = useState<EducationalLevel>('Superior');
  const [newSubjectHours, setNewSubjectHours] = useState<number>(4);
  const [newSubjectArea, setNewSubjectArea] = useState<string>('Matemáticas y Lógica');
  const [newSubjectTeacher, setNewSubjectTeacher] = useState<string>('');
  const [newSubjectType, setNewSubjectType] = useState<'Tronco Común LOEI' | 'Optativa Institucional' | 'Complementaria / Proyecto'>('Optativa Institucional');
  const [newSubjectIsOptativa, setNewSubjectIsOptativa] = useState<boolean>(true);
  
  // Quick presets drawer and search
  const [showPresetsDrawer, setShowPresetsDrawer] = useState(false);
  const [matrixSearchQuery, setMatrixSearchQuery] = useState('');

  // Malla View Mode: 'course' (view and assign by course) or 'level' (view base curriculum by level)
  const [mallaViewMode, setMallaViewMode] = useState<'course' | 'level'>('course');
  const [selectedMallaCourseId, setSelectedMallaCourseId] = useState<string>(() => courses[0]?.id || 'c-9');

  // Direct Central Database Sync state
  const [isSavingCentralDb, setIsSavingCentralDb] = useState(false);

  const handleSaveCentralDatabaseDirectly = async () => {
    setIsSavingCentralDb(true);
    try {
      if (onSaveCentralDatabase) {
        await onSaveCentralDatabase();
      } else {
        const payload = {
          courses,
          teachers,
          credentials,
          gradeSubjectTeachers: propsGradeSubjectTeachers,
          levelSubjects,
          students
        };
        await fetch('/api/db', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }
      showToast('¡Todas las modificaciones, ingresos de docentes, cursos, mallas y asignaciones se guardaron con éxito en la Base de Datos Central!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Cambios guardados en el almacenamiento institucional local.', 'info');
    } finally {
      setIsSavingCentralDb(false);
    }
  };

  // Assign specialist or area teacher to a course's subject
  const handleAssignTeacherToCourseSubject = (courseName: string, subjectName: string, teacherName: string) => {
    const key = `${courseName} - ${subjectName}`;
    
    // 1. Update gradeSubjectTeachers state
    if (onUpdateGradeSubjectTeachers) {
      onUpdateGradeSubjectTeachers(prev => {
        const next = { ...prev, [key]: teacherName };
        localStorage.setItem('school_grade_subject_teachers', JSON.stringify(next));
        return next;
      });
    }

    // 2. Ensure the teacher's assignedCourses list has this course
    if (teacherName && teacherName !== 'Por Asignar') {
      const updatedTeachers = teachers.map(t => {
        if (t.name.toLowerCase().trim() === teacherName.toLowerCase().trim()) {
          const currentAssigned = t.assignedCourses || [];
          if (!currentAssigned.some(c => c.toLowerCase().trim() === courseName.toLowerCase().trim())) {
            return {
              ...t,
              assignedCourses: [...currentAssigned, courseName]
            };
          }
        }
        return t;
      });
      onUpdateTeachers(updatedTeachers);
      localStorage.setItem('school_teachers_list', JSON.stringify(updatedTeachers));
    }

    showToast(`Docente "${teacherName}" asignado a "${subjectName}" en ${courseName}.`, 'success');
  };

  // Export Course Specific Malla to Excel
  const handleExportCourseMallaExcel = (course: CourseItem) => {
    const level = getLevelFromGrade(course.name);
    const list = levelSubjects[level] || [];
    const rows = list.map((subj, idx) => {
      const hours = customHours[subj] || (idx % 2 === 0 ? 5 : 4);
      const key = `${course.name} - ${subj}`;
      const teacher = (propsGradeSubjectTeachers && propsGradeSubjectTeachers[key]) || DEFAULT_GRADE_SUBJECT_TEACHERS[key] || course.tutorDocente || 'Por Asignar';
      const isStandard = (SUBJECTS_BY_LEVEL[level] || []).includes(subj);
      return {
        'Curso / Paralelo': course.name,
        'Docente Tutor': course.tutorDocente,
        'Nº': idx + 1,
        'Asignatura': subj,
        'Carga Horaria Semanal': `${hours} horas/semana`,
        'Docente Asignado': teacher,
        'Área Académica': getSubjectAreaName(subj),
        'Tipo LOEI': isStandard ? 'Tronco Común LOEI' : 'Optativa Institucional'
      };
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, course.name.substring(0, 30));
    XLSX.writeFile(wb, `Malla_${course.name.replace(/[^a-zA-Z0-9]/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`);
    showToast(`Malla de ${course.name} exportada en Excel.`, 'success');
  };

  // Edit / Delete states
  const [subjectToEdit, setSubjectToEdit] = useState<{
    oldName: string;
    name: string;
    level: EducationalLevel;
    hours: number;
    teacher: string;
    area: string;
  } | null>(null);

  const [subjectToDelete, setSubjectToDelete] = useState<{
    name: string;
    level: EducationalLevel;
  } | null>(null);

  const handleUpdateSpecialistTeacher = (level: EducationalLevel, subject: string, teacherName: string) => {
    const key = `${level} - ${subject}`;
    const updated = {
      ...specialistTeachersByLevel,
      [key]: teacherName
    };
    setSpecialistTeachersByLevel(updated);
    localStorage.setItem('school_malla_specialists', JSON.stringify(updated));

    // Also propagate to courses of this level
    if (onUpdateGradeSubjectTeachers) {
      courses
        .filter(c => getLevelFromGrade(c.name) === level)
        .forEach(c => {
          onUpdateGradeSubjectTeachers(prev => ({
            ...prev,
            [`${c.name} - ${subject}`]: teacherName
          }));
        });
    }
    showToast(`Docente "${teacherName || 'Sin asignar'}" asignado para ${subject} en ${level}.`, 'info');
  };

  const handleUpdateSubjectHours = (subject: string, val: number) => {
    const updated = { ...customHours, [subject]: val };
    setCustomHours(updated);
    localStorage.setItem('school_malla_hours', JSON.stringify(updated));
  };

  // Add subject handler
  const handleSaveSubject = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newSubjectName.trim();
    if (!cleanName) {
      showToast('Por favor ingrese el nombre de la asignatura.', 'error');
      return;
    }

    const currentList = levelSubjects[newSubjectLevel] || [];
    if (currentList.some(s => s.toLowerCase() === cleanName.toLowerCase())) {
      showToast(`La asignatura "${cleanName}" ya está registrada en el nivel ${newSubjectLevel}.`, 'error');
      return;
    }

    // Add to level subjects
    const updatedLevelList = [...currentList, cleanName];
    handleUpdateLevelSubjectsState(prev => ({
      ...prev,
      [newSubjectLevel]: updatedLevelList
    }));

    // Update hours
    const updatedHours = { ...customHours, [cleanName]: newSubjectHours || 4 };
    setCustomHours(updatedHours);
    localStorage.setItem('school_malla_hours', JSON.stringify(updatedHours));

    // Update specialist teacher if provided
    if (newSubjectTeacher) {
      const key = `${newSubjectLevel} - ${cleanName}`;
      const updatedSpecs = { ...specialistTeachersByLevel, [key]: newSubjectTeacher };
      setSpecialistTeachersByLevel(updatedSpecs);
      localStorage.setItem('school_malla_specialists', JSON.stringify(updatedSpecs));

      // Propagate to courses
      if (onUpdateGradeSubjectTeachers) {
        courses
          .filter(c => getLevelFromGrade(c.name) === newSubjectLevel)
          .forEach(c => {
            onUpdateGradeSubjectTeachers(prev => ({
              ...prev,
              [`${c.name} - ${cleanName}`]: newSubjectTeacher
            }));
          });
      }
    }

    showToast(`¡Asignatura "${cleanName}" (${newSubjectHours}h/sem) agregada exitosamente al nivel ${newSubjectLevel}!`, 'success');
    setNewSubjectName('');
    setNewSubjectHours(4);
    setNewSubjectTeacher('');
    setShowAddSubjectModal(false);
  };

  // Quick Add Preset
  const handleQuickAddPreset = (preset: { name: string; hours: number; area: string }, level: EducationalLevel) => {
    const currentList = levelSubjects[level] || [];
    if (currentList.some(s => s.toLowerCase() === preset.name.toLowerCase())) {
      showToast(`"${preset.name}" ya está incorporada en el nivel ${level}.`, 'info');
      return;
    }

    const updatedLevelList = [...currentList, preset.name];
    handleUpdateLevelSubjectsState(prev => ({
      ...prev,
      [level]: updatedLevelList
    }));

    const updatedHours = { ...customHours, [preset.name]: preset.hours };
    setCustomHours(updatedHours);
    localStorage.setItem('school_malla_hours', JSON.stringify(updatedHours));

    showToast(`"${preset.name}" incorporada a la malla de ${level} (${preset.hours}h/semana).`, 'success');
  };

  // Save Edit Subject
  const handleSaveEditSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectToEdit) return;
    const cleanName = subjectToEdit.name.trim();
    if (!cleanName) return;

    const level = subjectToEdit.level;
    const currentList = levelSubjects[level] || [];

    if (cleanName.toLowerCase() !== subjectToEdit.oldName.toLowerCase() && currentList.some(s => s.toLowerCase() === cleanName.toLowerCase())) {
      showToast(`Ya existe una asignatura llamada "${cleanName}" en el nivel ${level}.`, 'error');
      return;
    }

    if (cleanName !== subjectToEdit.oldName) {
      const updatedList = currentList.map(s => s === subjectToEdit.oldName ? cleanName : s);
      handleUpdateLevelSubjectsState(prev => ({
        ...prev,
        [level]: updatedList
      }));
    }

    // Update hours
    const updatedHours = { ...customHours, [cleanName]: subjectToEdit.hours };
    if (cleanName !== subjectToEdit.oldName && customHours[subjectToEdit.oldName]) {
      delete updatedHours[subjectToEdit.oldName];
    }
    setCustomHours(updatedHours);
    localStorage.setItem('school_malla_hours', JSON.stringify(updatedHours));

    // Update specialist teacher
    if (subjectToEdit.teacher !== undefined) {
      const oldKey = `${level} - ${subjectToEdit.oldName}`;
      const newKey = `${level} - ${cleanName}`;
      const updatedSpecs = { ...specialistTeachersByLevel };
      if (oldKey !== newKey) delete updatedSpecs[oldKey];
      updatedSpecs[newKey] = subjectToEdit.teacher;
      setSpecialistTeachersByLevel(updatedSpecs);
      localStorage.setItem('school_malla_specialists', JSON.stringify(updatedSpecs));
    }

    showToast(`Asignatura "${cleanName}" actualizada correctamente.`, 'success');
    setSubjectToEdit(null);
  };

  // Confirm delete subject
  const handleConfirmDeleteSubject = () => {
    if (!subjectToDelete) return;
    const { name, level } = subjectToDelete;
    const currentList = levelSubjects[level] || [];
    const updatedList = currentList.filter(s => s !== name);

    handleUpdateLevelSubjectsState(prev => ({
      ...prev,
      [level]: updatedList
    }));

    const key = `${level} - ${name}`;
    const updatedSpecs = { ...specialistTeachersByLevel };
    delete updatedSpecs[key];
    setSpecialistTeachersByLevel(updatedSpecs);
    localStorage.setItem('school_malla_specialists', JSON.stringify(updatedSpecs));

    showToast(`Asignatura "${name}" retirada de la malla del nivel ${level}.`, 'success');
    setSubjectToDelete(null);
  };

  // Export Malla to Excel
  const handleExportMallaExcel = () => {
    const rows: any[] = [];
    (['Preparatoria', 'Elemental', 'Media', 'Superior', 'Bachillerato'] as EducationalLevel[]).forEach(lvl => {
      const list = levelSubjects[lvl] || [];
      list.forEach((subj, idx) => {
        const hours = customHours[subj] || (idx % 2 === 0 ? 5 : 4);
        const key = `${lvl} - ${subj}`;
        const autoMatch = teachers.find(t => t.specialty.toLowerCase().includes(subj.toLowerCase()))?.name;
        const teacher = specialistTeachersByLevel[key] !== undefined ? specialistTeachersByLevel[key] : (autoMatch || 'Por Asignar');
        const isStandard = (SUBJECTS_BY_LEVEL[lvl] || []).includes(subj);

        rows.push({
          'Nivel Educativo': `${lvl} (${LEVEL_METADATA[lvl].range})`,
          'Nº': idx + 1,
          'Asignatura': subj,
          'Carga Horaria Semanal': `${hours} horas/sem`,
          'Docente Especialista': teacher,
          'Área Académica': getSubjectAreaName(subj),
          'Tipo LOEI': isStandard ? 'Tronco Común LOEI' : 'Optativa / Complementaria'
        });
      });
    });

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Malla Curricular LOEI");
    XLSX.writeFile(wb, `Malla_Curricular_LOEI_Atahualpa_${new Date().toISOString().split('T')[0]}.xlsx`);
    showToast('Plan de estudios institucional exportado exitosamente en Excel.', 'success');
  };

  // Reset Malla to LOEI Standard
  const handleResetMallaToLOEIBaseline = () => {
    if (confirm(`¿Desea restablecer las asignaturas del nivel ${selectedLevel} al plan estándar del Ministerio de Educación (LOEI)? Se mantendrán las materias oficiales.`)) {
      handleUpdateLevelSubjectsState(prev => ({
        ...prev,
        [selectedLevel]: [...(SUBJECTS_BY_LEVEL[selectedLevel] || [])]
      }));
      showToast(`Malla del nivel ${selectedLevel} restablecida al estándar LOEI oficial.`, 'info');
    }
  };

  // ================= 3. TEACHERS MANAGEMENT STATES =================
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const [teacherSearch, setTeacherSearch] = useState('');
  const [teacherNameInput, setTeacherNameInput] = useState('');
  const [teacherEmailInput, setTeacherEmailInput] = useState('');
  const [teacherPhoneInput, setTeacherPhoneInput] = useState('');
  const [teacherSpecialtyInput, setTeacherSpecialtyInput] = useState('');
  const [teacherPhotoInput, setTeacherPhotoInput] = useState('');
  const [teacherStatusInput, setTeacherStatusInput] = useState<'Activo' | 'Licencia' | 'Inactivo'>('Activo');
  const [editingTeacher, setEditingTeacher] = useState<Docente | null>(null);

  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherNameInput.trim()) return;

    if (editingTeacher) {
      const updated = teachers.map(t => t.id === editingTeacher.id ? {
        ...t,
        name: teacherNameInput.trim(),
        email: teacherEmailInput.trim() || `${teacherNameInput.toLowerCase().replace(/\s+/g, '.')}@colegio.edu.ec`,
        phone: teacherPhoneInput.trim() || '+593 99 000 0000',
        specialty: teacherSpecialtyInput.trim() || 'Docente de Área',
        photoUrl: teacherPhotoInput || t.photoUrl,
        status: teacherStatusInput
      } : t);
      onUpdateTeachers(updated);
      setEditingTeacher(null);
    } else {
      const newTeacher: Docente = {
        id: `doc-${Date.now()}`,
        name: teacherNameInput.trim(),
        email: teacherEmailInput.trim() || `${teacherNameInput.toLowerCase().replace(/\s+/g, '.')}@colegio.edu.ec`,
        phone: teacherPhoneInput.trim() || '+593 99 000 0000',
        specialty: teacherSpecialtyInput.trim() || 'Docente de Área',
        photoUrl: teacherPhotoInput || undefined,
        assignedCourses: [],
        status: teacherStatusInput
      };
      onUpdateTeachers([...teachers, newTeacher]);
    }

    setTeacherNameInput('');
    setTeacherEmailInput('');
    setTeacherPhoneInput('');
    setTeacherSpecialtyInput('');
    setTeacherPhotoInput('');
    setShowAddTeacherModal(false);
  };

  const handleDeleteTeacher = (id: string, name: string) => {
    if (confirm(`¿Está seguro de eliminar al docente ${name} del sistema?`)) {
      onUpdateTeachers(teachers.filter(t => t.id !== id));
    }
  };

  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(teacherSearch.toLowerCase()) ||
    t.specialty.toLowerCase().includes(teacherSearch.toLowerCase()) ||
    t.email.toLowerCase().includes(teacherSearch.toLowerCase())
  );

  // ================= 4. PASSCODES / CREDENTIALS MANAGEMENT STATES =================
  const [passcodeSearch, setPasscodeSearch] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [copiedCourse, setCopiedCourse] = useState<string | null>(null);

  const togglePasswordVisibility = (courseName: string) => {
    setVisiblePasswords(prev => ({
      ...prev,
      courseName: !prev[courseName]
    }));
  };

  const handleCopyPasscode = (courseName: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCourse(courseName);
    setTimeout(() => setCopiedCourse(null), 2000);
  };

  const handleAutoGeneratePasscode = (courseName: string) => {
    const cred = credentials.find(c => c.courseName === courseName);
    const tutor = cred?.tutorName || 'Docente';
    const newPass = generateAutoPasscode(courseName, tutor);
    const updated = credentials.map(c => c.courseName === courseName ? {
      ...c,
      passcode: newPass,
      updatedAt: new Date().toISOString()
    } : c);
    onUpdateCredentials(updated);
  };

  const handleAutoGenerateAll = () => {
    if (confirm('¿Desea regenerar claves automáticas seguras para TODOS los cursos y paralelos?')) {
      const regenerated = autoAssignAllCredentials(credentials);
      onUpdateCredentials(regenerated);
    }
  };

  const handlePrintCredentials = () => {
    window.print();
  };

  const filteredCredentials = credentials.filter(c => 
    c.courseName.toLowerCase().includes(passcodeSearch.toLowerCase()) ||
    c.tutorName.toLowerCase().includes(passcodeSearch.toLowerCase()) ||
    c.passcode.toLowerCase().includes(passcodeSearch.toLowerCase())
  );

  // Render Lock Screen if not logged in as Creator
  if (!isCreator) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-8 py-12 text-center font-sans max-w-xl mx-auto my-8 animate-fadeIn">
        <div className="mx-auto w-16 h-16 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mb-4 border border-amber-200 shadow-sm">
          <Building2 size={32} />
        </div>
        <div className="space-y-2">
          <span className="p-1 px-3 bg-indigo-50 text-indigo-700 rounded-full text-[10px] font-black uppercase tracking-wider border border-indigo-100">
            Acceso Creador de Plataforma
          </span>
          <h3 className="text-xl font-black text-slate-900 tracking-tight">Módulo de Gestión Institucional</h3>
          <p className="text-slate-600 text-xs max-w-md mx-auto leading-relaxed">
            La creación y edición de <strong>Cursos</strong>, la definición de la <strong>Malla Curricular</strong>, el registro de la <strong>Nómina de Docentes</strong> y la <strong>Asignación de Claves</strong> están reservadas únicamente para el Creador de la Plataforma, <strong>MSc. Andrés R. Carvajal P.</strong>
          </p>
        </div>

        <form onSubmit={handleUnlockCreator} className="mt-6 bg-slate-50 p-5 rounded-2xl border border-slate-200 text-left space-y-3">
          <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider">
            Ingrese la Clave de Seguridad Máster (Creador)
          </label>
          <div className="flex gap-2">
            <input
              type="password"
              placeholder="Clave Máster"
              value={passwordInput}
              onChange={e => setPasswordInput(e.target.value)}
              className="flex-1 p-3 bg-white border border-slate-300 rounded-xl text-xs font-mono font-bold focus:border-indigo-600 focus:outline-none"
            />
            <button
              type="submit"
              className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-1.5 shrink-0"
            >
              <ShieldCheck size={16} />
              <span>Desbloquear</span>
            </button>
          </div>

          {unlockError && (
            <p className="text-[11px] text-rose-600 font-bold bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
              ⚠️ {unlockError}
            </p>
          )}
        </form>

        <div className="mt-8 border-t border-slate-100 pt-4 text-[10px] text-slate-400 font-mono">
          EduGestión Pro • Unidad Educativa Fiscal "Atahualpa"
        </div>
      </div>
    );
  }

  // Render Full Institutional Management Module for Creator
  return (
    <div className="space-y-6 font-sans">
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className={`p-4 rounded-2xl border flex items-center justify-between gap-3 shadow-md transition-all ${
          toastMessage.type === 'success' ? 'bg-emerald-50 text-emerald-900 border-emerald-300' :
          toastMessage.type === 'error' ? 'bg-rose-50 text-rose-900 border-rose-300' :
          'bg-indigo-50 text-indigo-900 border-indigo-300'
        }`}>
          <div className="flex items-center gap-2.5 font-bold text-xs">
            {toastMessage.type === 'success' ? <CheckCircle2 size={18} className="text-emerald-600 shrink-0" /> :
             toastMessage.type === 'error' ? <AlertTriangle size={18} className="text-rose-600 shrink-0" /> :
             <AlertCircle size={18} className="text-indigo-600 shrink-0" />}
            <span>{toastMessage.message}</span>
          </div>
          <button 
            onClick={() => setToastMessage(null)} 
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-black/5 cursor-pointer"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-amber-500 text-slate-950 rounded-2xl flex items-center justify-center font-black shadow-lg shrink-0">
            <Building2 size={28} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[9.5px] font-black bg-amber-400 text-slate-950 px-2 py-0.5 rounded-md uppercase tracking-wider">
                Creador Exclusivo
              </span>
              <span className="text-[9.5px] text-slate-400 font-mono">
                MSc. Andrés R. Carvajal P.
              </span>
            </div>
            <h2 className="text-xl font-black text-white mt-1 tracking-tight">
              Módulo de Gestión Institucional
            </h2>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              Administración centralizada de cursos, mallas curriculares por nivel, plantilla de docentes y seguridad de claves.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={handleSaveCentralDatabaseDirectly}
            disabled={isSavingCentralDb}
            className="p-3 px-4 bg-emerald-500 hover:bg-emerald-600 active:scale-95 disabled:bg-emerald-700 text-slate-950 font-black text-xs rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-2"
            title="Guardar de forma persistente todos los cursos, docentes, mallas y asignaciones en la base de datos central"
          >
            <Save size={16} className={isSavingCentralDb ? 'animate-spin' : ''} />
            <span>{isSavingCentralDb ? 'Guardando Base de Datos...' : 'Guardar Todo en Base de Datos Central'}</span>
          </button>
          
          <div className="flex items-center gap-2 bg-white/10 p-2.5 px-3.5 rounded-xl border border-white/10 text-xs font-bold text-slate-200">
            <ShieldCheck size={16} className="text-emerald-400" />
            <span>Sesión Máster Activa</span>
          </div>
        </div>
      </div>

      {/* Sub-Tabs Switcher */}
      <div className="bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-2">
        {[
          { id: 'courses', label: '1. Creación de Cursos y Paralelos', icon: GraduationCap, count: courses.length },
          { 
            id: 'matrix', 
            label: '2. Malla Curricular y Asignaturas', 
            icon: BookOpen, 
            count: (Object.values(levelSubjects) as string[][]).reduce((acc, curr) => acc + (curr?.length || 0), 0)
          },
          { id: 'teachers', label: '3. Nómina de Docentes', icon: Users, count: teachers.length },
          { id: 'passcodes', label: '4. Asignación de Claves Docentes 🔑', icon: Key, count: credentials.length }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex-1 min-w-[200px] p-3 px-4 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center justify-between gap-2 border ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-700 shadow-md'
                  : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <Icon size={16} />
                <span>{tab.label}</span>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* SUB-TAB 1: CREACIÓN Y GESTIÓN DE CURSOS Y PARALELOS                       */}
      {/* ========================================================================= */}
      {activeSubTab === 'courses' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <GraduationCap className="text-indigo-600" size={20} />
                Catálogo de Cursos y Paralelos Institucionales
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Defina la estructura de aulas, paralelos, jornadas y asigne docentes tutores responsables.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={handleExportCoursesExcel}
                className="p-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <FileSpreadsheet size={15} />
                <span>Exportar Excel Cursos</span>
              </button>
              <button
                onClick={() => {
                  setEditingCourse(null);
                  setCourseNameInput('');
                  setCourseTutorInput('');
                  setCourseRoomInput('Aula 101');
                  setShowAddCourseModal(true);
                }}
                className="p-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Plus size={16} />
                <span>Crear Nuevo Curso</span>
              </button>
            </div>
          </div>

          {/* Courses Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {courses.map((course) => {
              const enrolledStudents = students.filter(s => s.grade === course.name);
              return (
                <div key={course.id} className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3 hover:border-indigo-300 transition-all shadow-2xs group">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[9.5px] font-black uppercase text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                        {course.session || 'Matutina'} • {course.room || 'Sin Aula'}
                      </span>
                      <h4 className="font-extrabold text-sm text-slate-850 mt-1.5 leading-snug">
                        {course.name}
                      </h4>
                    </div>
                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                      <button
                        onClick={() => {
                          setEditingCourse(course);
                          setCourseNameInput(course.name);
                          setCourseTutorInput(course.tutorDocente);
                          setCourseRoomInput(course.room || 'Aula 101');
                          setCourseSessionInput(course.session || 'Matutina');
                          setShowAddCourseModal(true);
                        }}
                        className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                        title="Editar curso"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        id={`btn-del-course-${course.id}`}
                        onClick={() => handleDeleteCourse(course.id, course.name)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Eliminar curso"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200/80 space-y-1.5 text-xs text-slate-600 font-medium">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[11px]">Tutor Responsable:</span>
                      <span className="font-bold text-slate-800">{course.tutorDocente}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 text-[11px]">Alumnos Matriculados:</span>
                      <span className="p-0.5 px-2 bg-emerald-100 text-emerald-800 rounded-md font-bold text-[11px]">
                        {enrolledStudents.length} estudiantes
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 2: MALLA CURRICULAR Y ASIGNATURAS POR CURSO / NIVEL               */}
      {/* ========================================================================= */}
      {activeSubTab === 'matrix' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          
          {/* Header & View Mode Switcher */}
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1 px-2.5 bg-indigo-50 text-indigo-700 rounded-md font-black text-[10px] uppercase tracking-wider border border-indigo-200">
                  Plan de Estudios LOEI & Asignación Docente
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  Malla Curricular Institucional
                </span>
              </div>
              <h3 className="text-lg font-black text-slate-850 flex items-center gap-2 mt-1">
                <BookOpen className="text-indigo-600" size={22} />
                Malla Curricular y Asignación de Horas por Curso
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Seleccione un curso o nivel para definir la carga horaria semanal, asignar docentes a cada materia y estructurar el plan de estudios.
              </p>
            </div>

            {/* View Mode Switcher: Curso vs Nivel */}
            <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => setMallaViewMode('course')}
                className={`flex-1 lg:flex-none px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  mallaViewMode === 'course'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
                }`}
              >
                <GraduationCap size={15} />
                <span>Vista por Curso y Paralelo</span>
              </button>

              <button
                type="button"
                onClick={() => setMallaViewMode('level')}
                className={`flex-1 lg:flex-none px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  mallaViewMode === 'level'
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-700 hover:text-slate-950 hover:bg-white/60'
                }`}
              >
                <Layers size={15} />
                <span>Vista por Subnivel LOEI</span>
              </button>
            </div>
          </div>

          {/* ==================== 2.A. VISTA POR CURSO Y PARALELO ==================== */}
          {mallaViewMode === 'course' && (() => {
            const currentMallaCourse = courses.find(c => c.id === selectedMallaCourseId) || courses[0];
            if (!currentMallaCourse) {
              return (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200">
                  <p className="text-slate-500 text-xs font-bold">No hay cursos registrados en la institución.</p>
                </div>
              );
            }

            const courseLevel = getLevelFromGrade(currentMallaCourse.name);
            const courseSubjectsList = levelSubjects[courseLevel] || [];
            const filteredCourseSubjects = courseSubjectsList.filter(s =>
              s.toLowerCase().includes(matrixSearchQuery.toLowerCase()) ||
              getSubjectAreaName(s).toLowerCase().includes(matrixSearchQuery.toLowerCase())
            );

            const totalCourseHours = courseSubjectsList.reduce((sum, subj, idx) => {
              const h = customHours[subj] || (idx % 2 === 0 ? 5 : 4);
              return sum + h;
            }, 0);

            // Calculate assigned teachers count for this course
            const distinctTeachersAssigned = new Set<string>();
            courseSubjectsList.forEach(subj => {
              const key = `${currentMallaCourse.name} - ${subj}`;
              const t = (propsGradeSubjectTeachers && propsGradeSubjectTeachers[key]) || DEFAULT_GRADE_SUBJECT_TEACHERS[key] || currentMallaCourse.tutorDocente;
              if (t && t !== 'Por Asignar') distinctTeachersAssigned.add(t);
            });

            return (
              <div className="space-y-6">
                
                {/* Horizontal Course Selector Pills */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">
                      Seleccionar Curso / Paralelo para Asignar Docentes y Horas:
                    </span>
                    <span className="text-[11px] font-bold text-indigo-600">
                      {courses.length} Cursos Registrados
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {courses.map(course => {
                      const isSelected = course.id === currentMallaCourse.id;
                      const lvl = getLevelFromGrade(course.name);
                      return (
                        <button
                          key={course.id}
                          type="button"
                          onClick={() => {
                            setSelectedMallaCourseId(course.id);
                            setSelectedLevel(lvl);
                          }}
                          className={`p-2.5 px-3.5 rounded-xl text-xs font-black transition-all cursor-pointer border flex items-center gap-2 ${
                            isSelected
                              ? 'bg-slate-900 text-amber-400 border-slate-950 shadow-md ring-2 ring-indigo-300'
                              : 'bg-slate-50 hover:bg-indigo-50/70 text-slate-700 border-slate-200'
                          }`}
                        >
                          <GraduationCap size={14} className={isSelected ? 'text-amber-400' : 'text-slate-400'} />
                          <span>{course.name}</span>
                          <span className={`text-[9px] px-1.5 py-0.2 rounded-md font-bold ${
                            isSelected ? 'bg-amber-400/20 text-amber-300' : 'bg-slate-200 text-slate-600'
                          }`}>
                            {lvl}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Course Information & Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  
                  {/* Card 1: Course Info */}
                  <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 flex flex-col justify-between shadow-xs md:col-span-1">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider">
                          Curso Seleccionado
                        </span>
                        <span className="p-0.5 px-2 bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 rounded-md text-[9.5px] font-bold">
                          {currentMallaCourse.session || 'Matutina'}
                        </span>
                      </div>
                      <h4 className="text-base font-black text-white mt-1 leading-snug">
                        {currentMallaCourse.name}
                      </h4>
                      <p className="text-[11px] text-slate-300 font-medium mt-1">
                        Aula: {currentMallaCourse.room || 'Principal'} • Nivel: {courseLevel}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-800 space-y-1">
                      <div className="text-[11px] text-slate-400">Docente Tutor:</div>
                      <div className="font-extrabold text-amber-400 text-xs">
                        {currentMallaCourse.tutorDocente}
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Total Weekly Hours for this Course */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <Clock size={12} className="text-indigo-600" />
                        Carga Horaria Semanal
                      </span>
                      <div className="text-2xl font-black text-slate-850 mt-1 font-mono">
                        {totalCourseHours}
                        <span className="text-xs font-bold text-slate-500 ml-1">horas / semana</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 font-medium mt-2">
                      Distribuidas en {courseSubjectsList.length} asignaturas del curso
                    </p>
                  </div>

                  {/* Card 3: Distinct Teachers in this Course */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <Users size={12} className="text-emerald-600" />
                        Docentes Asignados
                      </span>
                      <div className="text-2xl font-black text-slate-850 mt-1 font-mono">
                        {distinctTeachersAssigned.size}
                        <span className="text-xs font-bold text-slate-400 font-normal"> profesores</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 font-medium mt-2">
                      Docentes que dictan cátedra en {currentMallaCourse.name}
                    </p>
                  </div>

                  {/* Card 4: Quick Actions & Database Save */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                        <Sparkles size={12} className="text-amber-500" />
                        Persistencia & Exportación
                      </span>
                      <div className="mt-2 space-y-2">
                        <button
                          type="button"
                          onClick={() => handleExportCourseMallaExcel(currentMallaCourse)}
                          className="w-full p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                        >
                          <FileSpreadsheet size={14} />
                          <span>Exportar Malla Curso</span>
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSaveCentralDatabaseDirectly}
                      disabled={isSavingCentralDb}
                      className="w-full mt-2 p-2 bg-slate-900 hover:bg-slate-950 text-amber-400 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Save size={13} className={isSavingCentralDb ? 'animate-spin' : ''} />
                      <span>{isSavingCentralDb ? 'Guardando...' : 'Guardar Todo en BD Central'}</span>
                    </button>
                  </div>
                </div>

                {/* Action Toolbar & Search */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-50/80 p-3 rounded-2xl border border-slate-200">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      id="btn-add-subject-course"
                      onClick={() => {
                        setNewSubjectLevel(courseLevel);
                        setNewSubjectName('');
                        setNewSubjectHours(4);
                        setNewSubjectTeacher(currentMallaCourse.tutorDocente);
                        setShowAddSubjectModal(true);
                      }}
                      className="p-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 shadow-sm shrink-0"
                    >
                      <Plus size={16} />
                      <span>Ingresar Asignatura para {currentMallaCourse.name}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowPresetsDrawer(!showPresetsDrawer)}
                      className={`p-2.5 px-3.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 border ${
                        showPresetsDrawer
                          ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-xs'
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                      }`}
                    >
                      <Sparkles size={15} className={showPresetsDrawer ? 'text-slate-950' : 'text-amber-500'} />
                      <span>{showPresetsDrawer ? 'Ocultar Sugerencias' : 'Banco de Sugerencias LOEI'}</span>
                    </button>
                  </div>

                  {/* Quick Search */}
                  <div className="relative w-full md:w-64">
                    <Search size={14} className="absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      placeholder={`Buscar materia en ${currentMallaCourse.name}...`}
                      value={matrixSearchQuery}
                      onChange={e => setMatrixSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Banco de Sugerencias Drawer */}
                {showPresetsDrawer && (
                  <div className="bg-gradient-to-br from-amber-50/80 via-white to-indigo-50/50 p-4 rounded-2xl border border-amber-200 space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="p-1 bg-amber-100 text-amber-800 rounded-lg">
                          <Sparkles size={16} />
                        </span>
                        <div>
                          <h4 className="text-xs font-black text-slate-850">
                            Asignaturas Sugeridas para el Subnivel {courseLevel}
                          </h4>
                          <p className="text-[11px] text-slate-500">
                            Haga clic en cualquiera de estas materias para incorporarla a la malla de este nivel y curso:
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowPresetsDrawer(false)}
                        className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
                      >
                        <X size={16} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                      {(LEVEL_PRESETS[courseLevel] || []).map((preset, idx) => {
                        const alreadyAdded = courseSubjectsList.includes(preset.name);
                        return (
                          <div 
                            key={idx}
                            className={`p-3 rounded-xl border flex flex-col justify-between gap-2 transition-all ${
                              alreadyAdded 
                                ? 'bg-slate-100/80 border-slate-200 opacity-70' 
                                : 'bg-white border-amber-200/80 hover:border-indigo-400 hover:shadow-xs'
                            }`}
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-extrabold text-xs text-slate-850 leading-snug">
                                  {preset.name}
                                </span>
                                <span className="p-0.5 px-2 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-md font-mono font-bold text-[10px] shrink-0">
                                  {preset.hours}h/sem
                                </span>
                              </div>
                              <p className="text-[10.5px] text-slate-500 mt-1 leading-relaxed">
                                {preset.description}
                              </p>
                              <span className="inline-block mt-1.5 text-[9.5px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md">
                                {preset.area}
                              </span>
                            </div>

                            <div className="pt-2 border-t border-slate-100 flex justify-end">
                              {alreadyAdded ? (
                                <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                                  <Check size={14} /> Incorporada
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleQuickAddPreset(preset, courseLevel)}
                                  className="p-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                                >
                                  <Plus size={14} />
                                  <span>Agregar a Malla</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Table of Subjects & Teacher Assignment for Selected Course */}
                <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-2xs">
                  <table className="w-full text-left text-xs font-sans">
                    <thead className="bg-slate-900 text-white font-extrabold text-[11px] uppercase tracking-wider">
                      <tr>
                        <th className="p-3.5 pl-4">Nº</th>
                        <th className="p-3.5">Asignatura</th>
                        <th className="p-3.5">Carga Horaria Semanal</th>
                        <th className="p-3.5">Área Académica</th>
                        <th className="p-3.5">Docente Asignado en este Curso ({currentMallaCourse.name})</th>
                        <th className="p-3.5 text-center">Carácter LOEI</th>
                        <th className="p-3.5 text-right pr-4">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-slate-700 font-medium">
                      {filteredCourseSubjects.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                            <BookOpen size={32} className="mx-auto mb-2 opacity-40 text-indigo-400" />
                            <p>No se encontraron asignaturas para {currentMallaCourse.name}.</p>
                          </td>
                        </tr>
                      ) : (
                        filteredCourseSubjects.map((subject, idx) => {
                          const hours = customHours[subject] || (idx % 2 === 0 ? 5 : 4);
                          const key = `${currentMallaCourse.name} - ${subject}`;
                          const isStandardLOEI = (SUBJECTS_BY_LEVEL[courseLevel] || []).includes(subject);
                          const areaName = getSubjectAreaName(subject);
                          
                          // Determine assigned teacher for this course + subject
                          const assignedTeacher = (propsGradeSubjectTeachers && propsGradeSubjectTeachers[key]) ||
                            DEFAULT_GRADE_SUBJECT_TEACHERS[key] ||
                            specialistTeachersByLevel[`${courseLevel} - ${subject}`] ||
                            currentMallaCourse.tutorDocente ||
                            '';

                          return (
                            <tr key={subject} className="hover:bg-indigo-50/40 transition-colors group">
                              <td className="p-3.5 pl-4 font-mono font-bold text-slate-400 text-[11px]">
                                {idx + 1}
                              </td>
                              
                              <td className="p-3.5 font-bold text-slate-900">
                                <div className="flex items-center gap-2">
                                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                    isStandardLOEI ? 'bg-indigo-600' : 'bg-purple-500'
                                  }`} />
                                  <span className="text-sm font-black text-slate-850">
                                    {subject}
                                  </span>
                                  {!isStandardLOEI && (
                                    <span className="p-0.5 px-1.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[9.5px] font-black uppercase">
                                      Optativa
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="p-3.5">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextVal = Math.max(1, hours - 1);
                                      handleUpdateSubjectHours(subject, nextVal);
                                    }}
                                    className="w-6 h-6 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-bold text-xs cursor-pointer"
                                    title="Reducir 1 hora"
                                  >
                                    -
                                  </button>
                                  <input
                                    type="number"
                                    min="1"
                                    max="12"
                                    value={hours}
                                    onChange={(e) => {
                                      const val = parseInt(e.target.value) || 1;
                                      handleUpdateSubjectHours(subject, val);
                                    }}
                                    className="w-14 p-1 bg-slate-50 border border-slate-300 rounded-lg text-center font-black text-indigo-700 text-xs focus:outline-none focus:border-indigo-600 focus:bg-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const nextVal = Math.min(12, hours + 1);
                                      handleUpdateSubjectHours(subject, nextVal);
                                    }}
                                    className="w-6 h-6 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-bold text-xs cursor-pointer"
                                    title="Aumentar 1 hora"
                                  >
                                    +
                                  </button>
                                  <span className="text-[10.5px] text-slate-400 font-mono">h/sem</span>
                                </div>
                              </td>

                              <td className="p-3.5 font-semibold text-slate-600">
                                <span className="p-1 px-2 bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[10.5px] font-bold inline-block">
                                  {areaName}
                                </span>
                              </td>

                              {/* Teacher Assignment for this Course */}
                              <td className="p-3.5">
                                <select
                                  id={`select-teacher-course-${currentMallaCourse.id}-${subject.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                                  value={assignedTeacher}
                                  onChange={(e) => handleAssignTeacherToCourseSubject(currentMallaCourse.name, subject, e.target.value)}
                                  className="w-full max-w-xs py-1.5 px-3 bg-white border border-slate-300 hover:border-indigo-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl text-xs font-semibold text-slate-850 focus:outline-none transition-all shadow-2xs cursor-pointer"
                                >
                                  <option value="">-- Seleccionar Docente ({teachers.length} disponibles) --</option>
                                  {teachers.map(t => (
                                    <option key={t.id} value={t.name}>
                                      {t.name} ({t.specialty})
                                    </option>
                                  ))}
                                </select>
                              </td>

                              <td className="p-3.5 text-center">
                                {isStandardLOEI ? (
                                  <span className="p-1 px-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-black text-[10px] uppercase">
                                    Tronco Común LOEI
                                  </span>
                                ) : (
                                  <span className="p-1 px-2.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full font-black text-[10px] uppercase">
                                    Optativa Institucional
                                  </span>
                                )}
                              </td>

                              <td className="p-3.5 text-right pr-4">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSubjectToEdit({
                                        oldName: subject,
                                        name: subject,
                                        level: courseLevel,
                                        hours: hours,
                                        teacher: assignedTeacher,
                                        area: areaName
                                      });
                                    }}
                                    className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                                    title="Editar asignatura"
                                  >
                                    <Edit2 size={15} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSubjectToDelete({
                                        name: subject,
                                        level: courseLevel
                                      });
                                    }}
                                    className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                    title="Eliminar de la malla"
                                  >
                                    <Trash2 size={15} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })()}

          {/* ==================== 2.B. VISTA POR SUBNIVEL EDUCATIVO LOEI ==================== */}
          {mallaViewMode === 'level' && (
            <div className="space-y-6">
              {/* 4 Level Selection Tabs */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 w-full">
                {(['Preparatoria', 'Elemental', 'Media', 'Superior', 'Bachillerato'] as EducationalLevel[]).map(lvl => {
                  const count = (levelSubjects[lvl] || []).length;
                  const isCurrent = selectedLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => {
                        setSelectedLevel(lvl);
                        setNewSubjectLevel(lvl);
                      }}
                      className={`p-2.5 px-3 rounded-xl text-xs font-black transition-all cursor-pointer border flex flex-col items-center justify-center gap-0.5 ${
                        isCurrent
                          ? 'bg-indigo-600 text-white border-indigo-700 shadow-md ring-2 ring-indigo-200'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{lvl === 'Media' ? 'Media (Medio)' : lvl}</span>
                        <span className={`text-[9.5px] px-1.5 py-0.2 rounded-full font-black ${
                          isCurrent ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-700'
                        }`}>
                          {count}
                        </span>
                      </div>
                      <span className={`text-[9px] font-medium ${isCurrent ? 'text-indigo-100' : 'text-slate-400'}`}>
                        {LEVEL_METADATA[lvl].grades}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Level Header Banner & Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 flex flex-col justify-between shadow-xs md:col-span-1">
                  <div>
                    <span className="text-[10px] font-black text-amber-400 uppercase tracking-wider">
                      Nivel Seleccionado
                    </span>
                    <h4 className="text-base font-black text-white mt-0.5">
                      {LEVEL_METADATA[selectedLevel].title}
                    </h4>
                    <p className="text-[11px] text-slate-300 font-medium mt-1">
                      Abarca {LEVEL_METADATA[selectedLevel].range}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Total asignaturas:</span>
                    <span className="font-extrabold text-amber-400 font-mono">
                      {(levelSubjects[selectedLevel] || []).length} materias
                    </span>
                  </div>
                </div>

                {/* Stat: Total Weekly Hours */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Clock size={12} className="text-indigo-600" />
                      Carga Horaria Semanal Total
                    </span>
                    <div className="text-2xl font-black text-slate-850 mt-1 font-mono">
                      {(levelSubjects[selectedLevel] || []).reduce((sum, subj, idx) => {
                        const h = customHours[subj] || (idx % 2 === 0 ? 5 : 4);
                        return sum + h;
                      }, 0)}
                      <span className="text-xs font-bold text-slate-500 ml-1">horas / semana</span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 font-medium mt-2">
                    Promedio de {((levelSubjects[selectedLevel] || []).length > 0 ? ((levelSubjects[selectedLevel] || []).reduce((sum, subj, idx) => sum + (customHours[subj] || (idx % 2 === 0 ? 5 : 4)), 0) / (levelSubjects[selectedLevel] || []).length).toFixed(1) : 0)} h por asignatura
                  </p>
                </div>

                {/* Stat: Specialist Teachers Assigned */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Users size={12} className="text-emerald-600" />
                      Docentes de Especialidad
                    </span>
                    <div className="text-2xl font-black text-slate-850 mt-1 font-mono">
                      {(levelSubjects[selectedLevel] || []).filter(subj => {
                        const key = `${selectedLevel} - ${subj}`;
                        const autoMatch = teachers.find(t => t.specialty.toLowerCase().includes(subj.toLowerCase()))?.name;
                        return (specialistTeachersByLevel[key] !== undefined && specialistTeachersByLevel[key] !== '') || Boolean(autoMatch);
                      }).length}
                      <span className="text-xs font-bold text-slate-400 font-normal"> / {(levelSubjects[selectedLevel] || []).length} materias</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div 
                      className="bg-emerald-500 h-full rounded-full transition-all"
                      style={{
                        width: `${(levelSubjects[selectedLevel] || []).length > 0 ? (((levelSubjects[selectedLevel] || []).filter(subj => {
                          const key = `${selectedLevel} - ${subj}`;
                          const autoMatch = teachers.find(t => t.specialty.toLowerCase().includes(subj.toLowerCase()))?.name;
                          return (specialistTeachersByLevel[key] !== undefined && specialistTeachersByLevel[key] !== '') || Boolean(autoMatch);
                        }).length / (levelSubjects[selectedLevel] || []).length) * 100) : 0}%`
                      }}
                    />
                  </div>
                </div>

                {/* Stat: Standard vs Optativas */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Layers size={12} className="text-purple-600" />
                      Composición Curricular
                    </span>
                    <div className="text-sm font-black text-slate-800 mt-2 space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Tronco Común LOEI:</span>
                        <span className="font-extrabold text-indigo-700 font-mono">
                          {(levelSubjects[selectedLevel] || []).filter(s => (SUBJECTS_BY_LEVEL[selectedLevel] || []).includes(s)).length}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500">Optativas / Nuevas:</span>
                        <span className="font-extrabold text-purple-700 font-mono">
                          {(levelSubjects[selectedLevel] || []).filter(s => !(SUBJECTS_BY_LEVEL[selectedLevel] || []).includes(s)).length}
                        </span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">Permite agregar tantas optativas como requiera la institución</span>
                </div>
              </div>

              {/* Action Toolbar & Search */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-50/80 p-3 rounded-2xl border border-slate-200">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    id="btn-add-new-subject"
                    onClick={() => {
                      setNewSubjectLevel(selectedLevel);
                      setNewSubjectName('');
                      setNewSubjectHours(4);
                      setNewSubjectTeacher('');
                      setShowAddSubjectModal(true);
                    }}
                    className="p-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-2 shadow-sm shrink-0"
                  >
                    <Plus size={16} />
                    <span>Ingresar Nueva Asignatura ({selectedLevel})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowPresetsDrawer(!showPresetsDrawer)}
                    className={`p-2.5 px-3.5 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 border ${
                      showPresetsDrawer
                        ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-xs'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
                    }`}
                  >
                    <Sparkles size={15} className={showPresetsDrawer ? 'text-slate-950' : 'text-amber-500'} />
                    <span>{showPresetsDrawer ? 'Ocultar Sugerencias' : 'Banco de Sugerencias LOEI'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportMallaExcel}
                    className="p-2.5 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs shrink-0"
                    title="Exportar Malla Curricular Completa de los 5 Niveles a Excel"
                  >
                    <FileSpreadsheet size={15} />
                    <span>Exportar Malla (Excel)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetMallaToLOEIBaseline}
                    className="p-2.5 px-3 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 rounded-xl text-xs font-bold transition-all cursor-pointer border border-slate-300 hover:border-rose-300 flex items-center gap-1.5 shrink-0"
                    title="Restablecer a asignaturas estándar LOEI"
                  >
                    <RefreshCw size={14} />
                    <span>Restablecer</span>
                  </button>
                </div>

                {/* Quick Search */}
                <div className="relative w-full md:w-64">
                  <Search size={14} className="absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder={`Buscar en ${selectedLevel}...`}
                    value={matrixSearchQuery}
                    onChange={e => setMatrixSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold focus:border-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Level Subject Structure Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-2xs">
                <table className="w-full text-left text-xs font-sans">
                  <thead className="bg-slate-900 text-white font-extrabold text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="p-3.5 pl-4">Nº</th>
                      <th className="p-3.5">Asignatura del Nivel ({selectedLevel})</th>
                      <th className="p-3.5">Carga Horaria Semanal</th>
                      <th className="p-3.5">Área Académica</th>
                      <th className="p-3.5">Docente Especialista Asignado</th>
                      <th className="p-3.5 text-center">Carácter LOEI</th>
                      <th className="p-3.5 text-right pr-4">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700 font-medium">
                    {(() => {
                      const rawList = levelSubjects[selectedLevel] || [];
                      const filtered = rawList.filter(s => 
                        s.toLowerCase().includes(matrixSearchQuery.toLowerCase()) ||
                        getSubjectAreaName(s).toLowerCase().includes(matrixSearchQuery.toLowerCase())
                      );

                      if (filtered.length === 0) {
                        return (
                          <tr>
                            <td colSpan={7} className="p-8 text-center text-slate-400 font-semibold">
                              <BookOpen size={32} className="mx-auto mb-2 opacity-40 text-indigo-400" />
                              <p>No se encontraron asignaturas que coincidan con la búsqueda en {selectedLevel}.</p>
                            </td>
                          </tr>
                        );
                      }

                      return filtered.map((subject, idx) => {
                        const hours = customHours[subject] || (idx % 2 === 0 ? 5 : 4);
                        const key = `${selectedLevel} - ${subject}`;
                        const autoMatch = teachers.find(t => t.specialty.toLowerCase().includes(subject.toLowerCase()))?.name;
                        const currentSpecialist = specialistTeachersByLevel[key] !== undefined 
                          ? specialistTeachersByLevel[key] 
                          : (autoMatch || '');
                        const isStandardLOEI = (SUBJECTS_BY_LEVEL[selectedLevel] || []).includes(subject);
                        const areaName = getSubjectAreaName(subject);

                        return (
                          <tr key={subject} className="hover:bg-indigo-50/40 transition-colors group">
                            <td className="p-3.5 pl-4 font-mono font-bold text-slate-400 text-[11px]">
                              {idx + 1}
                            </td>
                            <td className="p-3.5 font-bold text-slate-900">
                              <div className="flex items-center gap-2">
                                <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                                  isStandardLOEI ? 'bg-indigo-600' : 'bg-purple-500'
                                }`} />
                                <span className="text-sm font-black text-slate-850">
                                  {subject}
                                </span>
                                {!isStandardLOEI && (
                                  <span className="p-0.5 px-1.5 bg-purple-50 text-purple-700 border border-purple-200 rounded text-[9.5px] font-black uppercase">
                                    Optativa
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="p-3.5">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextVal = Math.max(1, hours - 1);
                                    handleUpdateSubjectHours(subject, nextVal);
                                  }}
                                  className="w-6 h-6 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-bold text-xs cursor-pointer"
                                  title="Reducir 1 hora"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  min="1"
                                  max="12"
                                  value={hours}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value) || 1;
                                    handleUpdateSubjectHours(subject, val);
                                  }}
                                  className="w-14 p-1 bg-slate-50 border border-slate-300 rounded-lg text-center font-black text-indigo-700 text-xs focus:outline-none focus:border-indigo-600 focus:bg-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextVal = Math.min(12, hours + 1);
                                    handleUpdateSubjectHours(subject, nextVal);
                                  }}
                                  className="w-6 h-6 flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-md font-bold text-xs cursor-pointer"
                                  title="Aumentar 1 hora"
                                >
                                  +
                                </button>
                                <span className="text-[10.5px] text-slate-400 font-mono">h/sem</span>
                              </div>
                            </td>
                            <td className="p-3.5 font-semibold text-slate-600">
                              <span className="p-1 px-2 bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-[10.5px] font-bold inline-block">
                                {areaName}
                              </span>
                            </td>
                            <td className="p-3.5">
                              <div className="flex items-center gap-2">
                                <select
                                  id={`select-specialist-${selectedLevel.toLowerCase()}-${subject.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                                  value={currentSpecialist}
                                  onChange={(e) => handleUpdateSpecialistTeacher(selectedLevel, subject, e.target.value)}
                                  className="w-full max-w-xs py-1.5 px-3 bg-white border border-slate-300 hover:border-indigo-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-300 rounded-xl text-xs font-semibold text-slate-850 focus:outline-none transition-all shadow-2xs cursor-pointer"
                                >
                                  <option value="">-- Asignar Docente Especialista ({teachers.length} disponibles) --</option>
                                  {teachers.map(t => (
                                    <option key={t.id} value={t.name}>
                                      {t.name} ({t.specialty})
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </td>
                            <td className="p-3.5 text-center">
                              {isStandardLOEI ? (
                                <span className="p-1 px-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-black text-[10px] uppercase">
                                  Tronco Común LOEI
                                </span>
                              ) : (
                                <span className="p-1 px-2.5 bg-purple-50 text-purple-700 border border-purple-200 rounded-full font-black text-[10px] uppercase">
                                  Optativa Institucional
                                </span>
                              )}
                            </td>
                            <td className="p-3.5 text-right pr-4">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSubjectToEdit({
                                      oldName: subject,
                                      name: subject,
                                      level: selectedLevel,
                                      hours: hours,
                                      teacher: currentSpecialist,
                                      area: areaName
                                    });
                                  }}
                                  className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-lg transition-colors cursor-pointer"
                                  title="Editar asignatura"
                                >
                                  <Edit2 size={15} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSubjectToDelete({
                                      name: subject,
                                      level: selectedLevel
                                    });
                                  }}
                                  className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="Eliminar de la malla"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      });
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 3: NÓMINA DE DOCENTES INSTITUCIONALES                            */}
      {/* ========================================================================= */}
      {activeSubTab === 'teachers' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Users className="text-indigo-600" size={20} />
                Planta Docente e Investigadores Institucionales
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Gestión de profesores, correo institucional, teléfonos de contacto y especialidad académica.
              </p>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search size={14} className="absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar docente o área..."
                  value={teacherSearch}
                  onChange={e => setTeacherSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:border-indigo-600 focus:outline-none"
                />
              </div>
              <button
                onClick={() => {
                  setEditingTeacher(null);
                  setTeacherNameInput('');
                  setTeacherEmailInput('');
                  setTeacherPhoneInput('');
                  setTeacherSpecialtyInput('');
                  setTeacherPhotoInput('');
                  setShowAddTeacherModal(true);
                }}
                className="p-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-xs shrink-0"
              >
                <Plus size={16} />
                <span>Registrar Nuevo Docente</span>
              </button>
            </div>
          </div>

          {/* Teachers Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-900 text-white font-extrabold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="p-3.5 pl-4">Docente / Nombres Completos</th>
                  <th className="p-3.5">Especialidad Academic / Área</th>
                  <th className="p-3.5">Contacto (Correo / Teléfono)</th>
                  <th className="p-3.5">Cursos Asignados</th>
                  <th className="p-3.5 text-center">Estado</th>
                  <th className="p-3.5 text-center pr-4">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700 font-medium">
                {filteredTeachers.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3.5 pl-4 font-black text-slate-900">
                      <div className="flex items-center gap-3">
                        {t.photoUrl ? (
                          <img 
                            src={t.photoUrl} 
                            alt={t.name} 
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 shadow-2xs shrink-0"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-xs shrink-0 border border-indigo-200">
                            {t.name.trim().charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="font-bold text-slate-900">{t.name}</div>
                          <div className="text-[10px] text-slate-400 font-mono">ID: {t.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-bold text-indigo-700">
                      {t.specialty}
                    </td>
                    <td className="p-3.5 font-mono text-[11px] text-slate-600">
                      <div>{t.email}</div>
                      <div className="text-slate-400">{t.phone}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {t.assignedCourses && t.assignedCourses.length > 0 ? (
                          t.assignedCourses.map(c => (
                            <span key={c} className="p-0.5 px-2 bg-indigo-50 text-indigo-700 rounded-md text-[10px] font-bold border border-indigo-100">
                              {c.split(' - ')[0]}
                            </span>
                          ))
                        ) : (
                          <span className="text-slate-400 text-[10.5px]">Sin curso asignado</span>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 text-center">
                      <span className={`p-1 px-2.5 rounded-full font-black text-[10px] uppercase ${
                        t.status === 'Activo' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-center pr-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => {
                            setEditingTeacher(t);
                            setTeacherNameInput(t.name);
                            setTeacherEmailInput(t.email);
                            setTeacherPhoneInput(t.phone);
                            setTeacherSpecialtyInput(t.specialty);
                            setTeacherPhotoInput(t.photoUrl || '');
                            setTeacherStatusInput(t.status);
                            setShowAddTeacherModal(true);
                          }}
                          className="p-1.5 text-slate-500 hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDeleteTeacher(t.id, t.name)}
                          className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SUB-TAB 4: ASIGNACIÓN DE CLAVES Y CREDENCIALES DOCENTES 🔑               */}
      {/* ========================================================================= */}
      {activeSubTab === 'passcodes' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <Key className="text-amber-500" size={20} />
                Asignación de Claves Docentes por Curso / Paralelo
              </h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Generación y administración de contraseñas de acceso seguro para cada Tutor de Curso.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrintCredentials}
                className="p-2.5 px-3.5 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Printer size={15} />
                <span>Imprimir Tabla</span>
              </button>
              <button
                onClick={handleAutoGenerateAll}
                className="p-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <Sparkles size={15} />
                <span>Regenerar Todas las Claves</span>
              </button>
            </div>
          </div>

          {/* Search Passcodes */}
          <div className="relative max-w-md">
            <Search size={14} className="absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar curso, tutor o clave..."
              value={passcodeSearch}
              onChange={e => setPasscodeSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:border-amber-500 focus:outline-none"
            />
          </div>

          {/* Passcodes Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs font-sans">
              <thead className="bg-slate-900 text-white font-extrabold text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="p-3.5 pl-4">Curso / Paralelo</th>
                  <th className="p-3.5">Docente Tutor Asignado</th>
                  <th className="p-3.5">Clave de Acceso (Passcode)</th>
                  <th className="p-3.5 text-center">Acciones de Seguridad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-slate-700 font-medium">
                {filteredCredentials.map((cred) => {
                  const isVisible = visiblePasswords[cred.courseName];
                  const isCopied = copiedCourse === cred.courseName;

                  return (
                    <tr key={cred.courseName} className="hover:bg-amber-50/30 transition-colors">
                      <td className="p-3.5 pl-4 font-black text-slate-900">
                        {cred.courseName}
                      </td>
                      <td className="p-3.5 font-bold text-indigo-700">
                        {cred.tutorName}
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          <span className="p-1 px-3 bg-slate-950 text-amber-300 rounded-lg font-mono font-bold text-xs tracking-wider border border-slate-800">
                            {isVisible ? cred.passcode : '••••••••'}
                          </span>
                          <button
                            onClick={() => togglePasswordVisibility(cred.courseName)}
                            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
                            title={isVisible ? "Ocultar clave" : "Mostrar clave"}
                          >
                            {isVisible ? <EyeOff size={14} /> : <Eye size={14} />}
                          </button>
                        </div>
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleCopyPasscode(cred.courseName, cred.passcode)}
                            className={`p-1.5 px-2.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 border ${
                              isCopied
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-250'
                            }`}
                          >
                            {isCopied ? <Check size={12} /> : <Copy size={12} />}
                            <span>{isCopied ? '¡Copiado!' : 'Copiar'}</span>
                          </button>
                          <button
                            onClick={() => handleAutoGeneratePasscode(cred.courseName)}
                            className="p-1.5 px-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1"
                            title="Regenerar clave"
                          >
                            <Wand2 size={12} />
                            <span>Regenerar</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit Course */}
      {showAddCourseModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scaleUp text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-850">
                {editingCourse ? 'Editar Curso Institucional' : 'Crear Nuevo Curso / Paralelo'}
              </h3>
              <button
                onClick={() => setShowAddCourseModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveCourse} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Nombre del Curso / Paralelo</label>
                <input
                  type="text"
                  placeholder="Ej: 1er Año de Bachillerato - Paralelo B"
                  value={courseNameInput}
                  onChange={e => setCourseNameInput(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Docente Tutor Asignado</label>
                <input
                  type="text"
                  placeholder="Ej: MSc. Andrés Carvajal"
                  value={courseTutorInput}
                  onChange={e => setCourseTutorInput(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Aula Asignada</label>
                  <input
                    type="text"
                    placeholder="Aula 101"
                    value={courseRoomInput}
                    onChange={e => setCourseRoomInput(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Jornada</label>
                  <select
                    value={courseSessionInput}
                    onChange={e => setCourseSessionInput(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                  >
                    <option value="Matutina">Matutina</option>
                    <option value="Vespertina">Vespertina</option>
                    <option value="Nocturna">Nocturna</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCourseModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white font-black rounded-xl"
                >
                  Guardar Curso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit Teacher */}
      {showAddTeacherModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 animate-scaleUp text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-base text-slate-850">
                {editingTeacher ? 'Editar Docente' : 'Registrar Nuevo Docente'}
              </h3>
              <button
                onClick={() => setShowAddTeacherModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveTeacher} className="space-y-3 text-xs">
              {/* Teacher Photo Upload */}
              <PhotoUpload 
                currentPhotoUrl={teacherPhotoInput}
                onPhotoChange={setTeacherPhotoInput}
                label="Foto del Docente (Perfil Institucional)"
                sublabel="Arrastre o haga clic para subir la foto del docente"
                defaultName={teacherNameInput || 'Docente'}
              />

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Nombres Completos y Título</label>
                <input
                  type="text"
                  placeholder="Ej: MSc. Andrés Carvajal"
                  value={teacherNameInput}
                  onChange={e => setTeacherNameInput(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Especialidad / Área Principal</label>
                <input
                  type="text"
                  placeholder="Ej: Lengua y Literatura / Matemáticas"
                  value={teacherSpecialtyInput}
                  onChange={e => setTeacherSpecialtyInput(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Correo Institucional</label>
                  <input
                    type="email"
                    placeholder="correo@colegio.edu.ec"
                    value={teacherEmailInput}
                    onChange={e => setTeacherEmailInput(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Teléfono Móvil</label>
                  <input
                    type="text"
                    placeholder="+593 99 000 0000"
                    value={teacherPhoneInput}
                    onChange={e => setTeacherPhoneInput(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddTeacherModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-600 font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white font-black rounded-xl"
                >
                  Guardar Docente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: INGRESAR NUEVA ASIGNATURA EN MALLA CURRICULAR                     */}
      {/* ========================================================================= */}
      {showAddSubjectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-black">
                  <BookOpen size={20} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-850">
                    Ingresar Nueva Asignatura
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Incorpore una materia al plan de estudios para {newSubjectLevel}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddSubjectModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveSubject} className="space-y-3.5 text-xs">
              
              {/* Nivel Educativo Target */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Nivel de Enseñanza
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {(['Preparatoria', 'Elemental', 'Media', 'Superior', 'Bachillerato'] as EducationalLevel[]).map(lvl => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setNewSubjectLevel(lvl)}
                      className={`p-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        newSubjectLevel === lvl
                          ? 'bg-indigo-600 text-white border-indigo-700 font-black shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  {LEVEL_METADATA[newSubjectLevel].title} ({LEVEL_METADATA[newSubjectLevel].grades})
                </p>
              </div>

              {/* Nombre de la Asignatura */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Nombre Oficial de la Asignatura *
                </label>
                <input
                  type="text"
                  placeholder="Ej: Robótica y Pensamiento Computacional"
                  value={newSubjectName}
                  onChange={e => setNewSubjectName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-850 focus:border-indigo-600 focus:outline-none focus:bg-white"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Carga Horaria */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Carga Horaria Semanal (Horas)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="1"
                      max="12"
                      value={newSubjectHours}
                      onChange={e => setNewSubjectHours(parseInt(e.target.value) || 1)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-black text-indigo-700 text-center focus:border-indigo-600 focus:outline-none focus:bg-white"
                      required
                    />
                    <span className="text-[11px] text-slate-400 font-mono shrink-0">h/semana</span>
                  </div>
                </div>

                {/* Carácter LOEI */}
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Carácter Académico
                  </label>
                  <select
                    value={newSubjectIsOptativa ? 'optativa' : 'tronco'}
                    onChange={e => setNewSubjectIsOptativa(e.target.value === 'optativa')}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 focus:border-indigo-600 focus:outline-none cursor-pointer"
                  >
                    <option value="tronco">Tronco Común LOEI</option>
                    <option value="optativa">Optativa Institucional</option>
                  </select>
                </div>
              </div>

              {/* Área Académica */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Área Académica LOEI
                </label>
                <select
                  value={newSubjectArea}
                  onChange={e => setNewSubjectArea(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-800 focus:border-indigo-600 focus:outline-none cursor-pointer"
                >
                  {LOEI_ACADEMIC_AREAS.map(area => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>

              {/* Docente Especialista */}
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Docente Especialista Responsable (Opcional)
                </label>
                <select
                  value={newSubjectTeacher}
                  onChange={e => setNewSubjectTeacher(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold text-slate-800 focus:border-indigo-600 focus:outline-none cursor-pointer"
                >
                  <option value="">-- Sin docente asignado por ahora --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.name}>
                      {t.name} ({t.specialty})
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Presets Picker in Modal */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  O elija una sugerencia rápida para {newSubjectLevel}:
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-slate-50 rounded-xl border border-slate-200">
                  {(LEVEL_PRESETS[newSubjectLevel] || []).map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setNewSubjectName(preset.name);
                        setNewSubjectHours(preset.hours);
                        setNewSubjectArea(preset.area);
                      }}
                      className="p-1 px-2 bg-white hover:bg-indigo-50 hover:border-indigo-300 border border-slate-200 rounded-lg text-[10.5px] font-bold text-slate-700 transition-colors text-left"
                    >
                      + {preset.name} ({preset.hours}h)
                    </button>
                  ))}
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddSubjectModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Plus size={16} />
                  <span>Incorporar a la Malla</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: EDITAR ASIGNATURA                                                  */}
      {/* ========================================================================= */}
      {subjectToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black">
                  <Edit2 size={18} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-850">
                    Modificar Asignatura
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    Nivel: {subjectToEdit.level}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSubjectToEdit(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEditSubject} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Nombre de la Asignatura *
                </label>
                <input
                  type="text"
                  value={subjectToEdit.name}
                  onChange={e => setSubjectToEdit({ ...subjectToEdit, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-850 focus:border-indigo-600 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Carga Horaria Semanal (Horas)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="1"
                    max="12"
                    value={subjectToEdit.hours}
                    onChange={e => setSubjectToEdit({ ...subjectToEdit, hours: parseInt(e.target.value) || 1 })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-black text-indigo-700 text-center focus:border-indigo-600 focus:outline-none"
                    required
                  />
                  <span className="text-[11px] text-slate-400 font-mono shrink-0">h/semana</span>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Docente Especialista Asignado
                </label>
                <select
                  value={subjectToEdit.teacher}
                  onChange={e => setSubjectToEdit({ ...subjectToEdit, teacher: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold text-slate-850 focus:border-indigo-600 focus:outline-none cursor-pointer"
                >
                  <option value="">-- Sin docente asignado --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.name}>
                      {t.name} ({t.specialty})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSubjectToEdit(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CONFIRMAR ELIMINACIÓN DE ASIGNATURA                                */}
      {/* ========================================================================= */}
      {subjectToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto font-black">
              <Trash2 size={24} />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-black text-slate-850">
                ¿Eliminar Asignatura?
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                ¿Está seguro de remover <strong className="text-slate-800 font-bold">"{subjectToDelete.name}"</strong> del nivel <span className="font-bold text-indigo-600">{subjectToDelete.level}</span>?
              </p>
              <p className="text-[11px] text-amber-600 bg-amber-50 p-2 rounded-xl border border-amber-200 mt-2 font-medium">
                Esta acción actualizará la malla curricular institucional del nivel.
              </p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSubjectToDelete(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteSubject}
                className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black rounded-xl text-xs shadow-md cursor-pointer"
              >
                Sí, Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
