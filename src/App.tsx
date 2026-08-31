/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldAlert, Settings, LayoutDashboard, FileSpreadsheet, 
  HelpCircle, WifiOff, Wifi, Bell, ArrowRight, Laptop, Smartphone, AlertCircle, Info,
  GraduationCap, Printer, LogOut, Key, Table as TableIcon, Lock, ShieldCheck, Building2,
  ChevronDown, UserCheck, RefreshCw, CheckCircle2, Search, ArrowUpRight, Sparkles, BookOpen, Users
} from 'lucide-react';

import { 
  Student, TrimestralGrades, AttendanceRecord, ProgressLog, 
  RealtimeNotification, AppPreferences, TeacherCredential, Docente,
  PlatformAccessConfig 
} from './types';

import { 
  INITIAL_STUDENTS, INITIAL_ATTENDANCE, INITIAL_GRADES, 
  INITIAL_PROGRESS_LOGS, INITIAL_NOTIFICATIONS,
  SUBJECTS_BY_LEVEL, DEFAULT_GRADE_SUBJECT_TEACHERS, getLevelFromGrade, EducationalLevel,
  DEFAULT_PLATFORM_ACCESS_CONFIG, getPlatformAccessStatus
} from './data';
import { 
  DEFAULT_TEACHER_CREDENTIALS, 
  autoAssignAllCredentials 
} from './utils/credentials';

import AdminDashboard from './components/AdminDashboard';
import SubjectMatrix from './components/SubjectMatrix';
import NeeModule from './components/NeeModule';
import ReportIA from './components/ReportIA';
import PreferenceCenter from './components/PreferenceCenter';
import MobileSimulator from './components/MobileSimulator';
import CoursesManagement from './components/CoursesManagement';
import AtahualpaHome from './components/AtahualpaHome';
import QuarterlyReports from './components/QuarterlyReports';
import MyCourseTutor from './components/MyCourseTutor';
import TutorCredentialsManagement from './components/TutorCredentialsManagement';
import ExcelRunner from './components/ExcelRunner';
import GestionInstitucional, { CourseItem, DEFAULT_INSTITUTIONAL_COURSES, DEFAULT_INSTITUTIONAL_TEACHERS } from './components/GestionInstitucional';

