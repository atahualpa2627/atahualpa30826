/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  UserPlus, FileText, CheckCircle, AlertTriangle, XCircle, 
  Save, ShieldAlert, Award, Star, BookOpen, Calendar, Clock, 
  Plus, Check, RefreshCw, Sparkles, User, Info, Mail, Phone, LogOut,
  Pencil, Trash2, Cloud, CloudUpload, HardDrive, Download, Upload,
  ExternalLink, CheckCircle2, History, Database, Loader2, FileSpreadsheet
} from 'lucide-react';
import PhotoUpload from './PhotoUpload';
import SubjectMatrix from './SubjectMatrix';
import { Student, AttendanceRecord, TrimestralGrades, AttendanceStatus, Docente, CourseItem } from '../types';
import { SUBJECTS, EducationalLevel } from '../data';
import { googleSignIn, logoutGoogle, initAuth, getAccessToken } from '../services/googleAuth';
import { 
  saveDatabaseToDrive, 
  listDatabaseBackupsFromDrive, 
  downloadDatabaseFromDrive, 
  DriveFileInfo, 
  CourseDatabaseBackupPayload 
} from '../services/googleDriveService';
import { User as FirebaseUser } from 'firebase/auth';

interface MyCourseTutorProps {
  loggedCourse: string;
  loggedTeacherName: string;
  students: Student[];
  allStudents?: Student[];
  onAddStudent: (newSt: Student) => void;
  onDeleteStudent?: (studentId: string) => void;
  onSeedStudentGrades: (studentId: string) => void;
  onUpdateStudent: (updatedSt: Student) => void;
  grades: TrimestralGrades[];
  allGrades?: TrimestralGrades[];
  onUpdateGrade: (
    studentId: string, 
    subject: string, 
    term: 't1' | 't2' | 't3' | 'supletorio', 
    val: number | undefined, 
    teacherName?: string
  ) => void;
  attendanceRecords: AttendanceRecord[];
  allAttendanceRecords?: AttendanceRecord[];
  onAddAttendanceRecord: (record: Omit<AttendanceRecord, 'id' | 'timestamp'>) => void;
  onTeacherLogout?: () => void;
  onRestoreDatabase?: (newStudents: Student[], newGrades?: TrimestralGrades[], newAttendance?: AttendanceRecord[]) => void;
  courses?: CourseItem[];
  teachers?: Docente[];
  gradeSubjectTeachers?: Record<string, string>;
  onUpdateGradeSubjectTeachers?: (newMap: Record<string, string>) => void;
  levelSubjects?: Record<EducationalLevel, string[]>;
  onNavigateToMatrix?: () => void;
}

