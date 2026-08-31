/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Smartphone, Bell, Calendar, BookOpen, AlertCircle, FileSpreadsheet, Clipboard, 
  MapPin, Clock, CheckCircle2, ShieldAlert, ArrowLeft, WifiOff, Eye,
  Lock, Unlock, LogOut, Key, ShieldCheck, UserCheck, ChevronRight, RefreshCw,
  X, Sparkles, Check, ChevronDown
} from 'lucide-react';
import { Student, AttendanceRecord, TrimestralGrades, RealtimeNotification, ProgressLog } from '../types';
import { getSubjectsForGrade } from '../data';

interface MobileSimulatorProps {
  student: Student;
  students: Student[];
  allNotifications: RealtimeNotification[];
  attendanceRecords: AttendanceRecord[];
  grades: TrimestralGrades[];
  progressLogs: ProgressLog[];
  offlineMode: boolean;
  onJustifyAbsence: (recordId: string, justification: string) => void;
  onMarkNotificationRead: (id: string) => void;
  onAcknowledgeNotification: (id: string) => void;
}

interface PushToastItem {
  id: string;
  title: string;
  body: string;
  type: 'atraso' | 'falta' | 'calificacion' | 'nee' | 'general';
  sentAt: string;
  studentName?: string;
}

export default function MobileSimulator({
  student,
  students = [],
  allNotifications,
  attendanceRecords,
  grades,
  progressLogs,
  offlineMode,
  onJustifyAbsence,
  onMarkNotificationRead,
  onAcknowledgeNotification
}: MobileSimulatorProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'attendance' | 'grades' | 'nee' | 'notifs' | 'periodico'>('grades');
  const [selectedNotifForJustify, setSelectedNotifForJustify] = useState<string | null>(null);
  const [justificationInput, setJustificationInput] = useState('');
  const [signStatus, setSignStatus] = useState<Record<string, boolean>>({});

  // Auth States for parents
  const [demoMode, setDemoMode] = useState<boolean>(true); // Mode switch
  const [authStudentId, setAuthStudentId] = useState<string | null>(null);
  const [selectedStudentLoginId, setSelectedStudentLoginId] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState('');
  const [isShowingPassword, setIsShowingPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [showToast, setShowToast] = useState<string | null>(null);
  
  // Real-time Push Notification Toasts with smooth motion animations
  const [pushToasts, setPushToasts] = useState<PushToastItem[]>([]);
  const [showTestMenu, setShowTestMenu] = useState(false);
  const knownNotifIdsRef = useRef<Set<string>>(new Set(allNotifications.map(n => n.id)));
  const isFirstMountRef = useRef(true);

  // Sync login selection with currently active student state
  useEffect(() => {
    if (student) {
      setSelectedStudentLoginId(student.id);
    }
  }, [student]);

  // Determine current student profile active inside the phone mockup
  const isParentLoggedIn = !demoMode && authStudentId !== null;
  const currentPhoneStudent = demoMode 
    ? student 
    : (students.find(s => s.id === authStudentId) || student);

  // Detect incoming real-time notifications sent from the administrative panel
  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      knownNotifIdsRef.current = new Set(allNotifications.map(n => n.id));
      return;
    }

    if (!currentPhoneStudent) return;

    // Find newly added notifications
    const newItems = allNotifications.filter(n => !knownNotifIdsRef.current.has(n.id));
    
    if (newItems.length > 0) {
      // Filter items relevant for current student (or all if in general broadcast)
      const relevant = newItems.filter(n => n.studentId === currentPhoneStudent.id || !n.studentId);
      
      relevant.forEach(n => {
        const toastItem: PushToastItem = {
          id: n.id,
          title: n.title,
          body: n.body,
          type: (n.type as any) || 'general',
          sentAt: n.sentAt || new Date().toISOString(),
          studentName: currentPhoneStudent.name
        };

        // Add to active toast queue
        setPushToasts(prev => [toastItem, ...prev.filter(t => t.id !== toastItem.id).slice(0, 2)]);

        // Auto dismiss after 6.5 seconds
        setTimeout(() => {
          setPushToasts(prev => prev.filter(t => t.id !== toastItem.id));
        }, 6500);
      });

      // Update known IDs
      allNotifications.forEach(n => knownNotifIdsRef.current.add(n.id));
    }
  }, [allNotifications, currentPhoneStudent?.id, currentPhoneStudent?.name]);

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => {
      setShowToast(null);
    }, 4000);
  };

  const dismissPushToast = (id: string) => {
    setPushToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleTestPushNotification = (type: 'atraso' | 'falta' | 'calificacion' | 'nee' | 'general' = 'general') => {
    if (!currentPhoneStudent) return;
    const testId = `test-push-${Date.now()}`;
    const templates: Record<string, { title: string; body: string }> = {
      atraso: {
        title: '⚠️ Alerta de Atraso Registrado',
        body: `Su representado(a) ${currentPhoneStudent.name} registró un atraso de 15 minutos en la primera jornada académica.`
      },
      falta: {
        title: '🚫 Registro de Falta Escolar',
        body: `Se ha registrado una inasistencia para ${currentPhoneStudent.name} correspondiente a la jornada de hoy.`
      },
      calificacion: {
        title: '📊 Notificación de Calificación',
        body: `Se ha actualizado la nota trimestral para ${currentPhoneStudent.name} en Matemáticas (8.7/10.0).`
      },
      nee: {
        title: '🌟 Logro e Hito NEE Alcanzado',
        body: `${currentPhoneStudent.name} ha completado con éxito el hito pedagógico adaptado en el área correspondiente.`
      },
      general: {
        title: '🔔 Notificación Institucional',
        body: `U.E. Atahualpa: Se ha emitido un nuevo comunicado oficial para los representantes de ${currentPhoneStudent.grade}.`
      }
    };

    const sel = templates[type] || templates.general;
    const testToast: PushToastItem = {
      id: testId,
      title: sel.title,
      body: sel.body,
      type: type as any,
      sentAt: new Date().toISOString(),
      studentName: currentPhoneStudent.name
    };

    setPushToasts(prev => [testToast, ...prev.filter(t => t.id !== testId).slice(0, 2)]);
    setShowTestMenu(false);

    setTimeout(() => {
      setPushToasts(prev => prev.filter(t => t.id !== testId));
    }, 6500);
  };

  // Resolved grades for this student including Estudios Sociales
  const studentGrades = React.useMemo(() => {
    if (!currentPhoneStudent) return [];
    
    const raw = grades.filter(g => g.studentId === currentPhoneStudent.id);
    const subjectsForStudent = getSubjectsForGrade(currentPhoneStudent.grade || '10mo Año de Básica - Paralelo A')
      .filter(s => s !== 'Historia y Cívica');
    
    const list: TrimestralGrades[] = [];

    // 1. Include standard subjects for student's level
    subjectsForStudent.forEach(subj => {
      const match = raw.find(g => 
        g.subject.trim().toLowerCase() === subj.trim().toLowerCase() ||
        (subj === 'Estudios Sociales' && g.subject.trim().toLowerCase() === 'historia y cívica')
      );
      if (match) {
        list.push({
          ...match,
          subject: subj,
          t1: typeof match.t1 === 'number' ? match.t1 : 0,
          t2: typeof match.t2 === 'number' ? match.t2 : 0,
          t3: typeof match.t3 === 'number' ? match.t3 : 0,
        });
      } else {
        list.push({
          id: `${currentPhoneStudent.id}-${subj}`,
          studentId: currentPhoneStudent.id,
          subject: subj,
          t1: 0,
          t2: 0,
          t3: 0,
          updatedAt: new Date().toISOString()
        });
      }
    });

    // 2. Also append any extra subjects explicitly entered in raw grades
    raw.forEach(g => {
      if (g.subject === 'Historia y Cívica') return;
      if (!list.some(item => item.subject.trim().toLowerCase() === g.subject.trim().toLowerCase())) {
        list.push({
          ...g,
          t1: typeof g.t1 === 'number' ? g.t1 : 0,
          t2: typeof g.t2 === 'number' ? g.t2 : 0,
          t3: typeof g.t3 === 'number' ? g.t3 : 0,
        });
      }
    });

    return list;
  }, [grades, currentPhoneStudent]);

  if (!currentPhoneStudent) {
    return (
      <div className="relative mx-auto w-full max-w-[370px] bg-slate-900 border-[10px] border-slate-950 rounded-[40px] shadow-2xl overflow-hidden aspect-[9/19.2] flex flex-col items-center justify-center p-6 text-center text-slate-300" id="mobile-simulator-layout">
        <Smartphone size={48} className="text-slate-500 mb-3 animate-pulse" />
        <p className="text-xs font-bold">No hay estudiantes seleccionados</p>
        <p className="text-[10px] text-slate-500 mt-1">Por favor registre un estudiante para habilitar el simulador móvil.</p>
      </div>
    );
  }

  // Filter attendance and notifications for this specific student
  const studentAttendance = attendanceRecords
    .filter(r => r.studentId === currentPhoneStudent.id)
    .slice()
    .sort((a,b) => b.date.localeCompare(a.date));

  const studentLogs = progressLogs.filter(p => p.studentId === currentPhoneStudent.id);
  const studentNotifs = allNotifications
    .filter(n => n.studentId === currentPhoneStudent.id)
    .slice()
    .sort((a, b) => b.sentAt.localeCompare(a.sentAt));

  const unreadCount = studentNotifs.filter(n => !n.read).length;

  const totalAbsences = studentAttendance.filter(r => r.status === 'falta').length;
  const totalLates = studentAttendance.filter(r => r.status === 'atraso').length;
  const totalLateMinutes = studentAttendance
    .filter(r => r.status === 'atraso')
    .reduce((sum, r) => sum + (r.minutesLate || 0), 0);

  const calculateStudentGPA = () => {
    if (studentGrades.length === 0) return 0;
    const averages = studentGrades.map(g => {
      const q1 = typeof g.t1 === 'number' ? g.t1 : 0;
      const q2 = typeof g.t2 === 'number' ? g.t2 : 0;
      const q3 = typeof g.t3 === 'number' ? g.t3 : 0;
      return (q1 + q2 + q3) / 3;
    });
    const sum = averages.reduce((acc, val) => acc + val, 0);
    return Number((sum / studentGrades.length).toFixed(2));
  };

  const handleJustifySubmit = (recordId: string) => {
    if (isParentLoggedIn) {
      triggerToast('Modo de consulta familiar seguro: No tiene privilegios para modificar registros.');
      return;
    }
    if (!justificationInput.trim()) return;
    onJustifyAbsence(recordId, justificationInput);
    setSelectedNotifForJustify(null);
    setJustificationInput('');
  };

  const signNotification = (notifId: string) => {
    if (isParentLoggedIn) {
      triggerToast('Modo de consulta familiar seguro: No tiene privilegios para firmar registros.');
      return;
    }
    setSignStatus(prev => ({ ...prev, [notifId]: true }));
    onAcknowledgeNotification(notifId);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const match = students.find(s => s.id === selectedStudentLoginId);
    if (!match) {
      setLoginError('Estudiante no encontrado en nómina.');
      return;
    }
    if (match.accessCode === passwordInput.trim()) {
      setAuthStudentId(match.id);
      setLoginError('');
      setPasswordInput('');
      triggerToast(`Acceso Autorizado: Tutor de ${match.name}`);
    } else {
      setLoginError('Clave incorrecta para este alumno. Intente de nuevo.');
    }
  };

  const handleLogOut = () => {
    setAuthStudentId(null);
    setPasswordInput('');
    setLoginError('');
    triggerToast('Sesión de tutor cerrada correctamente.');
  };

  // Diagnostic NEE Progress calculate
  const milestoneCount = currentPhoneStudent.milestones?.length || 0;
  const completedMilestones = currentPhoneStudent.milestones?.filter(m => m.completed).length || 0;
  const neeProgressPercent = milestoneCount > 0 ? Math.round((completedMilestones / milestoneCount) * 100) : 0;

  return (
    <div className="relative mx-auto w-full max-w-[370px]" id="mobile-simulator-layout">
      
      {/* Operating Mode Selector Tabs & Simulation Trigger */}
      <div className="mb-3 space-y-1.5">
        <div className="bg-slate-100 p-1 rounded-xl flex gap-1 border border-slate-200 text-xs items-center">
          <button 
            onClick={() => {
              setDemoMode(true);
              setLoginError('');
            }}
            className={`flex-1 py-1.5 px-2 rounded-lg font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
              demoMode 
                ? 'bg-indigo-600 text-white shadow-xs' 
                : 'text-slate-600 hover:bg-slate-200/50'
            }`}
            title="El teléfono se sincroniza automáticamente con lo que seleccionas en el portal del docente."
          >
            <RefreshCw size={11.5} className={demoMode ? 'animate-spin-slow' : ''} />
            <span>Sincronizado</span>
          </button>
          <button 
            onClick={() => setDemoMode(false)}
            className={`flex-1 py-1.5 px-2 rounded-lg font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
              !demoMode 
                ? 'bg-amber-500 text-slate-950 shadow-xs' 
                : 'text-slate-600 hover:bg-slate-200/50'
            }`}
            title="Simula que el tutor debe poner su contraseña institucional para ver el reporte de su hijo."
          >
            <Lock size={11.5} />
            <span>Clave</span>
          </button>

          {/* Test Push Toast Trigger Button */}
          <div className="relative">
            <button
              onClick={() => setShowTestMenu(prev => !prev)}
              className="py-1.5 px-2.5 rounded-lg font-extrabold flex items-center gap-1 transition-all cursor-pointer bg-slate-850 hover:bg-slate-900 text-amber-400 border border-slate-700 shadow-xs text-[10.5px]"
              title="Probar animación de notificación push"
            >
              <Bell size={11.5} className="animate-pulse" />
              <span>Probar Push</span>
              <ChevronDown size={10} />
            </button>

            {showTestMenu && (
              <div className="absolute right-0 top-full mt-1.5 w-48 bg-slate-900 text-white border border-slate-750 rounded-xl p-1.5 shadow-2xl z-50 text-[10px] space-y-1 animate-fade-in">
                <div className="text-[8.5px] font-black uppercase tracking-wider text-slate-400 px-2 py-0.5">
                  Simular Notificación
                </div>
                <button
                  type="button"
                  onClick={() => handleTestPushNotification('atraso')}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-800 text-amber-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Clock size={11} className="shrink-0 text-amber-400" />
                  <span>Alerta de Atraso</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTestPushNotification('falta')}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-800 text-rose-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <AlertCircle size={11} className="shrink-0 text-rose-400" />
                  <span>Alerta de Inasistencia</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTestPushNotification('calificacion')}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-800 text-indigo-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <FileSpreadsheet size={11} className="shrink-0 text-indigo-400" />
                  <span>Nueva Calificación</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleTestPushNotification('nee')}
                  className="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-800 text-emerald-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles size={11} className="shrink-0 text-emerald-400" />
                  <span>Logro NEE Alcanzado</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Phone Case Frame */}
      <div className="relative border-[10px] border-slate-900 rounded-[44px] bg-slate-950 p-3 shadow-2xl overflow-hidden min-h-[690px] flex flex-col justify-between">
        
        {/* Notch / Speaker */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 h-5 w-28 bg-slate-900 rounded-full z-50 flex items-center justify-center">
          <div className="h-1.5 w-8 bg-slate-700 rounded-full"></div>
        </div>

        {/* Dynamic status bar */}
        <div className="flex justify-between items-center px-4 pt-1 pb-1 text-[10px] text-slate-400 font-mono select-none z-30">
          <span>09:04 AM</span>
          <div className="flex items-center space-x-1">
            {offlineMode ? (
              <span className="flex items-center text-rose-500 gap-0.5">
                <WifiOff size={10} /> Conexión Local
              </span>
            ) : (
              <span className="flex items-center text-emerald-500 gap-0.5 animate-pulse">
                ● {demoMode ? 'Docente Link' : 'Secure Vault'}
              </span>
            )}
            <span className="bg-slate-850 px-1 rounded text-[8px] uppercase border border-slate-800">E2EE</span>
          </div>
        </div>

        {/* Push Notifications & System Toasts Container (Animated with motion/react) */}
        <div className="absolute top-8 left-3 right-3 z-50 pointer-events-none flex flex-col gap-2">
          <AnimatePresence mode="sync">
            {pushToasts.map(toast => (
              <motion.div
                key={toast.id}
                layout
                initial={{ y: -65, opacity: 0, scale: 0.9, filter: 'blur(4px)' }}
                animate={{ y: 0, opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ y: -50, opacity: 0, scale: 0.92, filter: 'blur(2px)', transition: { duration: 0.22 } }}
                transition={{ type: 'spring', stiffness: 440, damping: 28 }}
                className="pointer-events-auto bg-slate-900/95 backdrop-blur-xl border border-slate-700/80 text-white p-3 rounded-2xl shadow-2xl overflow-hidden ring-1 ring-white/15"
              >
                {/* Color accent line */}
                <div className={`absolute top-0 left-0 right-0 h-1 ${
                  toast.type === 'falta' ? 'bg-rose-500 shadow-rose-500/50' :
                  toast.type === 'atraso' ? 'bg-amber-500 shadow-amber-500/50' :
                  toast.type === 'calificacion' ? 'bg-indigo-500 shadow-indigo-500/50' :
                  toast.type === 'nee' ? 'bg-emerald-500 shadow-emerald-500/50' : 'bg-sky-500 shadow-sky-500/50'
                } shadow-sm`} />

                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                      toast.type === 'falta' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' :
                      toast.type === 'atraso' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' :
                      toast.type === 'calificacion' ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40' :
                      toast.type === 'nee' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
                    }`}>
                      {toast.type === 'falta' && <AlertCircle size={13} />}
                      {toast.type === 'atraso' && <Clock size={13} />}
                      {toast.type === 'calificacion' && <FileSpreadsheet size={13} />}
                      {toast.type === 'nee' && <Sparkles size={13} />}
                      {toast.type === 'general' && <Bell size={13} />}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[8.5px] font-black uppercase tracking-wider text-slate-300">EduGestión Pro</span>
                        <span className="text-[7.5px] text-slate-500">• Ahora</span>
                      </div>
                      <h5 className="font-extrabold text-[10.5px] text-white leading-tight mt-0.5">{toast.title}</h5>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissPushToast(toast.id)}
                    className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
                    title="Cerrar notificación"
                  >
                    <X size={12} />
                  </button>
                </div>

                <p className="text-[9.5px] text-slate-300 leading-snug mt-1.5 pl-8 pr-1 font-sans">
                  {toast.body}
                </p>

                {/* Action footer */}
                <div className="mt-2 pl-8 flex items-center justify-between text-[8px] text-slate-400">
                  <span className="truncate max-w-[170px] text-slate-400 font-medium">👤 Para: {toast.studentName || currentPhoneStudent.name}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onMarkNotificationRead(toast.id);
                      dismissPushToast(toast.id);
                    }}
                    className="text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider flex items-center gap-0.5 cursor-pointer"
                  >
                    <Check size={9} /> Leído
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* System / Action Toast */}
          <AnimatePresence>
            {showToast && (
              <motion.div
                key="system-toast"
                initial={{ y: -30, opacity: 0, scale: 0.95 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -30, opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="pointer-events-auto bg-slate-900/95 backdrop-blur-md border border-indigo-500/30 text-slate-100 px-3.5 py-2.5 rounded-xl text-[10px] flex items-center gap-2.5 shadow-2xl ring-1 ring-white/10"
              >
                <ShieldAlert size={13} className="text-amber-400 shrink-0" />
                <span className="font-sans font-medium flex-1 leading-snug">{showToast}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* LOG IN CARD GATE: Render lock screen if parents mode is chosen and not logged in */}
        {!demoMode && !authStudentId ? (
          <div className="flex-1 bg-slate-900 text-slate-150 rounded-[30px] p-4 flex flex-col justify-between scrollbar-none relative max-h-[610px] animate-fade-in text-xs">
            <div className="my-auto space-y-4">
              
              {/* Institutional header lock logo */}
              <div className="text-center space-y-1">
                <div className="w-11 h-11 bg-gradient-to-tr from-amber-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-md">
                  <Lock size={18} className="text-white" />
                </div>
                <h4 className="font-extrabold text-slate-100 text-sm tracking-tight mt-2 uppercase">UNIDAD EDUCATIVA ATAHUALPA</h4>
                <p className="text-[10px] text-slate-400 font-medium">Portal de Acompañamiento Tutor</p>
                <div className="h-px bg-slate-800 w-20 mx-auto mt-2"></div>
              </div>

              {/* Login form */}
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                
                {/* Ward/Student Selection */}
                <div>
                  <label className="block text-[9.5px] text-slate-400 font-semibold mb-1 uppercase tracking-wider">Seleccionar Alumno Tutoriado</label>
                  <select
                    value={selectedStudentLoginId}
                    onChange={e => {
                      setSelectedStudentLoginId(e.target.value);
                      setLoginError('');
                    }}
                    className="w-full p-2 bg-slate-800 hover:bg-slate-750 text-slate-105 border border-slate-750 focus:border-amber-400 focus:outline-none rounded-lg text-[11px] font-sans font-medium"
                    required
                  >
                    {students.map(st => (
                      <option key={st.id} value={st.id}>{st.name} ({st.grade.replace('Año de Básica', 'Año')})</option>
                    ))}
                  </select>
                </div>

                {/* Password input */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[9.5px] text-slate-400 font-semibold uppercase tracking-wider">Clave de Acceso del Tutor</label>
                    <span className="text-[8px] bg-slate-800 text-slate-400 rounded px-1">AES-256</span>
                  </div>
                  <div className="relative">
                    <input 
                      type={isShowingPassword ? 'text' : 'password'}
                      placeholder="Ingrese los 6 caracteres"
                      value={passwordInput}
                      onChange={e => {
                        setPasswordInput(e.target.value);
                        setLoginError('');
                      }}
                      className="w-full p-2 pr-8 bg-slate-800 text-slate-100 border border-slate-750 focus:border-amber-400 focus:outline-none rounded-lg font-mono text-center tracking-widest font-bold uppercase text-[12px]"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setIsShowingPassword(!isShowingPassword)}
                      className="absolute right-2 top-2 text-slate-400 hover:text-slate-200"
                    >
                      <Eye size={12} />
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="text-[9.5px] text-rose-400 font-semibold text-center mt-1 animate-pulse bg-rose-950/20 p-1.5 rounded border border-rose-900/30">
                    ⚠️ {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black rounded-xl text-[11px] uppercase transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer mt-2"
                >
                  <Unlock size={12.5} />
                  <span>Validar Clave Familiar</span>
                </button>
              </form>

              {/* Simulation Helper Panel: list of passwords so the user knows them */}
              <div className="bg-slate-850/60 p-2.5 border border-slate-800/80 rounded-xl space-y-1.5">
                <div className="flex items-center gap-1 text-[9px] text-indigo-400 font-bold uppercase">
                  <Key size={10} />
                  <span>Claves de Simulación Escolar:</span>
                </div>
                <p className="text-[8px] text-slate-500 leading-normal mb-1">
                  Ingrese una clave asociada al alumno para simular el acceso seguro del respectivo tutor:
                </p>
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[9px]">
                  {students.slice(0, 6).map(st => (
                    <div 
                      key={st.id} 
                      onClick={() => {
                        setSelectedStudentLoginId(st.id);
                        setPasswordInput(st.accessCode || '');
                        setLoginError('');
                      }}
                      className="bg-slate-800 hover:bg-slate-750 p-1 rounded border border-slate-750/30 text-left pl-1.5 cursor-pointer flex justify-between items-center group transition"
                    >
                      <span className="text-slate-400 truncate max-w-[70px] group-hover:text-slate-200">{st.name.split(' ')[0]}</span>
                      <strong className="text-emerald-400 text-[9.5px] pr-1">{st.accessCode}</strong>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Link back to unified demo */}
            <button
              onClick={() => {
                setDemoMode(true);
                setLoginError('');
              }}
              className="text-[9.5px] text-slate-500 hover:text-indigo-400 text-center font-medium block mx-auto underline mt-2"
            >
              Uso Directo: Interfaz de Pruebas Sincronizada
            </button>
          </div>
        ) : (
          /* MAIN PORTAL COMPONENT SCREEN (Unlocks once authed or in synchronous demo) */
          <div className="flex-1 bg-slate-900 text-slate-100 rounded-[30px] p-3 overflow-y-auto flex flex-col justify-between scrollbar-none relative max-h-[610px]">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2.5 shrink-0">
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <img 
                    src={currentPhoneStudent.photoUrl} 
                    alt={currentPhoneStudent.name} 
                    className="w-10 h-10 rounded-full object-cover border border-slate-700"
                    referrerPolicy="no-referrer"
                  />
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-slate-900"></span>
                </div>
                <div>
                  <h5 className="font-semibold text-xs leading-none text-slate-100">{currentPhoneStudent.name}</h5>
                  <p className="text-[9px] text-slate-400 truncate max-w-[150px]">{currentPhoneStudent.grade.replace('Año de Básica', 'Año')}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-1.5">
                {/* Secure Sign Out Button for representative mode */}
                {isParentLoggedIn ? (
                  <button 
                    onClick={handleLogOut}
                    className="p-1.5 bg-rose-950/40 hover:bg-rose-900/60 rounded-lg text-rose-400 transition-colors border border-rose-900/40 flex items-center gap-1"
                    title="Cerrar Sesión Segura del Representante"
                  >
                    <LogOut size={12} />
                    <span className="text-[9px] font-bold">Salir</span>
                  </button>
                ) : (
                  <div className="p-1 px-2 bg-indigo-950/50 rounded-md border border-indigo-900/30 text-indigo-400 text-[8.5px] font-black uppercase font-mono">
                    Demo Sync
                  </div>
                )}
              </div>
            </div>

            {/* Read-Only Status Notice at the top of content */}
            <div className="mb-2.5 bg-gradient-to-r from-amber-500/10 to-indigo-600/10 border border-amber-500/20 p-2 rounded-xl text-[9px] flex items-center gap-1.5">
              <ShieldCheck size={13} className="text-amber-400 shrink-0" />
              <div className="flex-1 text-[8.5px] leading-tight text-slate-350">
                <span className="text-amber-300 font-bold">Acceso Restringido (Tutor Legal):</span> Solo tiene permisos de consulta para reportes académicos.
              </div>
            </div>

            {/* Main App Content View Switcher */}
            <div className="flex-1 text-xs overflow-y-auto pr-0.5 scrollbar-thin">
              {activeTab === 'grades' && (
                <div className="space-y-3.5 animate-fade-in text-[11px]">
                  {/* Official Header */}
                  <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-750 text-center relative overflow-hidden space-y-1">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl"></div>
                    <div className="text-[7.5px] text-amber-400 font-extrabold uppercase tracking-widest font-mono">REPÚBLICA DEL ECUADOR • MINEDUC</div>
                    <h4 className="font-extrabold text-[10.5px] text-white leading-tight">UNIDAD EDUCATIVA ATAHUALPA</h4>
                    <p className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Boleta de Calificaciones Trimestrales</p>
                    <div className="h-0.5 bg-slate-700/50 w-12 mx-auto my-1"></div>
                    
                    <div className="grid grid-cols-2 text-[8px] text-slate-300 text-left gap-x-2 pt-1 font-sans">
                      <div><span className="text-slate-500 font-semibold">ESTUDIANTE:</span> <strong className="text-slate-200">{currentPhoneStudent.name}</strong></div>
                      <div><span className="text-slate-500 font-semibold">REPRESENTANTE:</span> <strong className="text-slate-200">{currentPhoneStudent.parentName}</strong></div>
                      <div><span className="text-slate-500 font-semibold">JORNADA:</span> <strong className="text-slate-200">Vespertina</strong></div>
                      <div><span className="text-slate-500 font-semibold">AÑO LECTIVO:</span> <strong className="text-slate-200">2025-2026</strong></div>
                    </div>
                  </div>

                  {/* Table of Subjects */}
                  <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
                    <div className="grid grid-cols-6 text-[8px] text-slate-400 font-extrabold px-2 py-1.5 uppercase tracking-wider text-center border-b border-slate-800 bg-slate-950/60">
                      <span className="text-left col-span-2 pl-1">Asignatura</span>
                      <span>Q1</span>
                      <span>Q2</span>
                      <span>Q3</span>
                      <span>PROM</span>
                    </div>

                    <div className="divide-y divide-slate-850">
                      {studentGrades.map((g) => {
                        const avg = ((g.t1 + g.t2 + g.t3) / 3).toFixed(2);
                        const isFailing = Number(avg) < 7.0;
                        return (
                          <div 
                            key={g.id} 
                            className={`grid grid-cols-6 items-center text-[10px] p-2 text-center ${
                              isFailing ? 'bg-rose-950/15' : 'hover:bg-slate-850/20'
                            }`}
                          >
                            <span className="text-left font-bold text-slate-200 col-span-2 text-[9px] truncate pl-1" title={g.subject}>
                              {g.subject}
                            </span>
                            <span className="font-mono text-slate-350">{g.t1.toFixed(2)}</span>
                            <span className="font-mono text-slate-350">{g.t2.toFixed(2)}</span>
                            <span className="font-mono text-slate-350">{g.t3.toFixed(2)}</span>
                            <span className={`font-mono font-black ${isFailing ? 'text-rose-400 bg-rose-950/40 px-1 py-0.5 rounded-sm' : 'text-emerald-400 bg-emerald-950/20 px-1 py-0.5 rounded-sm'}`}>
                              {avg}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Conduct and GPA Row */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-slate-850 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">Comportamiento (Conducta)</span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-lg font-black font-mono text-amber-400 bg-amber-950/40 px-2.5 py-0.5 rounded-lg border border-amber-900/30">
                          {currentPhoneStudent.conduct || 'B'}
                        </span>
                        <div className="text-[8.5px] leading-tight text-slate-350">
                          <strong className="block text-slate-200">
                            {currentPhoneStudent.conduct === 'A' ? 'Excelente' :
                             currentPhoneStudent.conduct === 'B' ? 'Muy Bueno' :
                             currentPhoneStudent.conduct === 'C' ? 'Suficiente' :
                             currentPhoneStudent.conduct === 'D' ? 'Mejorable' : 'Insuficiente'}
                          </strong>
                          <span>Junta Académica</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-850 p-2.5 rounded-xl border border-slate-800 flex flex-col justify-between">
                      <div>
                        <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">Promedio de Rendimiento</span>
                        <div className="text-lg font-mono font-black text-slate-100 mt-0.5">{calculateStudentGPA()}/10.0</div>
                      </div>
                      <span className={`text-[8.5px] font-bold ${calculateStudentGPA() >= 9.0 ? 'text-emerald-400' : calculateStudentGPA() >= 7.0 ? 'text-indigo-300' : 'text-rose-400'}`}>
                        {calculateStudentGPA() >= 9.0 ? '🌟 Rendimiento Excelente' : calculateStudentGPA() >= 7.0 ? '✔ Aprobado' : '⚠ Requiere Refuerzo Académico'}
                      </span>
                    </div>
                  </div>

                  {/* Attendance Section */}
                  <div className="bg-slate-850 p-2.5 rounded-xl border border-slate-800 space-y-2">
                    <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block">Registro y Control de Asistencia (Anual)</span>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-slate-900/60 p-1.5 rounded border border-slate-800/40">
                        <span className="text-[7px] text-slate-400 block uppercase font-bold">Asistencias</span>
                        <strong className="text-emerald-400 font-mono text-[11px]">{180 - (studentAttendance.filter(r => r.status === 'falta' && r.justification).length + studentAttendance.filter(r => r.status === 'falta' && !r.justification).length)}</strong>
                        <span className="text-[7px] text-slate-500 block">días</span>
                      </div>
                      <div className="bg-slate-900/60 p-1.5 rounded border border-slate-800/40">
                        <span className="text-[7px] text-slate-400 block uppercase font-bold">Justificadas</span>
                        <strong className="text-indigo-400 font-mono text-[11px]">{studentAttendance.filter(r => r.status === 'falta' && r.justification).length}</strong>
                        <span className="text-[7px] text-slate-500 block">faltas</span>
                      </div>
                      <div className="bg-slate-900/60 p-1.5 rounded border border-slate-800/40">
                        <span className="text-[7px] text-slate-400 block uppercase font-bold">No Justificadas</span>
                        <strong className="text-rose-400 font-mono text-[11px]">{studentAttendance.filter(r => r.status === 'falta' && !r.justification).length}</strong>
                        <span className="text-[7px] text-slate-500 block">faltas</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center bg-slate-900/40 p-1 rounded border border-slate-800/20 text-[7.5px]">
                      <span className="text-slate-400 font-bold">TASA DE ASISTENCIA EFECTIVA:</span>
                      <strong className="font-mono text-emerald-400 text-[9px]">{(((180 - (studentAttendance.filter(r => r.status === 'falta' && r.justification).length + studentAttendance.filter(r => r.status === 'falta' && !r.justification).length)) / 180) * 100).toFixed(1)}%</strong>
                    </div>
                  </div>

                  {/* Observations Section */}
                  <div className="bg-slate-850/60 p-2.5 rounded-xl border border-slate-800 space-y-1">
                    <span className="text-[8px] text-slate-450 font-bold uppercase tracking-wider">Recomendaciones del Docente Tutor</span>
                    <p className="text-[9px] text-slate-300 leading-normal italic font-sans font-medium">
                      "{currentPhoneStudent.conductComment || (calculateStudentGPA() >= 9.0 ? 'Felicitaciones por su excelente desempeño escolar.' : 'Continúe esforzándose en el siguiente período académico.')}"
                    </p>
                  </div>

                  {/* QR & Security Seals */}
                  <div className="pt-2 border-t border-slate-850 flex items-center justify-between gap-2.5">
                    <div className="text-left space-y-0.5">
                      <span className="text-[7.5px] text-slate-500 font-bold uppercase tracking-wider block">Firma y Certificación Electrónica</span>
                      <p className="text-[8.5px] text-slate-350 font-bold">MSc. Andrés Carvajal (Tutor)</p>
                      <p className="text-[7.5px] text-slate-500">Hash: SHA-256 #ATA-{currentPhoneStudent.id}</p>
                    </div>
                    <div className="p-1 px-2 bg-emerald-950/30 border border-emerald-900/40 rounded text-emerald-400 text-[7px] font-black uppercase tracking-wider font-mono text-center">
                      ✔ VALIDADO MINEDUC
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'periodico' && (
                <div className="space-y-3.5 animate-fade-in text-[11px]">
                  {/* Periodic Header */}
                  <div className="bg-gradient-to-r from-slate-900 to-indigo-950 p-3 rounded-xl border border-slate-800 text-center space-y-0.5">
                    <div className="text-[7.5px] text-amber-400 font-extrabold uppercase tracking-widest font-mono">Bitácora Diaria de Aula</div>
                    <h4 className="font-extrabold text-[10.5px] text-white">REPORTE DE PROGRESO PERIÓDICO</h4>
                    <p className="text-[8.5px] text-slate-400 font-medium leading-tight">Seguimiento formativo y actividades formativas registradas por los docentes.</p>
                  </div>

                  {/* List of Progress Logs */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1 text-[8.5px] text-slate-400 font-semibold uppercase tracking-wider">
                      <span>Historial de Evaluaciones Periódicas</span>
                      <span className="text-indigo-400 font-mono">Total: {studentLogs.length}</span>
                    </div>

                    {studentLogs.length === 0 ? (
                      <div className="text-[9.5px] text-slate-500 text-center py-10 bg-slate-850/30 rounded-xl border border-slate-850 border-dashed">
                        No se registran bitácoras periódicas recientes para este estudiante.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {studentLogs.map((log) => {
                          const isExcellent = log.score >= 9;
                          const isPass = log.score >= 7 && log.score < 9;
                          return (
                            <div 
                              key={log.id} 
                              className="bg-slate-850/50 p-3 rounded-xl border border-slate-800 space-y-1.5 hover:border-slate-750 transition"
                            >
                              <div className="flex justify-between items-center">
                                <div className="flex items-center gap-1.5">
                                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                  <span className="font-extrabold text-slate-200 text-[10px]">{log.subject}</span>
                                </div>
                                <span className={`text-[8.5px] font-mono px-2 py-0.5 rounded font-black border ${
                                  isExcellent ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50' :
                                  isPass ? 'bg-indigo-950/40 text-indigo-400 border-indigo-900/50' :
                                  'bg-rose-950/40 text-rose-400 border-rose-900/50'
                                }`}>
                                  Nota: {log.score.toFixed(1)}/10
                                </span>
                              </div>

                              <p className="text-[9.5px] text-slate-300 leading-normal italic font-medium font-sans">
                                "{log.comment}"
                              </p>

                              <div className="flex justify-between items-center text-[7.5px] text-slate-500 font-semibold border-t border-slate-800/40 pt-1.5 mt-1">
                                <span className="uppercase">Registrado por: Docente de Área</span>
                                <span className="font-mono">Fecha: {log.date || 'Reciente'}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Phone Navigation Bar - Restringido para Tutores/Representantes */}
            <div className="border-t border-slate-800 pt-2 flex justify-between items-center px-2 text-[10px] text-slate-400 shrink-0">
              <button 
                id="mob-nav-grades"
                onClick={() => setActiveTab('grades')} 
                className={`flex flex-col items-center flex-1 py-1 cursor-pointer rounded-lg transition ${
                  activeTab === 'grades' 
                    ? 'text-amber-400 font-black bg-slate-800/40 border border-slate-800' 
                    : 'hover:text-slate-200'
                }`}
              >
                <FileSpreadsheet size={15} className="mb-0.5" />
                <span>Reporte Trimestral</span>
              </button>
              <div className="w-px h-6 bg-slate-800 shrink-0"></div>
              <button 
                id="mob-nav-periodico"
                onClick={() => setActiveTab('periodico')} 
                className={`flex flex-col items-center flex-1 py-1 cursor-pointer rounded-lg transition ${
                  activeTab === 'periodico' 
                    ? 'text-amber-400 font-black bg-slate-800/40 border border-slate-800' 
                    : 'hover:text-slate-200'
                }`}
              >
                <Clipboard size={15} className="mb-0.5" />
                <span>Reporte Periódico</span>
              </button>
            </div>
          </div>
        )}

        {/* Home Button Bar indicator */}
        <div className="h-1 w-24 bg-slate-700/80 rounded-full mx-auto mt-2 shrink-0"></div>
      </div>
    </div>
  );
}