export default function App() {
  // Load States from LocalStorage or seed defaults
  const [students, setStudents] = useState<Student[]>(() => {
    const raw = localStorage.getItem('school_students');
    return raw ? JSON.parse(raw) : INITIAL_STUDENTS;
  });

  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(() => {
    const raw = localStorage.getItem('school_attendance');
    return raw ? JSON.parse(raw) : INITIAL_ATTENDANCE;
  });

  const [grades, setGrades] = useState<TrimestralGrades[]>(() => {
    const isVaciasV1 = localStorage.getItem('school_grades_vacias_v1');
    if (!isVaciasV1) {
      localStorage.setItem('school_grades_vacias_v1', 'true');
      localStorage.setItem('school_grades', JSON.stringify(INITIAL_GRADES));
      return INITIAL_GRADES;
    }
    const raw = localStorage.getItem('school_grades');
    return raw ? JSON.parse(raw) : INITIAL_GRADES;
  });

  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>(() => {
    const raw = localStorage.getItem('school_progress_logs');
    return raw ? JSON.parse(raw) : INITIAL_PROGRESS_LOGS;
  });

  const [allNotifications, setAllNotifications] = useState<RealtimeNotification[]>(() => {
    const raw = localStorage.getItem('school_notifications');
    return raw ? JSON.parse(raw) : INITIAL_NOTIFICATIONS;
  });

  const [preferences, setPreferences] = useState<AppPreferences>(() => {
    const raw = localStorage.getItem('school_prefs');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed.visualBasicMode === undefined || parsed.visualBasicMode === true) {
          parsed.visualBasicMode = false;
        }
        return parsed;
      } catch (e) {
        // Fall through to default
      }
    }
    return {
      role: 'docente',
      selectedStudentId: 'est-2', // Camila Ortiz selected by default
      e2eeEnabled: false,
      cloudSyncEnabled: true,
      offlineMode: false,
      securityKey: 'INACTIVO',
      visualBasicMode: false
    };
  });

  const [loggedCourse, setLoggedCourse] = useState<string | null>(() => {
    const saved = localStorage.getItem('school_logged_teacher_course');
    return saved !== null ? saved : '9no Año de Básica-Paralelo A';
  });

  const [loggedTeacherName, setLoggedTeacherName] = useState<string | null>(() => {
    const saved = localStorage.getItem('school_logged_teacher_name');
    return saved !== null ? saved : 'MSc. Andrés R. Carvajal P.';
  });

  const handleTeacherLogin = (course: string, name: string) => {
    setLoggedCourse(course);
    setLoggedTeacherName(name);
    localStorage.setItem('school_logged_teacher_course', course);
    localStorage.setItem('school_logged_teacher_name', name);
    
    // Automatically select the first student of this logged course as active
    const firstCourseStudent = students.find(s => s.grade === course);
    if (firstCourseStudent) {
      setActiveStudentId(firstCourseStudent.id);
    }
  };

  const handleTeacherLogout = () => {
    setLoggedCourse(null);
    setLoggedTeacherName(null);
    localStorage.removeItem('school_logged_teacher_course');
    localStorage.removeItem('school_logged_teacher_name');
    setAdminTab('dashboard');
  };

  const [credentials, setCredentials] = useState<TeacherCredential[]>(() => {
    const raw = localStorage.getItem('school_teacher_credentials');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const migrated = parsed.map((c: TeacherCredential) => ({
          ...c,
          tutorName: c.tutorName === 'MSc. Andrés Carvajal' ? 'MSc. Andrés R. Carvajal P.' : c.tutorName
        }));
        return autoAssignAllCredentials(migrated);
      } catch (e) {
        console.error('Failed to parse saved credentials:', e);
      }
    }
    return autoAssignAllCredentials(DEFAULT_TEACHER_CREDENTIALS);
  });

  useEffect(() => {
    localStorage.setItem('school_teacher_credentials', JSON.stringify(credentials));
  }, [credentials]);

  // Institutional Courses and Teachers states
  const [courses, setCourses] = useState<CourseItem[]>(() => {
    const raw = localStorage.getItem('school_courses_list');
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as CourseItem[];
        let loadedCourses = parsed.map(c => ({
          ...c,
          tutorDocente: c.tutorDocente === 'MSc. Andrés Carvajal' ? 'MSc. Andrés R. Carvajal P.' : c.tutorDocente
        }));
        
        // Ensure 3ero BGU is present
        if (!loadedCourses.find(c => c.name === '3ero de Bachillerato - Paralelo A')) {
          loadedCourses.push({ id: 'c-12', name: '3ero de Bachillerato - Paralelo A', tutorDocente: 'Dra. Gabriela Jaramillo', room: 'Aula B3', session: 'Matutina' });
        }
        
        return loadedCourses;
      } catch (e) {
        return DEFAULT_INSTITUTIONAL_COURSES;
      }
    }
    return DEFAULT_INSTITUTIONAL_COURSES;
  });

  const [teachers, setTeachers] = useState<Docente[]>(() => {
    const raw = localStorage.getItem('school_teachers_list');
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as Docente[];
        return parsed.map(t => ({
          ...t,
          name: t.name === 'MSc. Andrés Carvajal' ? 'MSc. Andrés R. Carvajal P.' : t.name
        }));
      } catch (e) {
        return DEFAULT_INSTITUTIONAL_TEACHERS;
      }
    }
    return DEFAULT_INSTITUTIONAL_TEACHERS;
  });

  const [gradeSubjectTeachers, setGradeSubjectTeachers] = useState<Record<string, string>>(() => {
    const raw = localStorage.getItem('school_grade_subject_teachers');
    return raw ? JSON.parse(raw) : DEFAULT_GRADE_SUBJECT_TEACHERS;
  });

  const [levelSubjects, setLevelSubjects] = useState<Record<EducationalLevel, string[]>>(() => {
    const raw = localStorage.getItem('school_level_subjects');
    return raw ? JSON.parse(raw) : SUBJECTS_BY_LEVEL;
  });

  useEffect(() => {
    localStorage.setItem('school_courses_list', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('school_teachers_list', JSON.stringify(teachers));
  }, [teachers]);

  useEffect(() => {
    localStorage.setItem('school_grade_subject_teachers', JSON.stringify(gradeSubjectTeachers));
  }, [gradeSubjectTeachers]);

  useEffect(() => {
    localStorage.setItem('school_level_subjects', JSON.stringify(levelSubjects));
  }, [levelSubjects]);

  const handleResetCredentialsToDefaults = () => {
    setCredentials(autoAssignAllCredentials(DEFAULT_TEACHER_CREDENTIALS));
  };

  const [adminTab, setAdminTab] = useState<'gestion-institucional' | 'dashboard' | 'courses' | 'matrix' | 'excel-runner' | 'embedded-excel' | 'nee' | 'report-ia' | 'prefs' | 'reports' | 'micurso' | 'credentials'>('gestion-institucional');
  const [viewMode, setViewMode] = useState<'landing' | 'portal'>('landing');
  
  const [customLogo, setCustomLogo] = useState<string>(() => {
    return localStorage.getItem('atahualpa_custom_logo') || '';
  });

  const [platformAccessConfig, setPlatformAccessConfig] = useState<PlatformAccessConfig>(() => {
    const raw = localStorage.getItem('school_platform_access_config');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed.closedReason && parsed.closedReason.includes('MSc. Andrés Carvajal')) {
          parsed.closedReason = 'La plataforma se encuentra temporalmente CERRADA para el ingreso general. El acceso estará habilitado exclusivamente dentro de las fechas programadas o cuando el Administrador otorgue la debida apertura oficial';
        }
        if (!parsed.announcementBody || parsed.announcementBody.includes('Administrador Institucional') || parsed.announcementBody.includes('Creador institucional') || !parsed.announcementBody.includes('ésta Plataforma')) {
          parsed.announcementBody = '«Estimada Comunidad Educativa de la Unidad Educativa "Atahualpa": Se informa que el acceso para el registro, edición de calificaciones trimestrales, gestión docente y seguimiento estudiantil, se encuentra regulado bajo el cronograma establecido por el Creador de ésta Plataforma Institucional.»';
        }
        if (!parsed.creatorName || parsed.creatorName === 'MSc. Andrés Carvajal') {
          parsed.creatorName = 'MSc. Andrés R. Carvajal P.';
        }
        return { ...DEFAULT_PLATFORM_ACCESS_CONFIG, ...parsed };
      } catch (e) {
        console.error('Failed to parse access config:', e);
      }
    }
    return DEFAULT_PLATFORM_ACCESS_CONFIG;
  });

  useEffect(() => {
    localStorage.setItem('school_platform_access_config', JSON.stringify(platformAccessConfig));
  }, [platformAccessConfig]);

  const handleUpdateLogo = (newLogo: string) => {
    setCustomLogo(newLogo);
    localStorage.setItem('atahualpa_custom_logo', newLogo);
  };

  const [activeStudentId, setActiveStudentId] = useState<string>('est-2'); // Camila selected for Admin workspace
  const [showSyncBanner, setShowSyncBanner] = useState(false);
  const [showTeacherQuickSwitcher, setShowTeacherQuickSwitcher] = useState(false);
  const [teacherSearchQuery, setTeacherSearchQuery] = useState('');
  const [isSyncingDb, setIsSyncingDb] = useState(false);
  const teacherDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (teacherDropdownRef.current && !teacherDropdownRef.current.contains(event.target as Node)) {
        setShowTeacherQuickSwitcher(false);
      }
    };
    if (showTeacherQuickSwitcher) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showTeacherQuickSwitcher]);

  // Sincronización integral con la Base de Datos de Docentes, Cursos y Tutores
  const handleSyncAllDatabases = async () => {
    setIsSyncingDb(true);
    try {
      // 1. Asegurar sincronización local entre cursos, tutores y credenciales
      const updatedCreds = [...credentials];
      courses.forEach(course => {
        if (course.tutorDocente && course.tutorDocente !== 'Por Asignar') {
          const idx = updatedCreds.findIndex(
            c => c.courseName.toLowerCase().replace(/\s+/g, '') === course.name.toLowerCase().replace(/\s+/g, '')
          );
          if (idx >= 0) {
            updatedCreds[idx] = {
              ...updatedCreds[idx],
              tutorName: course.tutorDocente,
              updatedAt: new Date().toISOString()
            };
          }
        }
      });
      setCredentials(updatedCreds);
      localStorage.setItem('school_teacher_credentials', JSON.stringify(updatedCreds));
      localStorage.setItem('school_courses_list', JSON.stringify(courses));
      localStorage.setItem('school_teachers_list', JSON.stringify(teachers));

      // 2. Intentar sincronización con el servidor
      const payload = {
        students,
        attendanceRecords,
        grades,
        progressLogs,
        allNotifications,
        credentials: updatedCreds,
        courses,
        teachers,
        gradeSubjectTeachers,
        levelSubjects,
        customLogo,
        platformAccessConfig
      };

      await fetch('/api/db', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      setConnectionToast({
        show: true,
        type: 'online',
        message: '¡Base de datos de Docentes y Docentes Tutores sincronizada y actualizada con éxito!'
      });
    } catch (e) {
      console.warn('Sincronización local completada (servidor no disponible):', e);
      setConnectionToast({
        show: true,
        type: 'online',
        message: 'Base de datos de Docentes y Tutores actualizada en almacenamiento local.'
      });
    } finally {
      setIsSyncingDb(false);
      setTimeout(() => setConnectionToast(null), 4000);
    }
  };

  const [isBrowserOnline, setIsBrowserOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [connectionToast, setConnectionToast] = useState<{
    show: boolean;
    type: 'online' | 'offline';
    message: string;
  } | null>(null);

  const isLoadedFromServer = useRef(false);

  // Load database from server on startup
  useEffect(() => {
    const fetchDatabase = async () => {
      try {
        const res = await fetch('/api/db');
        const data = await res.json();
        if (data && data.initialized !== false) {
          if (data.students) setStudents(data.students);
          if (data.attendanceRecords) setAttendanceRecords(data.attendanceRecords);
          if (data.grades) setGrades(data.grades);
          if (data.progressLogs) setProgressLogs(data.progressLogs);
          if (data.allNotifications) setAllNotifications(data.allNotifications);
          if (data.credentials) setCredentials(data.credentials);
          if (data.courses) setCourses(data.courses);
          if (data.teachers) setTeachers(data.teachers);
          if (data.gradeSubjectTeachers) setGradeSubjectTeachers(data.gradeSubjectTeachers);
          if (data.levelSubjects) setLevelSubjects(data.levelSubjects);
          if (data.customLogo) setCustomLogo(data.customLogo);
          if (data.platformAccessConfig) setPlatformAccessConfig(data.platformAccessConfig);
          isLoadedFromServer.current = true;
          console.log('Base de datos escolar sincronizada con éxito desde el servidor.');
        } else {
          // If server database is empty, seed it with our current local storage/initial state
          const payload = {
            students,
            attendanceRecords,
            grades,
            progressLogs,
            allNotifications,
            credentials,
            courses,
            teachers,
            gradeSubjectTeachers,
            levelSubjects,
            customLogo,
            platformAccessConfig
          };
          await fetch('/api/db', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          isLoadedFromServer.current = true;
          console.log('Base de datos inicial establecida en el servidor.');
        }
      } catch (err) {
        console.error('Error cargando la base de datos desde el servidor:', err);
        // Fallback to local storage is already active
        isLoadedFromServer.current = true; 
      }
    };
    fetchDatabase();
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      setIsBrowserOnline(true);
      setPreferences(prev => ({ ...prev, offlineMode: false }));
      setConnectionToast({
        show: true,
        type: 'online',
        message: '¡Conexión de Internet detectada! Sincronizando datos locales con el servidor central de forma transparente...'
      });
      setTimeout(() => {
        setConnectionToast(null);
      }, 4000);
    };

    const handleOffline = () => {
      setIsBrowserOnline(false);
      setPreferences(prev => ({ ...prev, offlineMode: true }));
      setConnectionToast({
        show: true,
        type: 'offline',
        message: 'Se ha perdido la conexión a Internet. EduGestión Pro está operando en Modo Sin Conexión. Todos los datos se guardarán localmente.'
      });
      setTimeout(() => {
        setConnectionToast(null);
      }, 5000);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Permissions & Creator Guard State
  const [showPermissionDeniedModal, setShowPermissionDeniedModal] = useState(false);
  const [deniedActionMessage, setDeniedActionMessage] = useState('');
  const [permissionPasswordInput, setPermissionPasswordInput] = useState('');
  const [permissionError, setPermissionError] = useState('');

  const verifyPermission = (actionName: string): boolean => {
    const isCreator = loggedTeacherName && (
      loggedTeacherName.toLowerCase().includes('andrés carvajal') || 
      loggedTeacherName.toLowerCase().includes('andres carvajal')
    );
    const isTutor = !!loggedTeacherName && !!loggedCourse;

    if (!isCreator && !isTutor) {
      setDeniedActionMessage(actionName);
      setPermissionPasswordInput('');
      setPermissionError('');
      setShowPermissionDeniedModal(true);
      return false;
    }
    return true;
  };

  const handleUnlockPermissionWithKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPass = permissionPasswordInput.trim();
    if (cleanPass === 'Andy220667#12') {
      // Success! Log in as MSc. Andrés Carvajal
      handleTeacherLogin("10mo Año de Básica - Paralelo A", "MSc. Andrés Carvajal");
      setShowPermissionDeniedModal(false);
      setPermissionPasswordInput('');
      setPermissionError('');
    } else {
      setPermissionError('Clave de seguridad máster incorrecta. Por favor verifique.');
    }
  };

  // Direct CRUD handlers for Students and Courses (Fully Activated)
  const handleAddStudent = (newSt: Student) => {
    setStudents(prev => [...prev, newSt]);

    // Al matricular al estudiante, la matriz de notas se inicializa con ceros (0) para todas sus asignaturas
    const targetGrade = newSt.grade || '10mo Año de Básica - Paralelo A';
    const level = getLevelFromGrade(targetGrade);
    const subjects = (levelSubjects && levelSubjects[level] && levelSubjects[level].length > 0)
      ? levelSubjects[level]
      : (SUBJECTS_BY_LEVEL[level] || SUBJECTS_BY_LEVEL['Superior'] || []);

    const initialZeroGrades: TrimestralGrades[] = subjects.map((subj, idx) => {
      const key = `${targetGrade} - ${subj}`;
      const teacher = gradeSubjectTeachers[key] || DEFAULT_GRADE_SUBJECT_TEACHERS[key] || 'Docente de Asignatura';
      return {
        id: `gr-${Date.now()}-${newSt.id}-${idx}`,
        studentId: newSt.id,
        subject: subj,
        t1: 0,
        t2: 0,
        t3: 0,
        supletorio: undefined,
        teacherName: teacher,
        updatedAt: new Date().toISOString()
      };
    });

    setGrades(prev => {
      const withoutStudent = prev.filter(g => g.studentId !== newSt.id);
      return [...withoutStudent, ...initialZeroGrades];
    });

    // Set as active student so they can immediately see them selected
    setActiveStudentId(newSt.id);
  };

  const handleAddStudentsBatch = (newStudents: Student[], newGrades: TrimestralGrades[]) => {
    setStudents(prev => [...prev, ...newStudents]);
    setGrades(prev => [...prev, ...newGrades]);
    if (newStudents.length > 0) {
      setActiveStudentId(newStudents[0].id);
    }
  };

  const handleUpdateStudent = (updatedSt: Student) => {
    setStudents(prev => prev.map(s => s.id === updatedSt.id ? updatedSt : s));
  };

  const handleDeleteStudent = (studentId: string) => {
    setStudents(prev => prev.filter(s => s.id !== studentId));
    setGrades(prev => prev.filter(g => g.studentId !== studentId));
    setAttendanceRecords(prev => prev.filter(a => a.studentId !== studentId));
    setProgressLogs(prev => prev.filter(p => p.studentId !== studentId));
    setAllNotifications(prev => prev.filter(n => n.studentId !== studentId));
    
    // Fallback active student if the deleted key was active
    if (activeStudentId === studentId) {
      setStudents(current => {
        const remaining = current.filter(s => s.id !== studentId);
        if (remaining.length > 0) {
          setActiveStudentId(remaining[0].id);
        }
        return remaining;
      });
    }
  };

  const handleSeedStudentGrades = (studentId: string) => {
    const studentObj = students.find(s => s.id === studentId);
    const targetGrade = studentObj?.grade || '10mo Año de Básica - Paralelo A';
    const level = getLevelFromGrade(targetGrade);
    const subjects = (levelSubjects && levelSubjects[level] && levelSubjects[level].length > 0)
      ? levelSubjects[level]
      : (SUBJECTS_BY_LEVEL[level] || SUBJECTS_BY_LEVEL['Superior'] || []);

    setGrades(prev => {
      const seeded: TrimestralGrades[] = subjects.map((subj, idx) => {
        const key = `${targetGrade} - ${subj}`;
        const teacher = gradeSubjectTeachers[key] || DEFAULT_GRADE_SUBJECT_TEACHERS[key] || 'Docente de Asignatura';
        return {
          id: `gr-seed-${Date.now()}-${idx}-${studentId}`,
          studentId,
          subject: subj,
          t1: 0,
          t2: 0,
          t3: 0,
          supletorio: undefined,
          teacherName: teacher,
          updatedAt: new Date().toISOString()
        };
      });
      const withoutStudent = prev.filter(g => g.studentId !== studentId);
      return [...withoutStudent, ...seeded];
    });
  };

  // Sync state modifications backing to LocalStorage
  useEffect(() => {
    localStorage.setItem('school_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('school_attendance', JSON.stringify(attendanceRecords));
  }, [attendanceRecords]);

  useEffect(() => {
    localStorage.setItem('school_grades', JSON.stringify(grades));
    // Index database per course for fast course-level retrieval and persistence
    const gradesByCourse: Record<string, TrimestralGrades[]> = {};
    students.forEach(st => {
      const courseKey = (st.grade || 'General').trim().replace(/\s+/g, '_');
      if (!gradesByCourse[courseKey]) gradesByCourse[courseKey] = [];
      const stGrades = grades.filter(g => g.studentId === st.id);
      gradesByCourse[courseKey].push(...stGrades);
    });
    Object.entries(gradesByCourse).forEach(([courseKey, cGrades]) => {
      localStorage.setItem(`school_grades_db_${courseKey}`, JSON.stringify(cGrades));
    });
  }, [grades, students]);

  useEffect(() => {
    localStorage.setItem('school_progress_logs', JSON.stringify(progressLogs));
  }, [progressLogs]);

  useEffect(() => {
    localStorage.setItem('school_notifications', JSON.stringify(allNotifications));
  }, [allNotifications]);

  useEffect(() => {
    localStorage.setItem('school_prefs', JSON.stringify(preferences));
  }, [preferences]);

  // Synchronize to server whenever any state changes (only after loading is complete)
  useEffect(() => {
    if (!isLoadedFromServer.current) return;

    const syncWithServer = async () => {
      try {
        const payload = {
          students,
          attendanceRecords,
          grades,
          progressLogs,
          allNotifications,
          credentials,
          courses,
          teachers,
          gradeSubjectTeachers,
          levelSubjects,
          customLogo,
          platformAccessConfig
        };
        await fetch('/api/db', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.error('Error al sincronizar con la base de datos:', err);
      }
    };

    // Debounce syncing slightly to avoid spamming the server during rapid bulk operations
    const timer = setTimeout(() => {
      syncWithServer();
    }, 1000);

    return () => clearTimeout(timer);
  }, [students, attendanceRecords, grades, progressLogs, allNotifications, credentials, courses, teachers, gradeSubjectTeachers, levelSubjects, customLogo, platformAccessConfig]);

  // Handler callbacks
  const handleAddDailyLog = (newLog: Omit<ProgressLog, 'id' | 'timestamp'>) => {
    const log: ProgressLog = {
      ...newLog,
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    setProgressLogs(prev => [log, ...prev]);

    // If flagged for immediate notification, automatically push to parent mobile device
    if (newLog.flaggedForParent) {
      const activeStudent = students.find(s => s.id === newLog.studentId)!;
      const notif: RealtimeNotification = {
        id: `not-${Date.now()}`,
        studentId: newLog.studentId,
        type: 'general',
        title: '📊 Avance del Diario Pedagógico',
        body: `Se ha registrado una nueva observación diaria de rendimiento académico para ${activeStudent.name} en ${newLog.subject} (Nota: ${newLog.score}/10).`,
        sentAt: new Date().toISOString(),
        read: false,
        emailSent: true,
        parentEmail: activeStudent.parentEmail
      };
      setAllNotifications(prev => [notif, ...prev]);
    }
  };

  const handleAddAttendanceRecord = (newRec: Omit<AttendanceRecord, 'id' | 'timestamp'>) => {
    const record: AttendanceRecord = {
      ...newRec,
      id: `att-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    setAttendanceRecords(prev => [record, ...prev]);

    // Push standard alert trigger to parental mobile notifications
    const targetStudent = students.find(s => s.id === newRec.studentId)!;
    const isLate = newRec.status === 'atraso';
    const hasFalta = newRec.status === 'falta';

    if (isLate || hasFalta) {
      const title = isLate ? '⚠️ Alerta de Atraso Registrado' : '🚫 Registro de Falta Escolar';
      const body = isLate 
        ? `Su representado, ${targetStudent.name}, ingresó a la institución con un atraso de ${newRec.minutesLate} minutos el día de hoy.` 
        : `Se ha reportado una inasistencia para ${targetStudent.name} correspondiente a la jornada académica de hoy.`;

      const notif: RealtimeNotification = {
        id: `not-${Date.now()}`,
        studentId: newRec.studentId,
        type: isLate ? 'atraso' : 'falta',
        title,
        body,
        sentAt: new Date().toISOString(),
        read: false,
        emailSent: true,
        parentEmail: targetStudent.parentEmail
      };

      setAllNotifications(prev => [notif, ...prev]);
    }
  };

  const handleUpdateGrade = (
    studentId: string, 
    subject: string, 
    term: 't1' | 't2' | 't3' | 'supletorio', 
    val: number | undefined, 
    teacherName?: string
  ) => {
    setGrades(prev => {
      const index = prev.findIndex(g => g.studentId === studentId && g.subject === subject);
      const activeTeacher = teacherName || loggedTeacherName || 'Docente de Asignatura';
      if (index > -1) {
        const copy = [...prev];
        const updated = { ...copy[index] };
        if (val === undefined) {
          delete updated[term];
        } else {
          updated[term] = val;
        }
        updated.updatedAt = new Date().toISOString();
        updated.teacherName = activeTeacher;
        copy[index] = updated;
        return copy;
      } else {
        // Create new record
        const newRecord: TrimestralGrades = {
          id: `gr-${Date.now()}`,
          studentId,
          subject,
          t1: term === 't1' ? val : undefined,
          t2: term === 't2' ? val : undefined,
          t3: term === 't3' ? val : undefined,
          supletorio: term === 'supletorio' ? val : undefined,
          updatedAt: new Date().toISOString(),
          teacherName: activeTeacher
        };
        return [...prev, newRecord];
      }
    });

    // If update falls below passing score (and is greater than 0), push warning notice
    if (val !== undefined && val < 7.0 && val > 0) {
      const targetStudent = students.find(s => s.id === studentId);
      if (targetStudent) {
        const termLabel = 
          term === 't1' ? 'PRIMER TRIMESTRE' :
          term === 't2' ? 'SEGUNDO TRIMESTRE' :
          term === 't3' ? 'TERCER TRIMESTRE' : 'SUPLETORIO';
        const notif: RealtimeNotification = {
          id: `not-${Date.now()}`,
          studentId,
          type: 'calificacion',
          title: `📊 Calificación (${termLabel}) Alerta`,
          body: `Se ha asentado un puntaje de ${val.toFixed(2)}/10.00 en ${termLabel} para ${targetStudent.name} en ${subject}. Requiere acompañamiento pedagógico.`,
          sentAt: new Date().toISOString(),
          read: false,
          emailSent: !!targetStudent.parentEmail,
          parentEmail: targetStudent.parentEmail || ''
        };
        setAllNotifications(prev => [notif, ...prev]);
      }
    }
  };

  const handleUpdateMilestone = (studentId: string, milestoneId: string, completed: boolean) => {
    setStudents(prev => {
      return prev.map(st => {
        if (st.id === studentId) {
          const updatedMilestones = st.milestones?.map(m => {
            if (m.id === milestoneId) {
              return { 
                ...m, 
                completed, 
                dateCompleted: completed ? new Date().toISOString().split('T')[0] : undefined 
              };
            }
            return m;
          });
          return { ...st, milestones: updatedMilestones };
        }
        return st;
      });
    });

    // Notify parents on task completion success
    if (completed) {
      const activeSt = students.find(s => s.id === studentId)!;
      const activeMile = activeSt.milestones?.find(m => m.id === milestoneId)!;
      const notif: RealtimeNotification = {
        id: `not-${Date.now()}`,
        studentId,
        type: 'nee',
        title: '🌟 Logro e Hito NEE Alcanzado',
        body: `${activeSt.name} ha completado con un excelente desempeño el hito pedagógico: "${activeMile?.title || 'Fase formativa'}". Coordinado con Consejería DECE.`,
        sentAt: new Date().toISOString(),
        read: false,
        emailSent: true,
        parentEmail: activeSt.parentEmail
      };
      setAllNotifications(prev => [notif, ...prev]);
    }
  };

  const handleAddAccommodation = (studentId: string, text: string) => {
    setStudents(prev => {
      return prev.map(st => {
        if (st.id === studentId) {
          const list = st.accommodations || [];
          return { ...st, accommodations: [...list, text] };
        }
        return st;
      });
    });
  };

  const handleAddMilestone = (studentId: string, text: string) => {
    setStudents(prev => {
      return prev.map(st => {
        if (st.id === studentId) {
          const list = st.milestones || [];
          const newMile = {
            id: `m-${Date.now()}`,
            title: text,
            completed: false
          };
          return { ...st, milestones: [...list, newMile] };
        }
        return st;
      });
    });
  };

  const handleJustifyAbsence = (recordId: string, justification: string) => {
    setAttendanceRecords(prev => {
      return prev.map(rec => {
        if (rec.id === recordId) {
          return { ...rec, justification };
        }
        return rec;
      });
    });
  };

  const handleMarkNotificationRead = (notifId: string) => {
    setAllNotifications(prev => {
      return prev.map(n => {
        if (n.id === notifId) {
          return { ...n, read: true };
        }
        return n;
      });
    });
  };

  const handleAcknowledgeNotification = (notifId: string) => {
    setAllNotifications(prev => {
      return prev.map(n => {
        if (n.id === notifId) {
          return { ...n, read: true };
        }
        return n;
      });
    });
  };

  // AI communication pipeline bridge
  const handleTriggerEmailPush = (type: 'atraso' | 'falta' | 'calificacion' | 'nee', title: string, body: string, email: string) => {
    const targetStudent = students.find(s => s.id === activeStudentId)!;
    const notif: RealtimeNotification = {
      id: `not-${Date.now()}`,
      studentId: activeStudentId,
      type,
      title,
      body,
      sentAt: new Date().toISOString(),
      read: false,
      emailSent: true,
      parentEmail: email
    };
    setAllNotifications(prev => [notif, ...prev]);
  };

  const isCourseMatch = (grade: string | undefined, targetCourse: string | null) => {
    if (!grade || !targetCourse) return false;
    const normGrade = grade.toLowerCase().replace(/\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    const normTarget = targetCourse.toLowerCase().replace(/\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    return normGrade === normTarget || grade === targetCourse;
  };

  const filteredStudents = loggedCourse 
    ? students.filter(s => isCourseMatch(s.grade, loggedCourse))
    : students;

  const filteredGrades = loggedCourse
    ? grades.filter(g => filteredStudents.some(s => s.id === g.studentId))
    : grades;

  const filteredAttendance = loggedCourse
    ? attendanceRecords.filter(a => filteredStudents.some(s => s.id === a.studentId))
    : attendanceRecords;

  const filteredProgressLogs = loggedCourse
    ? progressLogs.filter(p => filteredStudents.some(s => s.id === p.studentId))
    : progressLogs;

  const filteredNotifications = loggedCourse
    ? allNotifications.filter(n => filteredStudents.some(s => s.id === n.studentId))
    : allNotifications;

  const activeStudent = filteredStudents.find(s => s.id === activeStudentId) || filteredStudents[0];

  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    const filtered = parts.filter(p => !p.includes('.') && p.toLowerCase() !== 'dr' && p.toLowerCase() !== 'dra');
    if (filtered.length >= 2) {
      return `${filtered[0][0]}${filtered[1][0]}`.toUpperCase();
    }
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const mainPortalContent = (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col justify-between">
      
      {/* Top Main navigation bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 px-4 py-3 shadow-xs">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div 
            id="brand-logo-atahualpa-btn"
            className="flex items-center gap-3 cursor-pointer group select-none hover:opacity-90" 
            title="Volver a la Página de Inicio de la UNIDAD EDUCATIVA ATAHUALPA"
            onClick={() => setViewMode('landing')}
          >
            {customLogo ? (
              <img 
                src={customLogo} 
                alt="Logo Institucional" 
                className="w-8 h-8 object-contain rounded-lg border border-slate-200 bg-slate-55 p-0.5 shadow-2xs shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-8 h-8 bg-indigo-600 group-hover:bg-amber-500 flex items-center justify-center rotate-45 shrink-0 transition-colors">
                <div className="w-4 h-4 bg-white -rotate-44"></div>
              </div>
            )}
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-black tracking-tight text-slate-800">EDUGESTIÓN<span className="text-indigo-600 group-hover:text-amber-500 transition-colors">PRO</span></span>
                <span className="text-[9px] font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded-sm">ATAHUALPA</span>
              </div>
              <p className="text-[9.5px] text-slate-400 font-medium uppercase tracking-wider leading-none mt-0.5 group-hover:text-indigo-600 transition-colors">🏫 Volver a Inicio de la UNIDAD EDUCATIVA ATAHUALPA</p>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3.5 text-xs">
            <button
              id="header-network-toggle"
              onClick={() => {
                const newMode = !preferences.offlineMode;
                setPreferences(prev => ({ ...prev, offlineMode: newMode }));
                setConnectionToast({
                  show: true,
                  type: newMode ? 'offline' : 'online',
                  message: newMode 
                    ? 'Modo Sin Conexión Activado. Todos los cambios se guardarán localmente.' 
                    : 'Modo En Línea Activado. Sincronizando datos locales con el servidor...'
                });
                setTimeout(() => setConnectionToast(null), 4000);
              }}
              className={`p-1.5 px-3 rounded-full font-bold flex items-center gap-1.5 transition-all cursor-pointer text-[10.5px] border ${
                preferences.offlineMode 
                  ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100' 
                  : 'bg-emerald-50 border-emerald-250 text-emerald-600 hover:bg-emerald-100'
              }`}
              title={preferences.offlineMode ? "Servidor Local (Modo Desconectado). Haz clic para conectarte." : "Conectado. Haz clic para simular corte de señal."}
            >
              {preferences.offlineMode ? (
                <>
                  <WifiOff size={11} className="animate-pulse text-rose-500" />
                  <span>Modo Local</span>
                </>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping shrink-0"></span>
                  <span>En Línea • Criptografía E2EE</span>
                </>
              )}
            </button>
            
            {/* Interactive Docente & Docente Tutor Profile Widget synced with DB */}
            <div className="relative" ref={teacherDropdownRef}>
              <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:pl-4">
                {/* Active Teacher Card Trigger */}
                <button
                  id="header-teacher-profile-trigger"
                  type="button"
                  onClick={() => setShowTeacherQuickSwitcher(prev => !prev)}
                  className="flex items-center gap-2.5 bg-slate-50 hover:bg-indigo-50/70 active:bg-indigo-100/60 border border-slate-250 hover:border-indigo-300 rounded-xl p-1.5 pl-3 transition-all cursor-pointer shadow-2xs group text-left"
                  title="Base de Datos de Docentes y Docentes Tutores. Clic para ver perfil, cambiar tutor o sincronizar."
                >
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-black leading-none text-slate-800 group-hover:text-indigo-900 transition-colors flex items-center justify-end gap-1">
                      <span>{loggedTeacherName || 'MSc. Andrés R. Carvajal P.'}</span>
                      <ChevronDown size={12} className={`text-slate-400 group-hover:text-indigo-600 transition-transform ${showTeacherQuickSwitcher ? 'rotate-180 text-indigo-600' : ''}`} />
                    </p>
                    <div className="flex items-center justify-end gap-1 mt-0.5">
                      {teachers.find(t => t.name.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())?.specialty && (
                        <span className="text-[8px] font-bold bg-slate-200/80 text-slate-700 px-1 py-0.2 rounded truncate max-w-[100px]">
                          {teachers.find(t => t.name.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())?.specialty.split('/')[0]}
                        </span>
                      )}
                      <p className="text-[9.5px] text-indigo-700 font-bold tracking-tight">
                        {loggedCourse 
                          ? (loggedCourse.startsWith('Tutor') ? loggedCourse : `Tutor de ${loggedCourse}`)
                          : courses.find(c => c.tutorDocente && c.tutorDocente.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())
                            ? `Tutor de ${courses.find(c => c.tutorDocente && c.tutorDocente.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())?.name}`
                            : 'Docente de Asignatura'}
                      </p>
                    </div>
                  </div>

                  {/* Avatar */}
                  <div className="w-8 h-8 rounded-full bg-indigo-100/80 border-2 border-indigo-200 group-hover:border-indigo-400 flex items-center justify-center text-indigo-800 text-xs font-black italic overflow-hidden shrink-0 shadow-2xs transition-all">
                    {teachers.find(t => t.name.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())?.photoUrl ? (
                      <img 
                        src={teachers.find(t => t.name.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())?.photoUrl} 
                        alt={loggedTeacherName || 'Docente'} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span>{loggedTeacherName ? getInitials(loggedTeacherName) : 'AC'}</span>
                    )}
                  </div>
                </button>

                {/* Finalizar Sesión */}
                {(loggedCourse || loggedTeacherName) && (
                  <button
                    onClick={handleTeacherLogout}
                    className="p-1.5 px-2.5 bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 hover:border-rose-600 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0 shadow-2xs"
                    title="Cerrar la sesión activa del docente"
                  >
                    <LogOut size={12} />
                    <span className="hidden md:inline text-[11px]">Salir</span>
                  </button>
                )}
              </div>

              {/* Quick Switcher & Sync Dropdown Modal */}
              {showTeacherQuickSwitcher && (
                <div 
                  id="header-teacher-db-dropdown"
                  className="absolute right-0 top-full mt-2 w-84 sm:w-[410px] bg-white border border-slate-250 rounded-2xl shadow-2xl z-50 p-4 text-left animate-in fade-in zoom-in-95 duration-150 max-h-[85vh] flex flex-col"
                >
                  {/* Dropdown Header */}
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                        <Users size={16} />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800 leading-tight">Base de Docentes y Tutores</h4>
                        <p className="text-[10px] text-slate-500">Unidad Educativa Atahualpa • Nómina Oficial</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleSyncAllDatabases}
                      disabled={isSyncingDb}
                      className="p-1.5 px-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-250 rounded-lg text-[10.5px] font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                      title="Sincronizar y validar todos los docentes y tutores con la base de datos central"
                    >
                      <RefreshCw size={11} className={isSyncingDb ? 'animate-spin text-emerald-600' : 'text-emerald-600'} />
                      <span>{isSyncingDb ? 'Sincronizando...' : 'Sincronizar DB'}</span>
                    </button>
                  </div>

                  {/* Active Teacher Card */}
                  <div className="my-3 p-3 bg-indigo-50/70 border border-indigo-150 rounded-xl">
                    <div className="text-[9px] uppercase font-black tracking-wider text-indigo-800 flex items-center justify-between mb-1.5">
                      <span>Docente en Sesión Activa</span>
                      <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full font-bold flex items-center gap-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Activo
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
                        {teachers.find(t => t.name.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())?.photoUrl ? (
                          <img 
                            src={teachers.find(t => t.name.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())?.photoUrl} 
                            alt={loggedTeacherName || 'Docente'} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <span>{loggedTeacherName ? getInitials(loggedTeacherName) : 'AC'}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-black text-slate-900 truncate">
                          {loggedTeacherName || 'MSc. Andrés R. Carvajal P.'}
                        </p>
                        <p className="text-[10px] text-indigo-700 font-semibold truncate">
                          {loggedCourse 
                            ? `Tutor Oficial: ${loggedCourse}`
                            : courses.find(c => c.tutorDocente && c.tutorDocente.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())
                              ? `Tutor Oficial: ${courses.find(c => c.tutorDocente && c.tutorDocente.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())?.name}`
                              : 'Docente de Asignatura'}
                        </p>
                        {teachers.find(t => t.name.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())?.email && (
                          <p className="text-[9.5px] text-slate-500 font-mono truncate">
                            {teachers.find(t => t.name.trim().toLowerCase() === (loggedTeacherName || 'MSc. Andrés R. Carvajal P.').trim().toLowerCase())?.email}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Search Bar */}
                  <div className="relative mb-2.5">
                    <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={teacherSearchQuery}
                      onChange={(e) => setTeacherSearchQuery(e.target.value)}
                      placeholder="Buscar docente o curso tutor..."
                      className="w-full pl-7 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-all"
                    />
                  </div>

                  {/* Scrollable List of Docentes Tutores and Teachers */}
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-56 custom-scrollbar text-xs">
                    {/* Section: Docentes Tutores de Curso */}
                    <div>
                      <div className="text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1.5 flex items-center justify-between">
                        <span>🎓 Docentes Tutores ({courses.filter(c => c.tutorDocente && c.tutorDocente !== 'Por Asignar').length})</span>
                      </div>
                      <div className="space-y-1">
                        {courses
                          .filter(c => c.tutorDocente && c.tutorDocente !== 'Por Asignar')
                          .filter(c => 
                            c.name.toLowerCase().includes(teacherSearchQuery.toLowerCase()) || 
                            c.tutorDocente.toLowerCase().includes(teacherSearchQuery.toLowerCase())
                          )
                          .map(c => {
                            const isCurrentTutor = loggedTeacherName === c.tutorDocente && loggedCourse === c.name;
                            return (
                              <div
                                key={c.id}
                                className={`p-2 rounded-lg border transition-all flex items-center justify-between gap-2 ${
                                  isCurrentTutor 
                                    ? 'bg-amber-50/80 border-amber-300 text-amber-950 font-bold' 
                                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                                }`}
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="text-[11px] font-extrabold truncate">{c.tutorDocente}</p>
                                  <p className="text-[9.5px] text-slate-500 truncate">{c.name}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleTeacherLogin(c.name, c.tutorDocente);
                                    setShowTeacherQuickSwitcher(false);
                                  }}
                                  className={`p-1 px-2 text-[10px] rounded font-bold cursor-pointer transition-all shrink-0 ${
                                    isCurrentTutor 
                                      ? 'bg-amber-500 text-slate-950 shadow-2xs' 
                                      : 'bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 hover:border-indigo-600'
                                  }`}
                                >
                                  {isCurrentTutor ? 'En Sesión' : 'Ingresar'}
                                </button>
                              </div>
                            );
                          })}
                      </div>
                    </div>

                    {/* Section: Nómina de Docentes */}
                    <div>
                      <div className="text-[10px] font-black uppercase text-slate-500 tracking-wider mb-1.5 flex items-center justify-between pt-1">
                        <span>👨‍🏫 Nómina General de Profesores ({teachers.length})</span>
                      </div>
                      <div className="space-y-1">
                        {teachers
                          .filter(t => 
                            t.name.toLowerCase().includes(teacherSearchQuery.toLowerCase()) ||
                            t.specialty.toLowerCase().includes(teacherSearchQuery.toLowerCase())
                          )
                          .map(t => {
                            const isCurrent = loggedTeacherName === t.name;
                            const tutorCourse = courses.find(c => c.tutorDocente === t.name)?.name || t.assignedCourses?.[0] || '10mo Año de Básica - Paralelo A';
                            return (
                              <div
                                key={t.id}
                                className={`p-2 rounded-lg border transition-all flex items-center justify-between gap-2 ${
                                  isCurrent 
                                    ? 'bg-indigo-50/80 border-indigo-300 text-indigo-950 font-bold' 
                                    : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800'
                                }`}
                              >
                                <div className="min-w-0 flex-1">
                                  <p className="text-[11px] font-extrabold truncate">{t.name}</p>
                                  <p className="text-[9.5px] text-slate-500 truncate">{t.specialty}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleTeacherLogin(tutorCourse, t.name);
                                    setShowTeacherQuickSwitcher(false);
                                  }}
                                  className={`p-1 px-2 text-[10px] rounded font-bold cursor-pointer transition-all shrink-0 ${
                                    isCurrent 
                                      ? 'bg-indigo-600 text-white shadow-2xs' 
                                      : 'bg-slate-100 hover:bg-indigo-600 text-slate-700 hover:text-white border border-slate-200 hover:border-indigo-600'
                                  }`}
                                >
                                  {isCurrent ? 'Activo' : 'Seleccionar'}
                                </button>
                              </div>
                            );
                          })}
                      </div>
                    </div>
                  </div>

                  {/* Dropdown Footer Actions */}
                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAdminTab('courses');
                        setShowTeacherQuickSwitcher(false);
                      }}
                      className="flex-1 p-1.5 px-2 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 rounded-lg text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer border border-slate-200"
                    >
                      <BookOpen size={12} />
                      <span>Gestionar Docentes</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setAdminTab('credentials');
                        setShowTeacherQuickSwitcher(false);
                      }}
                      className="flex-1 p-1.5 px-2 bg-slate-100 hover:bg-amber-50 hover:text-amber-800 text-slate-700 rounded-lg text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer border border-slate-200"
                    >
                      <Key size={12} />
                      <span>Claves de Tutores</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Container Workspace layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6">
        
        {/* Offline Banner alert indicator */}
        {preferences.offlineMode && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start space-x-2">
            <WifiOff size={16} className="shrink-0 mt-0.5 text-rose-500" />
            <div>
              <strong>Trabajando en Modo Sin Conexión:</strong> Todos los atrasos, justificaciones, hitos pedagógicos NEE y notas del diario escolar se guardarán en el almacenamiento seguro de tu computadora (LocalStorage/IndexedDB). Se sincronizarán en bloque con Google Cloud / Azure una vez recuperes conexión.
            </div>
          </div>
        )}

        {/* Dual Split panel layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT SPLIT (8 Columns): Administrative Workspace Panel */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Tab Workspace Picker header */}
            <div className="bg-white rounded-lg border border-slate-200 p-1.5 flex flex-wrap gap-1 shadow-xs justify-between items-center">
              <div className="flex flex-wrap gap-1">
                {[
                  ...(loggedTeacherName && (loggedTeacherName.toLowerCase().includes('andrés carvajal') || loggedTeacherName.toLowerCase().includes('andres carvajal')) ? [
                    { id: 'gestion-institucional', label: 'Gestión Institucional 🏛️ (Creador)', icon: Building2 },
                    { id: 'dashboard', label: 'Inicio y Analíticas', icon: LayoutDashboard },
                    ...(loggedCourse ? [{ id: 'micurso', label: `Mi Aula (${loggedCourse.split(' ')[0]})`, icon: GraduationCap }] : []),
                    { id: 'courses', label: 'Nómina de Estudiantes', icon: GraduationCap },
                    { id: 'matrix', label: 'Matriz Calificaciones', icon: FileSpreadsheet },
                    { id: 'excel-runner', label: 'Ejecutar Excel 📊', icon: TableIcon },
                    { id: 'embedded-excel', label: 'Libro Excel Atahualpa 📁', icon: FileSpreadsheet },
                    { id: 'reports', label: 'Imprimir Reportes', icon: Printer },
                    { id: 'nee', label: 'Módulo NEE Especial', icon: ShieldAlert },
                    { id: 'report-ia', label: 'Comunicaciones IA', icon: Bell },
                    { id: 'prefs', label: 'Seguridad y Privacidad', icon: Settings }
                  ] : (loggedCourse ? [
                    { id: 'micurso', label: `Mi Aula (${loggedCourse.split(' ')[0]})`, icon: GraduationCap },
                    { id: 'matrix', label: 'Matriz Calificaciones', icon: FileSpreadsheet },
                    { id: 'reports', label: 'Imprimir Reportes', icon: Printer }
                  ] : [
                    { id: 'matrix', label: 'Matriz Calificaciones', icon: FileSpreadsheet }
                  ]))
                ].map(tab => {
                  const Icon = tab.icon;
                  const isActive = adminTab === tab.id;
                  const isGestionInst = tab.id === 'gestion-institucional';
                  return (
                    <button
                      key={tab.id}
                      id={`workspace-tab-${tab.id}`}
                      onClick={() => setAdminTab(tab.id as any)}
                      className={`text-xs p-2 px-3 rounded-md font-bold flex items-center gap-1.5 transition-all outline-none border ${
                        isActive 
                          ? isGestionInst 
                            ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-md font-black'
                            : 'bg-indigo-600 text-white border-indigo-700 shadow-sm' 
                          : isGestionInst
                            ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200 font-extrabold'
                            : 'bg-white hover:bg-slate-50 text-slate-650 border-transparent hover:border-slate-200'
                      }`}
                    >
                      <Icon size={14} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="text-[10px] text-slate-400 font-mono hidden md:block pr-2">
                Panel Administrativo
              </div>
            </div>

            {/* Rendered workspace context view */}
            <div className="min-h-[460px]">
              {adminTab === 'gestion-institucional' && (
                <GestionInstitucional 
                  students={filteredStudents}
                  courses={courses}
                  onUpdateCourses={setCourses}
                  teachers={teachers}
                  onUpdateTeachers={setTeachers}
                  credentials={credentials}
                  onUpdateCredentials={setCredentials}
                  onResetCredentialsToDefaults={handleResetCredentialsToDefaults}
                  loggedTeacherName={loggedTeacherName}
                  onTeacherLogin={handleTeacherLogin}
                  levelSubjects={levelSubjects}
                  onUpdateLevelSubjects={setLevelSubjects}
                  gradeSubjectTeachers={gradeSubjectTeachers}
                  onUpdateGradeSubjectTeachers={setGradeSubjectTeachers}
                  onSaveCentralDatabase={handleSyncAllDatabases}
                />
              )}

              {adminTab === 'credentials' && (
                <TutorCredentialsManagement 
                  credentials={credentials}
                  onUpdateCredentials={setCredentials}
                  onResetToDefaults={handleResetCredentialsToDefaults}
                  loggedTeacherName={loggedTeacherName}
                />
              )}

              {adminTab === 'micurso' && loggedCourse && (
                <MyCourseTutor 
                  loggedCourse={loggedCourse}
                  loggedTeacherName={loggedTeacherName || 'Docente Tutor'}
                  students={filteredStudents}
                  allStudents={students}
                  onAddStudent={handleAddStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onSeedStudentGrades={handleSeedStudentGrades}
                  onUpdateStudent={handleUpdateStudent}
                  grades={filteredGrades}
                  allGrades={grades}
                  onUpdateGrade={handleUpdateGrade}
                  attendanceRecords={filteredAttendance}
                  allAttendanceRecords={attendanceRecords}
                  onAddAttendanceRecord={handleAddAttendanceRecord}
                  onTeacherLogout={handleTeacherLogout}
                  courses={courses}
                  teachers={teachers}
                  gradeSubjectTeachers={gradeSubjectTeachers}
                  onUpdateGradeSubjectTeachers={setGradeSubjectTeachers}
                  levelSubjects={levelSubjects}
                  onNavigateToMatrix={() => setAdminTab('matrix')}
                  onRestoreDatabase={(newStudents, newGrades, newAttendance) => {
                    if (newStudents) setStudents(newStudents);
                    if (newGrades) setGrades(newGrades);
                    if (newAttendance) setAttendanceRecords(newAttendance);
                  }}
                />
              )}

              {adminTab === 'dashboard' && (
                <AdminDashboard 
                  students={filteredStudents}
                  attendanceRecords={filteredAttendance}
                  grades={filteredGrades}
                  progressLogs={filteredProgressLogs}
                  activeStudentId={activeStudentId}
                  onSelectStudent={(id) => {
                    setActiveStudentId(id);
                    setPreferences(prev => ({ ...prev, selectedStudentId: id }));
                  }}
                  onAddDailyLog={handleAddDailyLog}
                  onAddAttendanceRecord={handleAddAttendanceRecord}
                />
              )}

              {adminTab === 'courses' && (
                <CoursesManagement 
                  students={filteredStudents}
                  onAddStudent={handleAddStudent}
                  onDeleteStudent={handleDeleteStudent}
                  onUpdateStudent={handleUpdateStudent}
                  initialGrades={filteredGrades}
                  onSeedStudentGrades={handleSeedStudentGrades}
                  loggedCourse={loggedCourse}
                  loggedTeacherName={loggedTeacherName}
                  courses={courses}
                  onUpdateCourses={setCourses}
                  teachers={teachers}
                  onUpdateTeachers={setTeachers}
                  credentials={credentials}
                  onUpdateCredentials={setCredentials}
                  gradeSubjectTeachers={gradeSubjectTeachers}
                  onUpdateGradeSubjectTeachers={setGradeSubjectTeachers}
                  levelSubjects={levelSubjects}
                  onUpdateLevelSubjects={setLevelSubjects}
                />
              )}

              {adminTab === 'matrix' && (
                <SubjectMatrix 
                  students={students}
                  grades={grades}
                  onUpdateGrade={handleUpdateGrade}
                  courses={courses}
                  teachers={teachers}
                  gradeSubjectTeachers={gradeSubjectTeachers}
                  onUpdateGradeSubjectTeachers={setGradeSubjectTeachers}
                  levelSubjects={levelSubjects}
                  loggedCourse={loggedCourse}
                  loggedTeacherName={loggedTeacherName}
                />
              )}

              {adminTab === 'excel-runner' && (
                <ExcelRunner 
                  students={filteredStudents}
                  grades={filteredGrades}
                  onAddStudentsBatch={handleAddStudentsBatch}
                />
              )}

              {adminTab === 'embedded-excel' && (
                <ExcelRunner 
                  students={filteredStudents}
                  grades={filteredGrades}
                  onAddStudentsBatch={handleAddStudentsBatch}
                  isEmbeddedMode={true}
                />
              )}

              {adminTab === 'reports' && (
                <QuarterlyReports 
                  students={filteredStudents}
                  allStudents={students}
                  attendanceRecords={attendanceRecords}
                  grades={grades}
                  customLogo={customLogo}
                  courses={courses}
                  loggedCourse={loggedCourse}
                  loggedTeacherName={loggedTeacherName}
                  activeStudentId={activeStudentId}
                  onSelectStudent={(id) => {
                    setActiveStudentId(id);
                    setPreferences(prev => ({ ...prev, selectedStudentId: id }));
                  }}
                />
              )}

              {adminTab === 'nee' && (
                <NeeModule 
                  students={filteredStudents}
                  activeStudentId={activeStudentId}
                  onUpdateMilestone={handleUpdateMilestone}
                  onAddAccommodation={handleAddAccommodation}
                  onAddMilestone={handleAddMilestone}
                />
              )}

              {adminTab === 'report-ia' && (
                <ReportIA 
                  student={activeStudent}
                  onTriggerEmailPush={handleTriggerEmailPush}
                  offlineMode={preferences.offlineMode}
                />
              )}

              {adminTab === 'prefs' && (
                <PreferenceCenter 
                  preferences={preferences}
                  students={filteredStudents}
                  grades={filteredGrades}
                  attendanceRecords={filteredAttendance}
                  onUpdatePrefs={(up) => setPreferences(prev => ({ ...prev, ...up }))}
                  customLogo={customLogo}
                  onUpdateLogo={handleUpdateLogo}
                />
              )}
            </div>
          </div>

          {/* RIGHT SPLIT (4 Columns): Parental Mobile Portal Simulator */}
          <div className="lg:col-span-4 bg-white/40 p-4 rounded-xl border border-slate-100 space-y-4">
            
            {/* Guide Explanation banner */}
            <div className="p-3 bg-slate-900/5 hover:bg-slate-900/10 rounded-xl space-y-1 transition-all">
              <div className="text-[10px] text-indigo-700 font-bold uppercase tracking-wide">Representante en Tiempo Real</div>
              <h4 className="font-bold text-xs text-slate-800">Simulador de Aplicación Móvil</h4>
              <p className="text-[10.5px] text-slate-500 leading-normal">
                A continuación se visualiza la pantalla del teléfono del padre de familia. Se sincroniza de forma reactiva con todos los ajustes, asistencia e hitos NEE que registres en el panel izquierdo.
              </p>
            </div>

            {/* Smartphone device Mockup */}
            <MobileSimulator 
              student={activeStudent}
              students={filteredStudents}
              allNotifications={filteredNotifications}
              attendanceRecords={filteredAttendance}
              grades={filteredGrades}
              progressLogs={filteredProgressLogs}
              offlineMode={preferences.offlineMode}
              onJustifyAbsence={handleJustifyAbsence}
              onMarkNotificationRead={handleMarkNotificationRead}
              onAcknowledgeNotification={handleAcknowledgeNotification}
            />
          </div>
        </div>
      </main>

      {/* Footer footer */}
      <footer className="bg-white border-t border-slate-100 py-3 text-center text-[10px] text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-1.5">
          <span>Portal de Gestión y Control Estudiantil © 2026. Todos los derechos reservados.</span>
          <div className="flex items-center space-x-3">
            <span>Normativa global RGPD & Ley de Privacidad</span>
            <span>Cifrado institucional: AES-256</span>
          </div>
        </div>
      </footer>
    </div>
  );

  let contentToRender;

  if (viewMode === 'landing') {
    const cachedTeachers = localStorage.getItem('school_teachers_list');
    const teachersCount = cachedTeachers ? JSON.parse(cachedTeachers).length : 4;
    contentToRender = (
      <AtahualpaHome 
        students={students}
        attendanceRecords={attendanceRecords}
        teachersCount={teachersCount}
        teachers={teachers}
        courses={courses}
        onEnterPortal={(tab) => {
          const isCreator = Boolean(
            loggedTeacherName && (
              loggedTeacherName.toLowerCase().includes('andrés carvajal') || 
              loggedTeacherName.toLowerCase().includes('andres carvajal')
            )
          );
          const status = getPlatformAccessStatus(platformAccessConfig, isCreator);
          if (!status.isAccessible && !isCreator) {
            return;
          }
          
          let targetTab = tab as any;
          // If trying to access 'micurso' but the teacher has no logged course (not a tutor), send to 'matrix'
          if (targetTab === 'micurso' && !localStorage.getItem('school_logged_teacher_course')) {
             targetTab = 'matrix';
          }
          
          if (targetTab) setAdminTab(targetTab);
          setViewMode('portal');
        }}
        onTeacherLogin={handleTeacherLogin}
        loggedCourse={loggedCourse}
        loggedTeacherName={loggedTeacherName}
        onTeacherLogout={handleTeacherLogout}
        credentials={credentials}
        onRegisterCredential={(newCred) => setCredentials(prev => {
          const index = prev.findIndex(c => c.courseName === newCred.courseName);
          if (index >= 0) {
            const updated = [...prev];
            updated[index] = newCred;
            return updated;
          }
          return [...prev, newCred];
        })}
        offlineMode={preferences.offlineMode}
        onToggleOffline={() => {
          const newMode = !preferences.offlineMode;
          setPreferences(prev => ({ ...prev, offlineMode: newMode }));
          setConnectionToast({
            show: true,
            type: newMode ? 'offline' : 'online',
            message: newMode 
              ? 'Modo Sin Conexión Activado. Todos los cambios se guardarán localmente de forma segura.' 
              : 'Modo En Línea Activado. Sincronizando datos locales con el servidor central...'
          });
          setTimeout(() => setConnectionToast(null), 4000);
        }}
        isBrowserOnline={isBrowserOnline}
        customLogo={customLogo}
        onUpdateLogo={handleUpdateLogo}
        platformAccessConfig={platformAccessConfig}
        onUpdatePlatformAccessConfig={setPlatformAccessConfig}
      />
    );
  } else {
    contentToRender = mainPortalContent;
  }

  return (
    <>
      {contentToRender}
      {connectionToast && connectionToast.show && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 border border-slate-800 text-white p-4 rounded-xl shadow-2xl flex items-start gap-3 transition-all transform duration-300 translate-y-0 opacity-100">
          <div className="shrink-0 mt-0.5">
            {connectionToast.type === 'offline' ? (
              <WifiOff className="text-rose-500 animate-pulse" size={18} />
            ) : (
              <Wifi className="text-emerald-400 animate-bounce" size={18} />
            )}
          </div>
          <div className="space-y-1 text-left">
            <h4 className="font-extrabold text-xs">
              {connectionToast.type === 'offline' ? 'Operando Sin Conexión' : 'Conexión Restablecida'}
            </h4>
            <p className="text-[10.5px] text-slate-300 leading-normal font-semibold font-sans">
              {connectionToast.message}
            </p>
          </div>
        </div>
      )}

      {showPermissionDeniedModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5 animate-scaleUp text-left">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <Lock size={22} />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-850 tracking-tight">Acceso de Modificación Restringido</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Docentes Tutores y Creador Exclusivo</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed font-medium">
              <p>
                Usted intentó realizar la siguiente acción: <strong className="text-slate-800">"{deniedActionMessage}"</strong>.
              </p>
              <p>
                De acuerdo con las políticas institucionales de la Unidad Educativa "Atahualpa", el acceso de modificación, ingreso y matriculación de estudiantes está reservado exclusivamente para los <strong>Docentes Tutores</strong> autorizados y el creador de la plataforma, <strong className="text-indigo-900">MSc. Andrés R. Carvajal P.</strong>
              </p>
              <p className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-3 font-semibold text-[11px] leading-snug">
                🔑 <strong>¿Es usted un Docente Autorizado?</strong> Inicie sesión con sus credenciales de tutor o ingrese la clave máster a continuación para desbloquear los permisos de edición inmediatos.
              </p>
            </div>

            <form onSubmit={handleUnlockPermissionWithKey} className="space-y-3">
              <div className="space-y-1">
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Clave de Seguridad Máster</label>
                <input
                  type="password"
                  placeholder="Ingrese la clave master"
                  value={permissionPasswordInput}
                  onChange={e => {
                    setPermissionPasswordInput(e.target.value);
                    setPermissionError('');
                  }}
                  className="w-full p-3 bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none text-xs font-mono font-bold text-slate-800 placeholder:text-slate-350"
                  autoFocus
                />
              </div>

              {permissionError && (
                <p className="text-[10.5px] text-rose-600 font-bold bg-rose-50 border border-rose-200 p-2.5 rounded-xl">
                  ⚠️ {permissionError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPermissionDeniedModal(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition-colors cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl transition-colors cursor-pointer shadow-sm shadow-indigo-200"
                >
                  Desbloquear Edición
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
