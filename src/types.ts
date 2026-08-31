/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'docente' | 'padre_familia';

export interface CourseItem {
  id: string;
  name: string;
  tutorDocente: string;
  room?: string;
  session?: 'Matutina' | 'Vespertina' | 'Nocturna';
}

export interface Docente {
  id: string;
  name: string;
  email?: string;
  phone: string;
  specialty: string;
  assignedCourses: string[];
  status: 'Activo' | 'Licencia' | 'Inactivo';
  photoUrl?: string;
}

export interface Student {
  id: string;
  name: string;
  grade: string;
  email?: string;
  parentName: string;
  parentEmail?: string;
  parentPhone: string;
  needsSpecialAttention: boolean;
  specialNeedsDetail?: string;
  accommodations?: string[];
  photoUrl: string;
  accessCode: string; // Clave de acceso única para tutores/padres
  conduct?: 'A' | 'B' | 'C' | 'D' | 'E'; // Conducta LOEI oficial
  conductComment?: string; // Observaciones cualitativas de conducta
  milestones?: {
    id: string;
    title: string;
    completed: boolean;
    dateCompleted?: string;
  }[];
}

export type AttendanceStatus = 'asistencia' | 'falta' | 'atraso';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  minutesLate?: number; // active if status is 'atraso'
  justification?: string;
  author: string;
  timestamp: string;
}

export interface TrimestralGrades {
  id: string;
  studentId: string;
  subject: string;
  t1?: number; // PRIMER TRIMESTRE (1.0 to 10.0 or undefined when vacía)
  t2?: number; // SEGUNDO TRIMESTRE (1.0 to 10.0 or undefined when vacía)
  t3?: number; // TERCER TRIMESTRE (1.0 to 10.0 or undefined when vacía)
  supletorio?: number; // SUPLETORIO (Examen supletorio de recuperación 1.0 a 10.0)
  updatedAt: string;
  teacherName?: string;
}

export interface ProgressLog {
  id: string;
  studentId: string;
  date: string;
  subject: string;
  score: number; // Daily quiz/activity score (1-10)
  participation: 'Alta' | 'Media' | 'Baja';
  comment: string;
  flaggedForParent: boolean;
  timestamp: string;
}

export interface RealtimeNotification {
  id: string;
  studentId: string;
  type: 'atraso' | 'falta' | 'calificacion' | 'nee' | 'general' | 'urgente';
  title: string;
  body: string;
  sentAt: string;
  read: boolean;
  emailSent: boolean;
  parentEmail: string;
}

export interface AppPreferences {
  role: Role;
  selectedStudentId: string; // Active student when viewing as parent
  e2eeEnabled: boolean;
  cloudSyncEnabled: boolean;
  offlineMode: boolean;
  securityKey: string;
  visualBasicMode?: boolean;
}

export interface TeacherCredential {
  id?: string;
  courseName: string;
  tutorName: string;
  passcode: string;
  updatedAt: string;
}

export interface PlatformAccessConfig {
  isOpen: boolean; // Estado de apertura general / habilitación activa
  mode: 'scheduled' | 'manual'; // 'scheduled': Por rango de fecha y hora, 'manual': Apertura o cierre manual inmediato
  startDate: string; // Fecha y hora de inicio de apertura (ej. "2026-08-01T07:00")
  endDate: string; // Fecha y hora límite de cierre (ej. "2026-10-30T23:59")
  announcementTitle: string; // Título del aviso inicial
  announcementBody: string; // Mensaje oficial emitido por el Creador
  closedReason: string; // Mensaje explicativo cuando la plataforma está cerrada
  creatorName: string; // "MSc. Andrés Carvajal"
  creatorRole: string; // "Creador y Administrador de la Plataforma"
  lastUpdated: string;
}