export default function MyCourseTutor({
  loggedCourse,
  loggedTeacherName,
  students,
  allStudents = [],
  onAddStudent,
  onDeleteStudent,
  onSeedStudentGrades,
  onUpdateStudent,
  grades,
  allGrades = [],
  onUpdateGrade,
  attendanceRecords,
  allAttendanceRecords = [],
  onAddAttendanceRecord,
  onTeacherLogout,
  onRestoreDatabase,
  courses,
  teachers,
  gradeSubjectTeachers,
  onUpdateGradeSubjectTeachers,
  levelSubjects,
  onNavigateToMatrix
}: MyCourseTutorProps) {
  
  // Filter students belonging to this specific course
  const courseStudents = students.filter(st => {
    if (!st.grade || !loggedCourse) return false;
    const normSt = st.grade.toLowerCase().replace(/\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    const normLogged = loggedCourse.toLowerCase().replace(/\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    return normSt === normLogged || st.grade === loggedCourse;
  });

  // Active sub-section state
  const [activeTab, setActiveTab] = useState<'students' | 'grades' | 'attendance' | 'conduct'>('students');

  // SUCCESS TOASTS / FEEDBACK
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<'success' | 'error' | 'info'>('success');
  
  const triggerLocalToast = (msg: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage(msg);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4500);
  };

  // --- GOOGLE DRIVE OAUTH & SYNC STATE ---
  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);
  const [isSigningInGoogle, setIsSigningInGoogle] = useState(false);
  const [isSavingToDrive, setIsSavingToDrive] = useState(false);
  const [lastDriveSyncTime, setLastDriveSyncTime] = useState<string | null>(() => {
    return localStorage.getItem(`lastDriveSync_${loggedCourse}`) || null;
  });
  const [lastDriveFileLink, setLastDriveFileLink] = useState<string | null>(null);
  
  // Drive Backups Modal state
  const [showDriveBackupsModal, setShowDriveBackupsModal] = useState(false);
  const [driveBackupsList, setDriveBackupsList] = useState<DriveFileInfo[]>([]);
  const [isLoadingBackups, setIsLoadingBackups] = useState(false);
  const [isRestoringBackup, setIsRestoringBackup] = useState(false);

  // Initialize Firebase Auth Listener
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setGoogleToken(token);
      },
      () => {
        setGoogleUser(null);
        setGoogleToken(null);
      }
    );
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setIsSigningInGoogle(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        setGoogleToken(result.accessToken);
        triggerLocalToast(`¡Conectado a Google Drive como ${result.user.email}!`, 'success');
      }
    } catch (err: any) {
      console.error('Error al autenticar Google Drive:', err);
      triggerLocalToast(err.message || 'Error al iniciar sesión con Google.', 'error');
    } finally {
      setIsSigningInGoogle(false);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await logoutGoogle();
      setGoogleUser(null);
      setGoogleToken(null);
      triggerLocalToast('Sesión de Google Drive cerrada.', 'info');
    } catch (err: any) {
      console.error('Error al cerrar sesión de Google:', err);
    }
  };

  /**
   * Save course student database to Creator's Google Drive.
   */
  const handleSaveToGoogleDrive = async () => {
    let token = googleToken;
    if (!token) {
      // Prompt user to sign in
      try {
        setIsSigningInGoogle(true);
        const result = await googleSignIn();
        if (!result) {
          triggerLocalToast('Se requiere inicio de sesión con Google para guardar en Drive.', 'error');
          return;
        }
        token = result.accessToken;
        setGoogleUser(result.user);
        setGoogleToken(result.accessToken);
      } catch (e: any) {
        triggerLocalToast('No se completó el acceso a Google Drive.', 'error');
        return;
      } finally {
        setIsSigningInGoogle(false);
      }
    }

    if (!token) return;

    setIsSavingToDrive(true);
    try {
      const courseCleanName = loggedCourse.replace(/\s+/g, '_').replace(/[\/\\:]/g, '-');
      const fileName = `BD_Estudiantes_Atahualpa_${courseCleanName}.json`;

      const payload: CourseDatabaseBackupPayload = {
        institution: "Unidad Educativa Atahualpa",
        amie: "17H01619",
        system: "EduGestión Pro v3.5",
        exportDate: new Date().toISOString(),
        creatorEmail: googleUser?.email || "acarvajalparedes@gmail.com",
        course: loggedCourse,
        teacherName: loggedTeacherName,
        totalStudents: courseStudents.length,
        students: courseStudents,
        grades: grades.filter(g => courseStudents.some(s => s.id === g.studentId)),
        attendanceRecords: attendanceRecords.filter(a => courseStudents.some(s => s.id === a.studentId))
      };

      const result = await saveDatabaseToDrive(token, fileName, payload);
      
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString();
      setLastDriveSyncTime(nowStr);
      localStorage.setItem(`lastDriveSync_${loggedCourse}`, nowStr);
      if (result.file?.webViewLink) {
        setLastDriveFileLink(result.file.webViewLink);
      }

      triggerLocalToast(
        result.isUpdate 
          ? `¡Base de datos actualizada en el Google Drive de ${googleUser?.email || 'creador'}!` 
          : `¡Base de datos guardada con éxito en Google Drive!`,
        'success'
      );
    } catch (err: any) {
      console.error('Error guardando en Google Drive:', err);
      triggerLocalToast(err.message || 'Error al guardar en Google Drive.', 'error');
    } finally {
      setIsSavingToDrive(false);
    }
  };

  /**
   * Load existing backups list from Google Drive
   */
  const handleOpenDriveBackups = async () => {
    let token = googleToken;
    if (!token) {
      try {
        const result = await googleSignIn();
        if (!result) return;
        token = result.accessToken;
        setGoogleUser(result.user);
        setGoogleToken(result.accessToken);
      } catch (e) {
        return;
      }
    }
    if (!token) return;

    setShowDriveBackupsModal(true);
    setIsLoadingBackups(true);
    try {
      const files = await listDatabaseBackupsFromDrive(token);
      setDriveBackupsList(files);
    } catch (err: any) {
      console.error('Error al listar archivos de Drive:', err);
      triggerLocalToast(err.message || 'Error al obtener respaldos de Google Drive.', 'error');
    } finally {
      setIsLoadingBackups(false);
    }
  };

  /**
   * Restore a backup directly from Google Drive
   */
  const handleRestoreFromDriveFile = async (file: DriveFileInfo) => {
    if (!googleToken) return;
    const confirmRestore = window.confirm(
      `¿Desea restaurar la base de datos desde el archivo de Drive "${file.name}"? Los datos actuales del curso serán actualizados.`
    );
    if (!confirmRestore) return;

    setIsRestoringBackup(true);
    try {
      const data = await downloadDatabaseFromDrive(googleToken, file.id);
      if (data && Array.isArray(data.students)) {
        if (onRestoreDatabase) {
          // Merge or replace students of this course
          const otherStudents = allStudents.length > 0 ? allStudents.filter(s => s.grade !== loggedCourse) : [];
          const mergedStudents = [...otherStudents, ...data.students];
          
          const otherGrades = allGrades.length > 0 ? allGrades.filter(g => !data.students.some((s: Student) => s.id === g.studentId)) : [];
          const mergedGrades = [...otherGrades, ...(data.grades || [])];

          const otherAtt = allAttendanceRecords.length > 0 ? allAttendanceRecords.filter(a => !data.students.some((s: Student) => s.id === a.studentId)) : [];
          const mergedAtt = [...otherAtt, ...(data.attendanceRecords || [])];

          onRestoreDatabase(mergedStudents, mergedGrades, mergedAtt);
        } else {
          // Add students individually
          data.students.forEach((st: Student) => {
            const exists = students.some(s => s.id === st.id);
            if (exists) {
              onUpdateStudent(st);
            } else {
              onAddStudent(st);
            }
          });
        }
        setShowDriveBackupsModal(false);
        triggerLocalToast(`Base de datos restaurada con éxito desde Google Drive (${data.students.length} estudiantes).`, 'success');
      } else {
        triggerLocalToast('El archivo seleccionado no tiene una estructura de base de datos válida.', 'error');
      }
    } catch (err: any) {
      console.error('Error al restaurar desde Drive:', err);
      triggerLocalToast(err.message || 'Error al restaurar base de datos.', 'error');
    } finally {
      setIsRestoringBackup(false);
    }
  };

  /**
   * Download course database as JSON to local computer
   */
  const handleDownloadLocalJson = () => {
    const payload = {
      institution: "Unidad Educativa Atahualpa",
      amie: "17H01619",
      course: loggedCourse,
      teacher: loggedTeacherName,
      exportDate: new Date().toISOString(),
      students: courseStudents,
      grades: grades.filter(g => courseStudents.some(s => s.id === g.studentId)),
      attendance: attendanceRecords.filter(a => courseStudents.some(s => s.id === a.studentId))
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BD_Alumnos_${loggedCourse.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    triggerLocalToast(`Base de datos descargada localmente como archivo JSON.`, 'success');
  };

  // --- SUBTAB 1: ADD STUDENT FORM ---
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentPhoto, setNewStudentPhoto] = useState<string>('');
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [needsSpecialAttention, setNeedsSpecialAttention] = useState(false);
  const [specialNeedsDetail, setSpecialNeedsDetail] = useState('');

  const handleSuggestEmail = (name: string) => {
    if (!name.trim()) return;
    const parts = name.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/\s+/);
    if (parts.length >= 2) {
      setNewStudentEmail(`${parts[0]}.${parts[1]}@atahualpa.edu.ec`);
    } else if (parts.length === 1) {
      setNewStudentEmail(`${parts[0]}@atahualpa.edu.ec`);
    }
  };

  const handleAddNewStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim() || !parentName.trim() || !parentEmail.trim() || !parentPhone.trim()) {
      triggerLocalToast('Por favor complete todos los campos obligatorios marcados con asterisco (*).', 'error');
      return;
    }

    const newStudentId = `est-${Date.now()}`;
    const firstThree = newStudentName.trim().substring(0, 3).toUpperCase().replace(/\s/g, 'X');
    const randomThree = Math.floor(100 + Math.random() * 900);
    const generatedAccessCode = `${firstThree}${randomThree}`;

    const newStudentObj: Student = {
      id: newStudentId,
      name: newStudentName.trim(),
      grade: loggedCourse,
      email: newStudentEmail.trim() || `${newStudentName.trim().toLowerCase().replace(/\s+/g, '.')}@atahualpa.edu.ec`,
      parentName: parentName.trim(),
      parentEmail: parentEmail.trim(),
      parentPhone: parentPhone.trim(),
      needsSpecialAttention,
      specialNeedsDetail: needsSpecialAttention ? specialNeedsDetail.trim() : undefined,
      photoUrl: newStudentPhoto || `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?auto=format&fit=crop&q=80&w=120`,
      accessCode: generatedAccessCode,
      conduct: 'B',
      conductComment: 'Comportamiento satisfactorio en aula de clases.',
      milestones: needsSpecialAttention ? [
        { id: `m-${Date.now()}-1`, title: 'Participación adaptada en dinámicas del curso', completed: false },
        { id: `m-${Date.now()}-2`, title: 'Bitácora de acompañamiento y tutoría psicopedagógica', completed: false }
      ] : undefined
    };

    onAddStudent(newStudentObj);
    onSeedStudentGrades(newStudentId);

    // Reset Form Fields
    setNewStudentName('');
    setNewStudentEmail('');
    setNewStudentPhoto('');
    setParentName('');
    setParentEmail('');
    setParentPhone('');
    setNeedsSpecialAttention(false);
    setSpecialNeedsDetail('');

    triggerLocalToast(`Estudiante "${newStudentObj.name}" registrado con éxito en la base de datos. Código: ${generatedAccessCode}`);
  };

  // --- EDIT STUDENT MODAL STATE ---
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  const handleOpenEditModal = (student: Student) => {
    setEditingStudent({ ...student });
  };

  const handleSaveStudentEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    if (!editingStudent.name.trim() || !editingStudent.parentName?.trim() || !editingStudent.parentEmail?.trim()) {
      triggerLocalToast('Por favor complete los campos obligatorios del estudiante.', 'error');
      return;
    }

    onUpdateStudent(editingStudent);
    triggerLocalToast(`Datos de "${editingStudent.name}" actualizados correctamente en la base de datos.`, 'success');
    setEditingStudent(null);
  };

  // --- DELETE STUDENT MODAL STATE (Explicit confirmation required) ---
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  const handleConfirmDeleteStudent = () => {
    if (!studentToDelete) return;
    const name = studentToDelete.name;
    if (onDeleteStudent) {
      onDeleteStudent(studentToDelete.id);
    }
    setStudentToDelete(null);
    triggerLocalToast(`Estudiante "${name}" y su historial de calificaciones fueron eliminados de la base de datos.`, 'info');
  };

  // --- SUBTAB 3: DAILY ATTENDANCE RECORDING ---
  const [tempAttendance, setTempAttendance] = useState<Record<string, { status: AttendanceStatus, minutes: number, just: string }>>({});

  const handleSetTempAttendance = (studentId: string, status: AttendanceStatus) => {
    setTempAttendance(prev => ({
      ...prev,
      [studentId]: {
        status,
        minutes: prev[studentId]?.minutes ?? 10,
        just: prev[studentId]?.just ?? ''
      }
    }));
  };

  const handleSetTempMinutes = (studentId: string, minutes: number) => {
    setTempAttendance(prev => ({
      ...prev,
      [studentId]: {
        status: prev[studentId]?.status ?? 'asistencia',
        minutes,
        just: prev[studentId]?.just ?? ''
      }
    }));
  };

  const handleSetTempJust = (studentId: string, just: string) => {
    setTempAttendance(prev => ({
      ...prev,
      [studentId]: {
        status: prev[studentId]?.status ?? 'asistencia',
        minutes: prev[studentId]?.minutes ?? 10,
        just
      }
    }));
  };

  const saveIndividualAttendance = (studentId: string, studentName: string) => {
    const data = tempAttendance[studentId] || { status: 'asistencia', minutes: 10, just: '' };
    onAddAttendanceRecord({
      studentId,
      date: new Date().toISOString().split('T')[0],
      status: data.status,
      minutesLate: data.status === 'atraso' ? data.minutes : undefined,
      justification: data.status === 'falta' ? data.just : undefined,
      author: loggedTeacherName
    });

    triggerLocalToast(`Asistencia de ${studentName} guardada como: ${data.status.toUpperCase()}`);
  };

  const saveAllAttendanceCommit = () => {
    courseStudents.forEach(st => {
      const data = tempAttendance[st.id] || { status: 'asistencia', minutes: 10, just: '' };
      onAddAttendanceRecord({
        studentId: st.id,
        date: new Date().toISOString().split('T')[0],
        status: data.status,
        minutesLate: data.status === 'atraso' ? data.minutes : undefined,
        justification: data.status === 'falta' ? data.just : undefined,
        author: loggedTeacherName
      });
    });

    triggerLocalToast(`Asistencia de la jornada escolar registrada para todo el aula.`);
  };

  // --- SUBTAB 4: STUDENT CONDUCT LOEI ---
  const [tempConduct, setTempConduct] = useState<Record<string, { conduct: 'A' | 'B' | 'C' | 'D' | 'E', comment: string }>>({});

  const handleSetTempConductVal = (studentId: string, conduct: 'A' | 'B' | 'C' | 'D' | 'E') => {
    setTempConduct(prev => ({
      ...prev,
      [studentId]: {
        conduct,
        comment: prev[studentId]?.comment ?? ''
      }
    }));
  };

  const handleSetTempConductComment = (studentId: string, comment: string) => {
    setTempConduct(prev => ({
      ...prev,
      [studentId]: {
        conduct: prev[studentId]?.conduct ?? 'B',
        comment
      }
    }));
  };

  const saveIndividualConduct = (st: Student) => {
    const data = tempConduct[st.id] || { conduct: st.conduct || 'B', comment: st.conductComment || '' };
    const updatedStudent: Student = {
      ...st,
      conduct: data.conduct,
      conductComment: data.comment
    };
    onUpdateStudent(updatedStudent);
    triggerLocalToast(`Conducta LOEI registrada para ${st.name}: Escala [${data.conduct}]`);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-left font-sans" id="my-course-tutor-portal">
      
      {/* Toast Feedback */}
      {toastMessage && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2 transition-all ${
          toastType === 'success' ? 'bg-emerald-50 border-emerald-300 text-emerald-800' :
          toastType === 'error' ? 'bg-rose-50 border-rose-300 text-rose-800' :
          'bg-indigo-50 border-indigo-300 text-indigo-800'
        }`}>
          {toastType === 'success' ? <CheckCircle size={16} className="text-emerald-600 shrink-0" /> :
           toastType === 'error' ? <XCircle size={16} className="text-rose-600 shrink-0" /> :
           <Info size={16} className="text-indigo-600 shrink-0" />}
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Info Area */}
      <div className="p-5 bg-radial-at-t from-indigo-900 to-slate-900 text-white border-b border-indigo-950">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-amber-500 text-slate-950 font-black text-[9.5px] uppercase px-2 py-0.5 rounded shadow-sm">
                Tutoría de Curso Activa
              </span>
              <span className="text-indigo-200 font-mono text-[10.5px]">AMIE: 17H01619</span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight">
              AULA: <span className="text-amber-400">{loggedCourse}</span>
            </h2>
            <p className="text-xs text-slate-300 font-medium">
              Docente Responsable: <strong className="text-white">{loggedTeacherName}</strong> • {courseStudents.length} Estudiantes Matriculados
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Google Drive Connection Badge */}
            {googleUser ? (
              <div className="p-1 px-3 bg-emerald-950/80 border border-emerald-500/40 rounded-xl text-emerald-300 text-[11px] font-bold flex items-center gap-2">
                <Cloud size={14} className="text-emerald-400" />
                <span className="truncate max-w-[170px]" title={googleUser.email || ''}>
                  Drive: {googleUser.email?.split('@')[0]}
                </span>
                <button 
                  onClick={handleGoogleLogout}
                  className="text-emerald-400 hover:text-rose-300 text-[10px] underline ml-1 cursor-pointer"
                  title="Cerrar sesión de Google Drive"
                >
                  Desconectar
                </button>
              </div>
            ) : (
              <button
                onClick={handleGoogleSignIn}
                disabled={isSigningInGoogle}
                className="p-1.5 px-3 bg-white text-slate-800 hover:bg-slate-100 font-bold text-xs rounded-xl shadow-sm transition-all flex items-center gap-2 cursor-pointer border border-slate-200 disabled:opacity-50"
                title="Vincular cuenta de Google Drive para guardar copias de seguridad"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>{isSigningInGoogle ? 'Conectando...' : 'Conectar Google Drive'}</span>
              </button>
            )}

            {onTeacherLogout && (
              <button
                onClick={onTeacherLogout}
                className="p-1.5 px-3.5 bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs rounded-xl shadow-sm transition-all flex items-center gap-1.5 cursor-pointer border border-rose-400/50 hover:shadow-md"
                title="Cerrar la sesión actual del docente tutor"
              >
                <LogOut size={13} />
                <span>Finalizar Sesión</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* DATABASE SYNCHRONIZATION & ACTIONS HUB */}
      <div className="p-3.5 bg-slate-900 text-white border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 text-white rounded-lg shadow-inner">
            <Database size={16} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-100">Base de Datos de Estudiantes</span>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-semibold px-2 py-0.2 rounded-full">
                Sincronización Local Activa
              </span>
            </div>
            <p className="text-[10.5px] text-slate-400">
              {courseStudents.length} registros en memoria • {lastDriveSyncTime ? `Último respaldo en Drive: ${lastDriveSyncTime}` : 'Sin respaldo en Drive reciente'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Save to Drive Button */}
          <button
            type="button"
            onClick={handleSaveToGoogleDrive}
            disabled={isSavingToDrive}
            className="p-1.5 px-3.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow flex items-center gap-2 cursor-pointer disabled:opacity-50"
            title="Guardar base de datos del curso directamente en la cuenta de Google Drive del creador"
          >
            {isSavingToDrive ? <Loader2 size={13} className="animate-spin" /> : <CloudUpload size={14} />}
            <span>{isSavingToDrive ? 'Guardando en Drive...' : 'Guardar en Google Drive'}</span>
          </button>

          {/* View Drive Backups History */}
          <button
            type="button"
            onClick={handleOpenDriveBackups}
            className="p-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-indigo-200 border border-slate-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            title="Ver respaldos anteriores guardados en Google Drive y restaurar"
          >
            <History size={13} />
            <span>Respaldos en Drive</span>
          </button>

          {/* Download JSON Backup */}
          <button
            type="button"
            onClick={handleDownloadLocalJson}
            className="p-1.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            title="Descargar copia de seguridad en formato JSON"
          >
            <Download size={13} />
            <span>Exportar JSON</span>
          </button>

          {lastDriveFileLink && (
            <a
              href={lastDriveFileLink}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 px-2 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 border border-indigo-700 rounded-xl text-xs font-bold flex items-center gap-1"
              title="Abrir el archivo guardado en Google Drive"
            >
              <ExternalLink size={12} />
              <span>Ver en Drive</span>
            </a>
          )}
        </div>
      </div>

      {/* Workspace Inner Navigation Tabs */}
      <div className="p-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-1.5">
        {[
          { id: 'students', label: '1. Registro & Base de Datos de Alumnos 👤', color: 'border-indigo-500' },
          { id: 'grades', label: '2. Calificaciones por Materia 📝', color: 'border-amber-500' },
          { id: 'attendance', label: '3. Asistencia Diaria 📅', color: 'border-rose-500' },
          { id: 'conduct', label: '4. Calificación de Conducta 🌟', color: 'border-emerald-500' }
        ].map(tb => {
          const isActive = activeTab === tb.id;
          return (
            <button
              key={tb.id}
              onClick={() => setActiveTab(tb.id as any)}
              className={`text-xs p-2 px-3.5 font-extrabold rounded-lg transition-all border cursor-pointer ${
                isActive 
                  ? 'bg-slate-900 text-white border-slate-900 shadow-sm' 
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {tb.label}
            </button>
          );
        })}
      </div>

      {/* Main Tab Content */}
      <div className="p-6">
        
        {/* TAB 1: REGISTER, UPDATE, DELETE & MANAGE STUDENTS */}
        {activeTab === 'students' && (
          <div className="space-y-6">
            
            {/* Action Bar / Summary Info */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h3 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                  <UserPlus size={15} className="text-indigo-600" /> Registrar Nuevo Estudiante en {loggedCourse}
                </h3>
                <p className="text-[11px] text-slate-500 leading-normal">
                  Ingrese los datos para incorporar el alumno en la base de datos oficial. Los cambios se guardan localmente y se pueden sincronizar con Google Drive.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="p-1 px-2.5 bg-indigo-50 border border-indigo-200 text-indigo-750 font-bold text-xs rounded-lg">
                  Total: {courseStudents.length} Alumnos
                </span>
              </div>
            </div>

            {/* Form to Register Student */}
            <form onSubmit={handleAddNewStudentSubmit} className="space-y-4 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 bg-white p-5 border border-slate-200 rounded-2xl shadow-xs">
              
              <div className="space-y-1 col-span-1 md:col-span-2">
                <h4 className="text-[11px] font-extrabold text-indigo-700 uppercase tracking-wider border-b border-slate-100 pb-1">
                  1. Datos del Estudiante
                </h4>
              </div>

              {/* Photo Upload for Student */}
              <div className="col-span-1 md:col-span-2">
                <PhotoUpload 
                  currentPhotoUrl={newStudentPhoto}
                  onPhotoChange={setNewStudentPhoto}
                  label="Foto del Estudiante (Carnet / Matrícula)"
                  sublabel="Arrastre una foto o haga clic para subir desde su equipo o celular (JPG, PNG)"
                  defaultName={newStudentName || 'Estudiante'}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10.5px] font-bold text-slate-600">Apellidos y Nombres Completos *</label>
                <input 
                  type="text"
                  required
                  placeholder="Ej. SÁNCHEZ PAREDES LUIS ANTONIO"
                  value={newStudentName}
                  onChange={e => {
                    setNewStudentName(e.target.value);
                    handleSuggestEmail(e.target.value);
                  }}
                  className="w-full p-2 text-xs bg-slate-50 border border-slate-250 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10.5px] font-bold text-slate-600 flex items-center justify-between">
                  <span>Correo Institucional Estudiantil (Auto-sugerido)</span>
                  <span className="text-[9px] text-slate-400 italic">Opcional</span>
                </label>
                <input 
                  type="email"
                  placeholder="Ej. luis.sanchez@atahualpa.edu.ec"
                  value={newStudentEmail}
                  onChange={e => setNewStudentEmail(e.target.value)}
                  className="w-full p-2 text-xs bg-slate-50 border border-slate-250 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-medium font-mono"
                />
              </div>

              <div className="space-y-1 col-span-1 md:col-span-2 pt-2">
                <h4 className="text-[11px] font-extrabold text-indigo-700 uppercase tracking-wider border-b border-slate-100 pb-1">
                  2. Datos del Representante Legal (Padre/Madre/Tutor)
                </h4>
              </div>

              <div className="space-y-1">
                <label className="block text-[10.5px] font-bold text-slate-600">Nombre Completo del Representante *</label>
                <input 
                  type="text"
                  required
                  placeholder="Ej. MARÍA HELENA PAREDES"
                  value={parentName}
                  onChange={e => setParentName(e.target.value)}
                  className="w-full p-2 text-xs bg-slate-50 border border-slate-250 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10.5px] font-bold text-slate-600 flex items-center justify-between">
                  <span>Correo Electrónico del Representante</span>
                  <span className="text-[9px] text-slate-400 italic">Opcional</span>
                </label>
                <input 
                  type="email"
                  placeholder="Ej. m.paredes@gmail.com (Opcional)"
                  value={parentEmail}
                  onChange={e => setParentEmail(e.target.value)}
                  className="w-full p-2 text-xs bg-slate-50 border border-slate-250 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-medium font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10.5px] font-bold text-slate-600">Teléfono Móvil de Contacto *</label>
                <input 
                  type="text"
                  required
                  placeholder="Ej. +593 99 123 4567"
                  value={parentPhone}
                  onChange={e => setParentPhone(e.target.value)}
                  className="w-full p-2 text-xs bg-slate-50 border border-slate-250 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-medium"
                />
              </div>

              {/* NEE Toggle Section */}
              <div className="p-3 bg-amber-50/50 border border-amber-200/60 rounded-xl space-y-3 col-span-1 md:col-span-2 mt-1">
                <div className="flex items-center space-x-2">
                  <input 
                    type="checkbox"
                    id="needsAttentionTutorAdd"
                    checked={needsSpecialAttention}
                    onChange={e => setNeedsSpecialAttention(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                  />
                  <label htmlFor="needsAttentionTutorAdd" className="text-xs font-bold text-slate-700 flex items-center gap-1.5 select-none cursor-pointer">
                    <ShieldAlert size={14} className="text-amber-600" />
                    <span>Este estudiante requiere atención prioritaria por Necesidades Educativas Especiales (NEE)</span>
                  </label>
                </div>

                {needsSpecialAttention && (
                  <div className="space-y-2 animate-fadeIn text-xs">
                    <div>
                      <label className="block text-[10px] font-bold text-amber-800 uppercase mb-0.5">Diagnóstico Clínico / Técnico DECE</label>
                      <textarea 
                        rows={2}
                        placeholder="Ej. Dislexia fonológica de grado moderado. Requiere mayor tiempo en evaluaciones escritas..."
                        value={specialNeedsDetail}
                        onChange={e => setSpecialNeedsDetail(e.target.value)}
                        className="w-full p-2 bg-white border border-amber-200 rounded-lg text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <div className="col-span-1 md:col-span-2 pt-2 flex items-center justify-between border-t border-slate-100">
                <p className="text-[10px] text-slate-400 italic">
                  * Al registrar se autogenerará el código de acceso del representante para el simulador móvil.
                </p>
                <button
                  type="submit"
                  className="p-2.5 px-6 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all shadow flex items-center gap-2 cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Registrar Estudiante en la Base de Datos</span>
                </button>
              </div>

            </form>

            {/* Students Table with Update, Delete & Database Actions */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider border-l-4 border-indigo-500 pl-2">
                  Registro de Alumnos en {loggedCourse} ({courseStudents.length})
                </h3>
                <span className="text-[11px] text-slate-500">
                  Acciones disponibles: <strong>Editar</strong> (actualizar datos) y <strong>Borrar</strong>
                </span>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase">
                      <th className="p-3 pl-4">Foto / Estudiante</th>
                      <th className="p-3">ID / Matrícula</th>
                      <th className="p-3">Correo Institucional</th>
                      <th className="p-3">Representante & Contacto</th>
                      <th className="p-3">NEE</th>
                      <th className="p-3 text-center">Código Acceso</th>
                      <th className="p-3 text-center w-[130px]">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {courseStudents.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-slate-400 italic font-medium">
                          No hay estudiantes matriculados en este paralelo todavía. Use el formulario superior para añadir el primero.
                        </td>
                      </tr>
                    ) : (
                      courseStudents.map(st => (
                        <tr key={st.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="p-3 pl-4">
                            <div className="flex items-center gap-2.5">
                              <img 
                                src={st.photoUrl} 
                                alt={st.name} 
                                className="w-7 h-7 rounded-full object-cover border border-slate-200 shrink-0"
                                referrerPolicy="no-referrer"
                              />
                              <div>
                                <div className="font-bold text-slate-800 leading-none">{st.name}</div>
                                <span className="text-[9.5px] text-slate-400 mt-0.5 inline-block">{st.grade}</span>
                              </div>
                            </div>
                          </td>
                          <td className="p-3 font-mono text-[11px] text-slate-500">
                            {st.id}
                          </td>
                          <td className="p-3 font-mono text-[11px] text-slate-600">
                            {st.email}
                          </td>
                          <td className="p-3">
                            <div className="font-medium text-slate-700">{st.parentName}</div>
                            <div className="text-[10px] text-slate-450 flex flex-wrap gap-x-2">
                              <span>✉ {st.parentEmail}</span>
                              <span>📞 {st.parentPhone}</span>
                            </div>
                          </td>
                          <td className="p-3">
                            {st.needsSpecialAttention ? (
                              <span className="p-0.5 px-2 bg-amber-50 border border-amber-200 text-amber-700 text-[9.5px] font-bold rounded-full" title={st.specialNeedsDetail}>
                                ⚠️ Sí (NEE)
                              </span>
                            ) : (
                              <span className="text-slate-400 font-medium">No requiere</span>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            <span className="p-1 px-2 bg-slate-100 text-slate-700 font-mono font-bold text-[10.5px] rounded border border-slate-200">
                              {st.accessCode}
                            </span>
                          </td>
                          <td className="p-3 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* Edit Button */}
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(st)}
                                className="p-1.5 px-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                                title="Actualizar datos del estudiante"
                              >
                                <Pencil size={12} />
                                <span>Editar</span>
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => setStudentToDelete(st)}
                                className="p-1.5 px-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                                title="Eliminar estudiante de la base de datos"
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: GRADES MATRIX (Connected with SubjectMatrix) */}
        {activeTab === 'grades' && (
          <div className="space-y-4">
            <div className="p-3.5 bg-gradient-to-r from-amber-50/90 via-indigo-50/70 to-emerald-50/70 border border-amber-200/80 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs shadow-2xs">
              <div className="space-y-0.5">
                <div className="flex items-center flex-wrap gap-2 font-extrabold text-slate-800">
                  <BookOpen size={16} className="text-amber-600 animate-pulse" />
                  <span className="text-xs">Calificaciones por Materia • Conectado a la Matriz de Calificaciones</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-300 flex items-center gap-1">
                    <CheckCircle2 size={10} className="text-emerald-600" /> Sincronización en Tiempo Real
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Todas las notas ingresadas por materia en {loggedCourse} actualizan instantáneamente la Matriz Oficial, el cálculo automático de Notas Finales LOEI y los reportes institucionales.
                </p>
              </div>

              {onNavigateToMatrix && (
                <button
                  type="button"
                  onClick={onNavigateToMatrix}
                  className="shrink-0 p-2 px-3.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                  title="Ir a la vista completa de la Matriz General de Calificaciones"
                >
                  <FileSpreadsheet size={14} />
                  <span>Ver Matriz Institucional</span>
                </button>
              )}
            </div>

            <SubjectMatrix 
              students={students}
              grades={grades}
              onUpdateGrade={onUpdateGrade}
              courses={courses}
              teachers={teachers}
              gradeSubjectTeachers={gradeSubjectTeachers}
              onUpdateGradeSubjectTeachers={onUpdateGradeSubjectTeachers}
              levelSubjects={levelSubjects}
              loggedCourse={loggedCourse}
              loggedTeacherName={loggedTeacherName}
            />
          </div>
        )}

        {/* TAB 3: DAILY ATTENDANCE RECORDING */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <div className="p-4 bg-rose-50/40 border border-rose-150 rounded-xl space-y-2">
              <h3 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <Calendar size={15} className="text-rose-600" /> Registro de Asistencia del Aula de Hoy
              </h3>
              <p className="text-[11px] text-slate-500 leading-normal">
                Determine si el estudiante asistió puntualmente, tuvo un retraso (indicando la cantidad de minutos) o inasistencia. Los padres recibirán notificaciones en vivo si se marca como Falta o Atraso.
              </p>
              <div className="pt-1.5">
                <button
                  type="button"
                  onClick={saveAllAttendanceCommit}
                  className="p-1.5 px-4 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white font-bold text-xs rounded-lg transition-colors shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle size={13} />
                  <span>Registrar Asistencia en Bloque (Toda el Aula)</span>
                </button>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase">
                    <th className="p-3.5 pl-5">Estudiante</th>
                    <th className="p-3.5 text-center w-[300px]">Novedad de Asistencia</th>
                    <th className="p-3.5 w-[250px]">Detalle / Justificación / Minutos de Atraso</th>
                    <th className="p-3.5 text-center w-[110px]">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {courseStudents.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-400 italic">
                        No hay estudiantes para registrar.
                      </td>
                    </tr>
                  ) : (
                    courseStudents.map(st => {
                      const temp = tempAttendance[st.id] || { status: 'asistencia', minutes: 10, just: '' };
                      
                      return (
                        <tr key={st.id} className="hover:bg-slate-50/50">
                          <td className="p-3 pl-5">
                            <div className="font-bold text-slate-700">{st.name}</div>
                            <span className="text-[9.5px] text-slate-400">{st.id}</span>
                          </td>

                          <td className="p-3">
                            <div className="flex items-center justify-center gap-1">
                              {[
                                { status: 'asistencia' as AttendanceStatus, label: 'Asistió ✅', color: 'bg-emerald-500 text-white shadow-sm border-emerald-600', inactive: 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200' },
                                { status: 'atraso' as AttendanceStatus, label: 'Atraso ⚠️', color: 'bg-amber-500 text-slate-950 shadow-sm border-amber-600', inactive: 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200' },
                                { status: 'falta' as AttendanceStatus, label: 'Inasistió 🚫', color: 'bg-rose-500 text-white shadow-sm border-rose-600', inactive: 'bg-white hover:bg-slate-100 text-slate-600 border-slate-200' }
                              ].map(opt => {
                                const active = temp.status === opt.status;
                                return (
                                  <button
                                    key={opt.status}
                                    type="button"
                                    onClick={() => handleSetTempAttendance(st.id, opt.status)}
                                    className={`p-1 px-3.5 text-[10px] font-extrabold rounded-lg border transition-all cursor-pointer ${
                                      active ? opt.color : opt.inactive
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </td>

                          <td className="p-3">
                            {temp.status === 'atraso' && (
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] text-slate-500 font-bold whitespace-nowrap">Demora (min):</span>
                                <input 
                                  type="number"
                                  min={1}
                                  max={120}
                                  value={temp.minutes}
                                  onChange={e => handleSetTempMinutes(st.id, Math.max(1, parseInt(e.target.value) || 0))}
                                  className="w-16 p-1 text-center font-mono font-bold bg-white border border-slate-250 rounded focus:outline-none"
                                />
                                <span className="text-[10px] text-slate-400">minutos</span>
                              </div>
                            )}

                            {temp.status === 'falta' && (
                              <div className="space-y-1">
                                <input 
                                  type="text"
                                  placeholder="Justificación / Motivo"
                                  value={temp.just}
                                  onChange={e => handleSetTempJust(st.id, e.target.value)}
                                  className="w-full p-1.5 text-xs bg-white border border-slate-250 rounded focus:border-rose-400 focus:outline-none font-medium"
                                />
                              </div>
                            )}

                            {temp.status === 'asistencia' && (
                              <span className="text-[10.5px] text-slate-400 italic">Asistencia normal</span>
                            )}
                          </td>

                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => saveIndividualAttendance(st.id, st.name)}
                              className="p-1 px-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] rounded-lg transition-colors flex items-center gap-1 mx-auto cursor-pointer"
                            >
                              <Save size={11} />
                              <span>Guardar</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: STUDENT CONDUCT LOEI */}
        {activeTab === 'conduct' && (
          <div className="space-y-6">
            <div className="p-4 bg-emerald-50/30 border border-emerald-150 rounded-xl space-y-1">
              <h3 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <Star size={15} className="text-emerald-600 animate-pulse" /> Calificación de Comportamiento y Conducta LOEI
              </h3>
              <p className="text-[11px] text-slate-500 leading-normal">
                Determine la calificación de comportamiento oficial bajo los estándares de la Ley Orgánica de Educación Intercultural (LOEI). Esto se registrará de forma persistente en la ficha de cada estudiante y se reflejará en las boletas trimestrales.
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase">
                    <th className="p-3.5 pl-5">Estudiante</th>
                    <th className="p-3.5 w-[220px]">Rango LOEI</th>
                    <th className="p-3.5">Recomendación Pedagógica / Comportamiento</th>
                    <th className="p-3.5 text-center w-[120px]">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150">
                  {courseStudents.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-400 italic">
                        No hay alumnos.
                      </td>
                    </tr>
                  ) : (
                    courseStudents.map(st => {
                      const data = tempConduct[st.id] || { 
                        conduct: st.conduct || 'B', 
                        comment: st.conductComment || 'Comportamiento satisfactorio en aula de clases.' 
                      };

                      return (
                        <tr key={st.id} className="hover:bg-slate-50/50">
                          <td className="p-3 pl-5">
                            <div className="font-bold text-slate-700">{st.name}</div>
                            <span className="text-[9.5px] font-mono text-slate-400">{st.id}</span>
                          </td>

                          <td className="p-3">
                            <select
                              value={data.conduct}
                              onChange={e => handleSetTempConductVal(st.id, e.target.value as any)}
                              className="p-1.5 text-xs bg-slate-50 border border-slate-250 focus:border-emerald-400 rounded-lg focus:outline-none w-full font-bold text-slate-800"
                            >
                              <option value="A">A - Muy Satisfactorio</option>
                              <option value="B">B - Satisfactorio</option>
                              <option value="C">C - Poco Satisfactorio</option>
                              <option value="D">D - Mejorable</option>
                              <option value="E">E - Insatisfactorio</option>
                            </select>
                          </td>

                          <td className="p-3">
                            <input 
                              type="text"
                              value={data.comment}
                              onChange={e => handleSetTempConductComment(st.id, e.target.value)}
                              placeholder="Ej. Respeta las normas de convivencia grupal y participa proactivamente."
                              className="w-full p-1.5 text-xs bg-white border border-slate-250 rounded-lg focus:border-emerald-400 focus:outline-none font-medium"
                            />
                          </td>

                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => saveIndividualConduct(st)}
                              className="p-1 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg transition-colors flex items-center gap-1 mx-auto cursor-pointer"
                            >
                              <Check size={12} />
                              <span>Asentar</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* --- EDIT STUDENT MODAL --- */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
                  <Pencil size={18} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-800">Actualizar Datos del Estudiante</h3>
                  <p className="text-[11px] text-slate-400">ID: {editingStudent.id} • Aula: {editingStudent.grade}</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <XCircle size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveStudentEdit} className="space-y-4 text-xs">
              {/* Photo Upload for Student */}
              <PhotoUpload 
                currentPhotoUrl={editingStudent.photoUrl}
                onPhotoChange={photo => setEditingStudent({ ...editingStudent, photoUrl: photo })}
                label="Foto del Estudiante (Carnet / Matrícula)"
                sublabel="Haga clic o arrastre para actualizar la foto del estudiante"
                defaultName={editingStudent.name}
              />

              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-700">Apellidos y Nombres Completos *</label>
                <input 
                  type="text"
                  required
                  value={editingStudent.name}
                  onChange={e => setEditingStudent({ ...editingStudent, name: e.target.value })}
                  className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-700">Correo Institucional</label>
                  <input 
                    type="email"
                    value={editingStudent.email}
                    onChange={e => setEditingStudent({ ...editingStudent, email: e.target.value })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-700">Código de Acceso del Representante</label>
                  <input 
                    type="text"
                    required
                    value={editingStudent.accessCode || ''}
                    onChange={e => setEditingStudent({ ...editingStudent, accessCode: e.target.value.toUpperCase() })}
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-mono font-bold uppercase"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <h4 className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider mb-2">
                  Datos del Representante Legal
                </h4>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-slate-700">Nombre del Representante *</label>
                    <input 
                      type="text"
                      required
                      value={editingStudent.parentName}
                      onChange={e => setEditingStudent({ ...editingStudent, parentName: e.target.value })}
                      className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700 flex items-center justify-between">
                        <span>Correo del Representante</span>
                        <span className="text-[9px] text-slate-400 italic">Opcional</span>
                      </label>
                      <input 
                        type="email"
                        value={editingStudent.parentEmail || ''}
                        onChange={e => setEditingStudent({ ...editingStudent, parentEmail: e.target.value })}
                        placeholder="contacto@correo.com (Opcional)"
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-700">Teléfono Móvil *</label>
                      <input 
                        type="text"
                        required
                        value={editingStudent.parentPhone}
                        onChange={e => setEditingStudent({ ...editingStudent, parentPhone: e.target.value })}
                        className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-indigo-500 focus:outline-none font-medium text-xs"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* NEE Attention in Edit */}
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
                <div className="flex items-center space-x-2">
                  <input 
                    type="checkbox"
                    id="editNeedsAttention"
                    checked={editingStudent.needsSpecialAttention || false}
                    onChange={e => setEditingStudent({ ...editingStudent, needsSpecialAttention: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded"
                  />
                  <label htmlFor="editNeedsAttention" className="text-xs font-bold text-slate-700 cursor-pointer">
                    Requiere Adaptación / Acompañamiento NEE (DECE)
                  </label>
                </div>

                {editingStudent.needsSpecialAttention && (
                  <div>
                    <label className="block text-[10px] font-bold text-amber-800 uppercase mb-0.5">Detalle del Diagnóstico</label>
                    <textarea 
                      rows={2}
                      value={editingStudent.specialNeedsDetail || ''}
                      onChange={e => setEditingStudent({ ...editingStudent, specialNeedsDetail: e.target.value })}
                      className="w-full p-2 bg-white border border-amber-200 rounded-lg text-slate-800 focus:outline-none text-xs"
                      placeholder="Diagnóstico psicopedagógico..."
                    />
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="p-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="p-2 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center gap-1.5 shadow cursor-pointer"
                >
                  <Save size={13} />
                  <span>Guardar Cambios en Base de Datos</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- EXPLICIT DELETE CONFIRMATION DIALOG (Mandatory Safety Rule) --- */}
      {studentToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 animate-fadeIn space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-3 bg-rose-100 text-rose-700 rounded-xl shrink-0">
                <AlertTriangle size={22} />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm text-slate-800">¿Eliminar Estudiante de la Base de Datos?</h3>
                <p className="text-xs text-slate-600 leading-normal">
                  Está a punto de borrar definitivamente al estudiante <strong className="text-slate-900">{studentToDelete.name}</strong> del aula <strong>{loggedCourse}</strong>.
                </p>
                <p className="text-[11px] text-rose-600 font-medium">
                  ⚠️ Se eliminarán también sus registros de calificaciones trimestrales y asistencia asociados. Esta acción no se puede deshacer.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="p-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteStudent}
                className="p-2 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow cursor-pointer"
              >
                <Trash2 size={13} />
                <span>Sí, Eliminar de la Base de Datos</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- GOOGLE DRIVE BACKUPS & RESTORE MODAL --- */}
      {showDriveBackupsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 animate-fadeIn space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                  <Cloud size={18} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-800">Respaldos Guardados en Google Drive</h3>
                  <p className="text-[11px] text-slate-500">Cuenta activa: {googleUser?.email || 'Google Drive'}</p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setShowDriveBackupsModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <XCircle size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {isLoadingBackups ? (
                <div className="p-8 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
                  <Loader2 size={24} className="animate-spin text-emerald-600" />
                  <p className="text-xs font-bold">Consultando archivos de respaldo en Google Drive...</p>
                </div>
              ) : driveBackupsList.length === 0 ? (
                <div className="p-8 text-center text-slate-400 italic bg-slate-50 rounded-xl border border-slate-200">
                  No se encontraron copias de seguridad de EduGestión Pro en su Google Drive. Haga clic en <strong>"Guardar en Google Drive"</strong> para crear su primer respaldo.
                </div>
              ) : (
                <div className="space-y-2">
                  {driveBackupsList.map(file => (
                    <div 
                      key={file.id}
                      className="p-3.5 bg-slate-50 hover:bg-emerald-50/40 border border-slate-200 hover:border-emerald-300 rounded-xl flex items-center justify-between gap-3 transition-colors"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs text-slate-800 truncate">{file.name}</span>
                          <span className="p-0.5 px-2 bg-emerald-100 text-emerald-800 text-[9.5px] font-bold rounded">
                            Drive JSON
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          Modificado: {file.modifiedTime ? new Date(file.modifiedTime).toLocaleString() : 'Fecha no disponible'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {file.webViewLink && (
                          <a
                            href={file.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 px-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-250 rounded-lg text-xs font-bold flex items-center gap-1"
                            title="Abrir en pestaña de Google Drive"
                          >
                            <ExternalLink size={12} />
                            <span>Ver</span>
                          </a>
                        )}
                        <button
                          type="button"
                          disabled={isRestoringBackup}
                          onClick={() => handleRestoreFromDriveFile(file)}
                          className="p-1.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer disabled:opacity-50"
                          title="Restaurar este respaldo en la aplicación"
                        >
                          <Upload size={12} />
                          <span>Restaurar</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
              <span className="text-[11px] text-slate-400">
                Los archivos se guardan en la raíz de su Google Drive personal.
              </span>
              <button
                type="button"
                onClick={() => setShowDriveBackupsModal(false)}
                className="p-1.5 px-4 bg-slate-900 text-white font-bold rounded-xl cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
