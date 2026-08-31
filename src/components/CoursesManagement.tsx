/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Users, UserPlus, FolderPlus, Trash2, Search, Mail, Phone, 
  UserCheck, Plus, Check, Award, AlertCircle, BookOpen, GraduationCap,
  Edit2, User, Briefcase, Calendar, ShieldCheck, X, Award as MedalIcon,
  FileSpreadsheet, AlertTriangle, Key, Sparkles, Lock
} from 'lucide-react';
import * as XLSX from 'xlsx';
import PhotoUpload from './PhotoUpload';
import { Student, TrimestralGrades, Docente, TeacherCredential } from '../types';
import { SUBJECTS, EducationalLevel, SUBJECTS_BY_LEVEL, getLevelFromGrade, DEFAULT_GRADE_SUBJECT_TEACHERS } from '../data';
import { generateAutoPasscode, DEFAULT_TEACHER_CREDENTIALS } from '../utils/credentials';

export interface CourseItem {
  id: string;
  name: string;
  tutorDocente: string;
  room?: string;
  session?: 'Matutina' | 'Vespertina' | 'Nocturna';
}

interface CoursesManagementProps {
  students: Student[];
  onAddStudent: (newStudent: Student) => void;
  onDeleteStudent: (studentId: string) => void;
  onUpdateStudent: (updatedStudent: Student) => void;
  initialGrades: TrimestralGrades[];
  onSeedStudentGrades: (studentId: string) => void;
  loggedCourse?: string | null;
  loggedTeacherName?: string | null;
  courses?: CourseItem[];
  onUpdateCourses?: (courses: CourseItem[]) => void;
  teachers?: Docente[];
  onUpdateTeachers?: (teachers: Docente[]) => void;
  credentials?: TeacherCredential[];
  onUpdateCredentials?: (credentials: TeacherCredential[]) => void;
  gradeSubjectTeachers?: Record<string, string>;
  onUpdateGradeSubjectTeachers?: (assignments: Record<string, string>) => void;
  levelSubjects?: Record<EducationalLevel, string[]>;
  onUpdateLevelSubjects?: (subjects: Record<EducationalLevel, string[]>) => void;
}


const DEFAULT_TEACHERS: Docente[] = [
  {
    id: 'doc-1',
    name: 'MSc. Andrés R. Carvajal P.',
    email: 'andres.carvajal@colegio.edu.ec',
    phone: '+593 99 222 3333',
    specialty: 'Lengua y Literatura',
    assignedCourses: ['10mo Año de Básica - Paralelo A', '6to Año de Básica - Paralelo A', '7mo Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-2',
    name: 'Prof. Carlos Alvarado',
    email: 'carlos.alvarado@colegio.edu.ec',
    phone: '+593 98 444 5555',
    specialty: 'Matemáticas',
    assignedCourses: ['10mo Año de Básica - Paralelo A', '6to Año de Básica - Paralelo A', '7mo Año de Básica - Paralelo A', '2do de Bachillerato - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-3',
    name: 'Lic. Regina Vaca',
    email: 'regina.vaca@colegio.edu.ec',
    phone: '+593 97 121 2121',
    specialty: 'Ciencias Naturales',
    assignedCourses: ['10mo Año de Básica - Paralelo A', '9no Año de Básica - Paralelo B', '5to Año de Básica - Paralelo A', '6to Año de Básica - Paralelo A', '7mo Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-4',
    name: 'Dra. Gabriela Jaramillo',
    email: 'gabriela.jaramillo@colegio.edu.ec',
    phone: '+593 95 333 4444',
    specialty: 'Estudios Sociales',
    assignedCourses: ['10mo Año de Básica - Paralelo A', '3ero de Bachillerato - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-5',
    name: 'Lic. Carmen Andrade',
    email: 'carmen.andrade@colegio.edu.ec',
    phone: '+593 99 111 2222',
    specialty: 'Educación Elemental (2do)',
    assignedCourses: ['2do Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-6',
    name: 'Prof. Segundo Chimba',
    email: 'segundo.chimba@colegio.edu.ec',
    phone: '+593 99 333 4444',
    specialty: 'Educación Elemental (3ro)',
    assignedCourses: ['3ro Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-7',
    name: 'Lic. Patricia Merino',
    email: 'patricia.merino@colegio.edu.ec',
    phone: '+593 99 555 6666',
    specialty: 'Educación Elemental (4to)',
    assignedCourses: ['4to Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-8',
    name: 'Prof. Mariana Flores',
    email: 'mariana.flores@colegio.edu.ec',
    phone: '+593 99 777 8888',
    specialty: 'Educación Media (5to)',
    assignedCourses: ['5to Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-9',
    name: 'Lic. Giovanni Cárdenas',
    email: 'giovanni.cardenas@colegio.edu.ec',
    phone: '+593 99 999 0000',
    specialty: 'Educación Media (6to)',
    assignedCourses: ['6to Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-10',
    name: 'MSc. Nancy Guerra',
    email: 'nancy.guerra@colegio.edu.ec',
    phone: '+593 98 111 2222',
    specialty: 'Educación Media (7mo)',
    assignedCourses: ['7mo Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-11',
    name: 'Lic. Franklin Salazar',
    email: 'franklin.salazar@colegio.edu.ec',
    phone: '+593 98 333 4444',
    specialty: 'Educación Física',
    assignedCourses: ['8vo Año de Básica - Paralelo A', '2do Año de Básica - Paralelo A', '4to Año de Básica - Paralelo A', '6to Año de Básica - Paralelo A', '7mo Año de Básica - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-12',
    name: 'Lic. María Belén',
    email: 'maria.belen@colegio.edu.ec',
    phone: '+593 98 555 6666',
    specialty: 'Inglés',
    assignedCourses: ['10mo Año de Básica - Paralelo A', '2do Año de Básica - Paralelo A', '4to Año de Básica - Paralelo A', '6to Año de Básica - Paralelo A', '7mo Año de Básica - Paralelo A', '3ero de Bachillerato - Paralelo A'],
    status: 'Activo'
  },
  {
    id: 'doc-13',
    name: 'Ing. Verónica López',
    email: 'veronica.lopez@colegio.edu.ec',
    phone: '+593 98 777 8888',
    specialty: 'Computación y Tecnología',
    assignedCourses: ['1ero de Bachillerato - Paralelo A', '8vo Año de Básica - Paralelo A', '10mo Año de Básica - Paralelo A'],
    status: 'Activo'
  }
];

export default function CoursesManagement({
  students,
  onAddStudent,
  onDeleteStudent,
  onUpdateStudent,
  initialGrades,
  onSeedStudentGrades,
  loggedCourse,
  loggedTeacherName,
  courses: propsCourses,
  onUpdateCourses,
  teachers: propsTeachers,
  onUpdateTeachers,
  credentials: propsCredentials,
  onUpdateCredentials,
  gradeSubjectTeachers: propsGradeSubjectTeachers,
  onUpdateGradeSubjectTeachers,
  levelSubjects: propsLevelSubjects,
  onUpdateLevelSubjects
}: CoursesManagementProps) {
  // Main SubTab State (Students/Tutors vs Docentes vs Asignaturas y Niveles)
  const [subTab, setSubTab] = useState<'students-tutors' | 'teachers' | 'subjects-levels'>('students-tutors');

  // Docente Tutor credentials database
  const [internalCredentials, setInternalCredentials] = useState<TeacherCredential[]>(() => {
    const cached = localStorage.getItem('school_tutor_credentials');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {}
    }
    return DEFAULT_TEACHER_CREDENTIALS;
  });

  const credentials = propsCredentials || internalCredentials;
  const setCredentials = (updater: TeacherCredential[] | ((prev: TeacherCredential[]) => TeacherCredential[])) => {
    const nextVal = typeof updater === 'function' ? updater(credentials) : updater;
    if (onUpdateCredentials) {
      onUpdateCredentials(nextVal);
    } else {
      setInternalCredentials(nextVal);
    }
    localStorage.setItem('school_tutor_credentials', JSON.stringify(nextVal));
  };

  // Load courses or build unique ones from initial students list
  const [internalCourses, setInternalCourses] = useState<CourseItem[]>(() => {
    const defaultCourses: CourseItem[] = [
      { id: 'c-1', name: '2do Año de Básica-Paralelo A', tutorDocente: 'Lic. Carmen Andrade', room: 'Aula 101', session: 'Matutina' },
      { id: 'c-2', name: '3er Año Básica-Paralelo A', tutorDocente: 'Prof. Segundo Chimba', room: 'Aula 102', session: 'Matutina' },
      { id: 'c-3', name: '4to Año Básica-Paralelo A', tutorDocente: 'Lic. Patricia Merino', room: 'Aula 103', session: 'Matutina' },
      { id: 'c-4', name: '5to Año Básica-Paralelo A', tutorDocente: 'Prof. Mariana Flores', room: 'Aula 104', session: 'Matutina' },
      { id: 'c-5', name: '6to Año Básica-Paralelo A', tutorDocente: 'Lic. Giovanni Cárdenas', room: 'Aula 105', session: 'Matutina' },
      { id: 'c-6', name: '7mo Año Básica-Paralelo A', tutorDocente: 'MSc. Nancy Guerra', room: 'Aula 106', session: 'Matutina' },
      { id: 'c-7', name: '8avo Año Básica-Paralelo A', tutorDocente: 'Lic. Franklin Salazar', room: 'Aula 201', session: 'Matutina' },
      { id: 'c-8', name: '9no Año Básica-Paralelo A', tutorDocente: 'Lic. Regina Vaca', room: 'Aula 202', session: 'Matutina' },
      { id: 'c-9', name: '10mo Año de Básica-Paralelo A', tutorDocente: 'MSc. Andrés R. Carvajal P.', room: 'Aula 203', session: 'Matutina' },
      { id: 'c-10', name: '1er Año Bachillerato-Paralelo A', tutorDocente: 'Ing. Verónica López', room: 'Aula B1', session: 'Matutina' },
      { id: 'c-11', name: '2do Año Bachillerato-Paralelo A', tutorDocente: 'Prof. Carlos Alvarado', room: 'Aula B2', session: 'Matutina' }
    ];

    const cached = localStorage.getItem('school_courses_list');
    if (cached) {
      try {
        const cachedList = JSON.parse(cached) as CourseItem[];
        if (Array.isArray(cachedList) && cachedList.length > 0) {
          return cachedList.filter(c => c.id !== 'c-12');
        }
      } catch (e) {
        return defaultCourses;
      }
    }

    return defaultCourses;
  });

  const courses = propsCourses || internalCourses;
  const setCourses = (updater: CourseItem[] | ((prev: CourseItem[]) => CourseItem[])) => {
    const nextVal = typeof updater === 'function' ? updater(courses) : updater;
    if (onUpdateCourses) {
      onUpdateCourses(nextVal);
    } else {
      setInternalCourses(nextVal);
    }
  };

  // Load and manage Teachers database
  const [internalTeachers, setInternalTeachers] = useState<Docente[]>(() => {
    const cached = localStorage.getItem('school_teachers_list');
    return cached ? JSON.parse(cached) : DEFAULT_TEACHERS;
  });

  const teachers = propsTeachers || internalTeachers;
  const setTeachers = (updater: Docente[] | ((prev: Docente[]) => Docente[])) => {
    const nextVal = typeof updater === 'function' ? updater(teachers) : updater;
    if (onUpdateTeachers) {
      onUpdateTeachers(nextVal);
    } else {
      setInternalTeachers(nextVal);
    }
  };

  // Keep synced in localStorage
  useEffect(() => {
    localStorage.setItem('school_courses_list', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('school_teachers_list', JSON.stringify(teachers));
  }, [teachers]);

  const isCreator = Boolean(
    loggedTeacherName && (
      loggedTeacherName.toLowerCase().includes('andrés carvajal') ||
      loggedTeacherName.toLowerCase().includes('andres carvajal') ||
      loggedTeacherName.toLowerCase().includes('carvajal')
    )
  );

  // Selected Course Filter State
  const [selectedCourseName, setSelectedCourseName] = useState<string>(loggedCourse || 'all');

  const displayedCourses = loggedCourse && !isCreator
    ? courses.filter(c => {
        const normC = c.name.toLowerCase().replace(/\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
        const normLogged = loggedCourse.toLowerCase().replace(/\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
        return normC === normLogged || c.name === loggedCourse;
      })
    : courses;

  useEffect(() => {
    if (loggedCourse && !isCreator) {
      setSelectedCourseName(loggedCourse);
      setSubTab('students-tutors');
    }
  }, [loggedCourse, isCreator]);

  // Export all students grouped by course to multi-page Excel spreadsheet
  const handleExportAllExcel = () => {
    try {
      // 1. Create a new workbook
      const wb = XLSX.utils.book_new();

      // Helper to auto-fit columns
      const setColWidths = (ws: XLSX.WorkSheet) => {
        if (!ws['!ref']) return;
        const range = XLSX.utils.decode_range(ws['!ref']);
        const colWidths = [];
        for (let C = range.s.c; C <= range.e.c; ++C) {
          let maxWidth = 10;
          for (let R = range.s.r; R <= range.e.r; ++R) {
            const cell = ws[XLSX.utils.encode_cell({ r: R, c: C })];
            if (cell && cell.v) {
              const cellLength = cell.v.toString().length;
              if (cellLength > maxWidth) maxWidth = cellLength;
            }
          }
          colWidths.push({ wch: Math.min(maxWidth + 3, 40) }); // add padding and cap at 40
        }
        ws['!cols'] = colWidths;
      };

      // 2. Prepare general table data
      const generalIndexData = students.map((st, idx) => ({
        'Nº': idx + 1,
        'Cédula / Código ID': st.id,
        'Apellidos y Nombres': st.name,
        'Curso / Paralelo': st.grade,
        'Correo Institucional': st.email,
        'Nombre del Representante': st.parentName,
        'Correo del Representante': st.parentEmail,
        'Teléfono del Representante': st.parentPhone,
        'Atención Especial NEE': st.needsSpecialAttention ? 'SÍ' : 'NO',
        'Detalle NEE / Diagnóstico': st.specialNeedsDetail || 'No aplica',
        'Código de Acceso Tutor': st.accessCode
      }));

      const wsGeneral = XLSX.utils.json_to_sheet(generalIndexData);
      setColWidths(wsGeneral);
      XLSX.utils.book_append_sheet(wb, wsGeneral, "Población General");

      // 3. Separate sheet for each course
      const uniqueGrades = Array.from(new Set(students.map(s => s.grade))).sort();
      
      uniqueGrades.forEach(gradeName => {
        const courseStudents = students.filter(st => st.grade === gradeName);
        if (courseStudents.length === 0) return;

        const courseData = courseStudents.map((st, idx) => ({
          'Nº': idx + 1,
          'Cédula / Código ID': st.id,
          'Apellidos y Nombres': st.name,
          'Correo Institucional': st.email,
          'Nombre del Representante': st.parentName,
          'Correo del Representante': st.parentEmail,
          'Teléfono del Representante': st.parentPhone,
          'Atención Especial NEE': st.needsSpecialAttention ? 'SÍ' : 'NO',
          'Detalle NEE / Diagnóstico': st.specialNeedsDetail || 'No aplica',
          'Código de Acceso Tutor': st.accessCode
        }));

        const wsCourse = XLSX.utils.json_to_sheet(courseData);
        setColWidths(wsCourse);

        // Sanitize tab name: maximum of 31 chars and remove forbidden characters \ / ? * [ ]
        let sheetTitle = gradeName
          .replace(/[\\\/\?\*\[\]]/g, '')
          .trim();
        
        // Shorten common terms to stay under 31 characters
        if (sheetTitle.length > 30) {
          sheetTitle = sheetTitle
            .replace('Año de Básica', 'Año')
            .replace('Educación General Básica', 'EGB')
            .substring(0, 30);
        }

        XLSX.utils.book_append_sheet(wb, wsCourse, sheetTitle || "Curso");
      });

      // 4. Save workbook
      XLSX.writeFile(wb, "Listados_Estudiantes_Por_Cursos_Atahualpa.xlsx");
    } catch (error) {
      console.error("Error al exportar todos los cursos a Excel:", error);
      alert("Hubo un error al generar el archivo de Excel.");
    }
  };

  // Export only currently selected course
  const handleExportCurrentExcel = () => {
    if (selectedCourseName === 'all') return;
    try {
      const wb = XLSX.utils.book_new();

      const courseStudents = students.filter(st => st.grade === selectedCourseName);
      if (courseStudents.length === 0) {
        alert("No hay estudiantes registrados en este curso.");
        return;
      }

      const courseData = courseStudents.map((st, idx) => ({
        'Nº': idx + 1,
        'Cédula / Código ID': st.id,
        'Apellidos y Nombres': st.name,
        'Curso / Paralelo': st.grade,
        'Correo Institucional': st.email,
        'Nombre del Representante': st.parentName,
        'Correo del Representante': st.parentEmail,
        'Teléfono del Representante': st.parentPhone,
        'Atención Especial NEE': st.needsSpecialAttention ? 'SÍ' : 'NO',
        'Detalle NEE / Diagnóstico': st.specialNeedsDetail || 'No aplica',
        'Código de Acceso Tutor': st.accessCode
      }));

      const wsCourse = XLSX.utils.json_to_sheet(courseData);
      
      // Auto col width
      if (wsCourse['!ref']) {
        const range = XLSX.utils.decode_range(wsCourse['!ref']);
        const colWidths = [];
        for (let C = range.s.c; C <= range.e.c; ++C) {
          let maxWidth = 10;
          for (let R = range.s.r; R <= range.e.r; ++R) {
            const cell = wsCourse[XLSX.utils.encode_cell({ r: R, c: C })];
            if (cell && cell.v) {
              const cellLength = cell.v.toString().length;
              if (cellLength > maxWidth) maxWidth = cellLength;
            }
          }
          colWidths.push({ wch: Math.min(maxWidth + 3, 40) });
        }
        wsCourse['!cols'] = colWidths;
      }

      let tabTitle = selectedCourseName.replace(/[\\\/\?\*\[\]]/g, '').trim();
      if (tabTitle.length > 30) {
        tabTitle = tabTitle.replace('Año de Básica', 'Año').substring(0, 30);
      }

      XLSX.utils.book_append_sheet(wb, wsCourse, tabTitle || "Curso");
      XLSX.writeFile(wb, `Listado_Estudiantes_${tabTitle.replace(/\s+/g, '_')}_Atahualpa.xlsx`);
    } catch (error) {
      console.error("Error al exportar curso actual:", error);
      alert("Hubo un error al generar el archivo Excel del curso.");
    }
  };

  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [teacherSearchTerm, setTeacherSearchTerm] = useState('');
  
  // New Course Form State
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseItem | null>(null);
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseTutor, setNewCourseTutor] = useState('');
  const [newCourseRoom, setNewCourseRoom] = useState('');
  const [newCourseSession, setNewCourseSession] = useState<'Matutina' | 'Vespertina' | 'Nocturna'>('Matutina');
  
  // New Student Form State
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [studentEmail, setStudentEmail] = useState('');
  const [studentGrade, setStudentGrade] = useState('');
  const [studentPhoto, setStudentPhoto] = useState('');
  const [parentName, setParentName] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [isNee, setIsNee] = useState(false);
  const [neeDetail, setNeeDetail] = useState('');
  const [neeAccommodations, setNeeAccommodations] = useState('');

  // Editing Student & Tutor modal State
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  
  // Editing Teacher State
  const [editingTeacher, setEditingTeacher] = useState<Docente | null>(null);
  const [showAddTeacher, setShowAddTeacher] = useState(false);
  
  // New/Edit Teacher Form state
  const [teacherFormName, setTeacherFormName] = useState('');
  const [teacherFormEmail, setTeacherFormEmail] = useState('');
  const [teacherFormPhone, setTeacherFormPhone] = useState('');
  const [teacherFormPhoto, setTeacherFormPhoto] = useState('');
  const [teacherFormSpecialty, setTeacherFormSpecialty] = useState('Docente de Aula');
  const [teacherFormStatus, setTeacherFormStatus] = useState<'Activo' | 'Licencia' | 'Inactivo'>('Activo');
  const [teacherFormCourses, setTeacherFormCourses] = useState<string[]>([]);
  const [teacherFormTutorCourse, setTeacherFormTutorCourse] = useState<string>('');

  // Notifications
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const triggerToast = (text: string, type: 'success' | 'error' = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 4000);
  };

  // Selected Level for Subjects tab
  const [selectedLevel, setSelectedLevel] = useState<EducationalLevel>('Elemental');
  // New subject input state
  const [newSubjectInput, setNewSubjectInput] = useState<string>('');

  // Subjects per Level state
  const [internalLevelSubjects, setInternalLevelSubjects] = useState<Record<EducationalLevel, string[]>>(() => {
    const cached = localStorage.getItem('school_level_subjects');
    if (cached) return JSON.parse(cached);
    return SUBJECTS_BY_LEVEL;
  });

  const levelSubjects = propsLevelSubjects || internalLevelSubjects;
  const setLevelSubjects = (updater: Record<EducationalLevel, string[]> | ((prev: Record<EducationalLevel, string[]>) => Record<EducationalLevel, string[]>)) => {
    const nextVal = typeof updater === 'function' ? updater(levelSubjects) : updater;
    if (onUpdateLevelSubjects) {
      onUpdateLevelSubjects(nextVal);
    } else {
      setInternalLevelSubjects(nextVal);
    }
  };

  useEffect(() => {
    localStorage.setItem('school_level_subjects', JSON.stringify(levelSubjects));
  }, [levelSubjects]);

  // Subject-Teacher Assignments state (Key: "CourseName - SubjectName", Value: TeacherName)
  const [internalGradeSubjectTeachers, setInternalGradeSubjectTeachers] = useState<Record<string, string>>(() => {
    const cached = localStorage.getItem('school_grade_subject_teachers');
    if (cached) return JSON.parse(cached);
    return DEFAULT_GRADE_SUBJECT_TEACHERS;
  });

  const gradeSubjectTeachers = propsGradeSubjectTeachers || internalGradeSubjectTeachers;
  const setGradeSubjectTeachers = (updater: Record<string, string> | ((prev: Record<string, string>) => Record<string, string>)) => {
    const nextVal = typeof updater === 'function' ? updater(gradeSubjectTeachers) : updater;
    if (onUpdateGradeSubjectTeachers) {
      onUpdateGradeSubjectTeachers(nextVal);
    } else {
      setInternalGradeSubjectTeachers(nextVal);
    }
  };

  useEffect(() => {
    localStorage.setItem('school_grade_subject_teachers', JSON.stringify(gradeSubjectTeachers));
  }, [gradeSubjectTeachers]);

  const handleUpdateSubjectTeacher = (courseName: string, subjectName: string, teacherName: string) => {
    setGradeSubjectTeachers(prev => ({
      ...prev,
      [`${courseName} - ${subjectName}`]: teacherName
    }));
    triggerToast(`Asignación guardada: ${teacherName} enseñará ${subjectName} en ${courseName}.`);
  };

  const handleUpdateCourseTutor = (courseId: string, tutorName: string) => {
    setCourses(prev => prev.map(c => c.id === courseId ? { ...c, tutorDocente: tutorName } : c));
    triggerToast(`Tutor de Grado actualizado correctamente.`);
  };

  const handleAddSubjectToLevel = (level: EducationalLevel, subjectName: string) => {
    if (!subjectName.trim()) return;
    if (levelSubjects[level].includes(subjectName)) {
      triggerToast('La asignatura ya está registrada en este nivel.', 'error');
      return;
    }
    setLevelSubjects(prev => ({
      ...prev,
      [level]: [...prev[level], subjectName.trim()]
    }));
    setNewSubjectInput('');
    triggerToast(`Asignatura "${subjectName}" agregada al nivel ${level}.`);
  };

  const handleDeleteSubjectFromLevel = (level: EducationalLevel, subjectName: string) => {
    if (confirm(`¿Está seguro de eliminar "${subjectName}" del nivel ${level}?`)) {
      setLevelSubjects(prev => ({
        ...prev,
        [level]: prev[level].filter(s => s !== subjectName)
      }));
      triggerToast(`Asignatura "${subjectName}" eliminada del nivel ${level}.`);
    }
  };

  const startEditCourse = (course: CourseItem) => {
    setEditingCourse(course);
    setNewCourseName(course.name);
    setNewCourseTutor(course.tutorDocente);
    setNewCourseRoom(course.room || '');
    setNewCourseSession((course.session as any) || 'Matutina');
    setShowAddCourse(true);
    setShowAddStudent(false);
  };

  const handleDeleteCourseAction = (id: string, name: string) => {
    setCourses(prev => prev.filter(c => c.id !== id));
    if (selectedCourseName === name) {
      setSelectedCourseName('all');
    }

    // Remove this course from teachers assignedCourses
    setTeachers(prev => prev.map(t => ({
      ...t,
      assignedCourses: (t.assignedCourses || []).filter(c => c !== name)
    })));

    // Remove from credentials
    setCredentials(prev => prev.filter(cred => cred.courseName !== name && cred.courseName.toLowerCase().replace(/\s+/g, '') !== name.toLowerCase().replace(/\s+/g, '')));

    triggerToast(`Curso/Aula "${name}" eliminada y desvinculada de los docentes y tutores.`);
  };

  const handleSaveCourse = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newCourseName.trim();
    const cleanTutor = newCourseTutor.trim();
    if (!cleanName || !cleanTutor) {
      triggerToast('Ingrese el nombre del curso/aula y tutor docente.', 'error');
      return;
    }

    if (editingCourse) {
      const oldCourseName = editingCourse.name;
      // Update existing course
      const updated: CourseItem = {
        ...editingCourse,
        name: cleanName,
        tutorDocente: cleanTutor,
        room: newCourseRoom.trim() || 'Por asignar',
        session: newCourseSession
      };
      setCourses(prev => prev.map(c => c.id === editingCourse.id ? updated : c));

      // Sync teachers assignedCourses if course name changed
      setTeachers(prev => prev.map(t => {
        let assigned = t.assignedCourses || [];
        if (oldCourseName !== cleanName && assigned.includes(oldCourseName)) {
          assigned = assigned.map(c => c === oldCourseName ? cleanName : c);
        }
        // If this teacher is the new tutor, ensure course is in their list
        if (t.name.trim().toLowerCase() === cleanTutor.toLowerCase() && !assigned.includes(cleanName)) {
          assigned = [...assigned, cleanName];
        }
        return { ...t, assignedCourses: assigned };
      }));

      // Sync Docente Tutor Credentials database
      setCredentials(prev => {
        const list = [...prev];
        const idx = list.findIndex(cred => 
          cred.courseName === oldCourseName || 
          cred.courseName.toLowerCase().replace(/\s+/g, '') === oldCourseName.toLowerCase().replace(/\s+/g, '') ||
          cred.courseName === cleanName ||
          cred.courseName.toLowerCase().replace(/\s+/g, '') === cleanName.toLowerCase().replace(/\s+/g, '')
        );
        if (idx >= 0) {
          list[idx] = {
            ...list[idx],
            courseName: cleanName,
            tutorName: cleanTutor,
            updatedAt: new Date().toISOString()
          };
        } else {
          list.push({
            courseName: cleanName,
            tutorName: cleanTutor,
            passcode: generateAutoPasscode(cleanName, cleanTutor),
            updatedAt: new Date().toISOString()
          });
        }
        return list;
      });

      setEditingCourse(null);
      setShowAddCourse(false);
      setNewCourseName('');
      setNewCourseTutor('');
      setNewCourseRoom('');
      triggerToast(`Curso/Aula "${updated.name}" actualizada y sincronizada con el Tutor.`);
    } else {
      // Create new course
      const exists = courses.some(c => c.name.toLowerCase() === cleanName.toLowerCase());
      if (exists) {
        triggerToast('Este curso o paralelo ya está registrado.', 'error');
        return;
      }

      const newC: CourseItem = {
        id: `course-${Date.now()}`,
        name: cleanName,
        tutorDocente: cleanTutor,
        room: newCourseRoom.trim() || 'Por asignar',
        session: newCourseSession
      };

      setCourses(prev => [...prev, newC]);

      // Add to assignedCourses of the tutor teacher if exists in teachers database
      setTeachers(prev => prev.map(t => {
        if (t.name.trim().toLowerCase() === cleanTutor.toLowerCase()) {
          const assigned = t.assignedCourses || [];
          if (!assigned.includes(cleanName)) {
            return { ...t, assignedCourses: [...assigned, cleanName] };
          }
        }
        return t;
      }));

      // Register into Credentials database
      setCredentials(prev => {
        const list = [...prev];
        const existingIdx = list.findIndex(cred => cred.courseName.toLowerCase().replace(/\s+/g, '') === cleanName.toLowerCase().replace(/\s+/g, ''));
        if (existingIdx >= 0) {
          list[existingIdx] = {
            ...list[existingIdx],
            tutorName: cleanTutor,
            updatedAt: new Date().toISOString()
          };
        } else {
          list.push({
            courseName: cleanName,
            tutorName: cleanTutor,
            passcode: generateAutoPasscode(cleanName, cleanTutor),
            updatedAt: new Date().toISOString()
          });
        }
        return list;
      });

      setNewCourseName('');
      setNewCourseTutor('');
      setNewCourseRoom('');
      setShowAddCourse(false);
      triggerToast(`Curso/Aula "${newC.name}" guardada y vinculada a Docente Tutor.`);
    }
  };

  const handleRegisterStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentEmail.trim() || !studentGrade || !parentName.trim() || !parentEmail.trim() || !parentPhone.trim()) {
      triggerToast('Por favor, complete todos los campos obligatorios del estudiante y su tutor.', 'error');
      return;
    }

    const studentId = `est-${Date.now()}`;
    const cleanAccommodations = neeAccommodations
      ? neeAccommodations.split('\n').filter(line => line.trim().length > 0)
      : [];

    const firstThree = studentName.trim().substring(0, 3).toUpperCase().replace(/\s/g, 'X');
    const randomThree = Math.floor(100 + Math.random() * 900);
    const generatedAccessCode = `${firstThree}${randomThree}`;

    const newStudentObj: Student = {
      id: studentId,
      name: studentName.trim(),
      grade: studentGrade,
      email: studentEmail.trim(),
      parentName: parentName.trim(),
      parentEmail: parentEmail.trim(),
      parentPhone: parentPhone.trim(),
      needsSpecialAttention: isNee,
      specialNeedsDetail: isNee ? neeDetail.trim() : undefined,
      accommodations: isNee ? cleanAccommodations : undefined,
      photoUrl: studentPhoto || `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?auto=format&fit=crop&q=80&w=120`,
      accessCode: generatedAccessCode,
      milestones: isNee ? [
        { id: `m-${Date.now()}-1`, title: 'Participación autónoma en dinámicas de grupo', completed: false },
        { id: `m-${Date.now()}-2`, title: 'Entrega regular de bitácora formativa adaptada', completed: false }
      ] : undefined
    };

    onAddStudent(newStudentObj);
    onSeedStudentGrades(studentId);

    // Reset fields
    setStudentName('');
    setStudentEmail('');
    setStudentPhoto('');
    setParentName('');
    setParentEmail('');
    setParentPhone('');
    setIsNee(false);
    setNeeDetail('');
    setNeeAccommodations('');
    setShowAddStudent(false);
    
    triggerToast(`Estudiante "${newStudentObj.name}" y su tutor asignados al curso con éxito.`);
  };

  const handleUpdateStudentAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    if (!editingStudent.name.trim() || !editingStudent.email.trim() || !editingStudent.parentName.trim() || !editingStudent.parentEmail.trim() || !editingStudent.parentPhone.trim()) {
      triggerToast('Complete todos los campos del estudiante y tutor.', 'error');
      return;
    }

    onUpdateStudent(editingStudent);
    setEditingStudent(null);
    triggerToast(`Datos de "${editingStudent.name}" y su tutor actualizados con éxito.`);
  };

  // Student to delete state (In-app confirmation modal)
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  const handleConfirmDeleteStudent = () => {
    if (!studentToDelete) return;
    const name = studentToDelete.name;
    onDeleteStudent(studentToDelete.id);
    setStudentToDelete(null);
    triggerToast(`Estudiante "${name}" removido de la base de datos institucional.`);
  };

  // Teachers Database CRUD & Synchronization with Docente Tutor Database
  const handleSaveTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = teacherFormName.trim();
    if (!cleanName || !teacherFormPhone.trim()) {
      triggerToast('Complete los campos obligatorios (Nombre y Teléfono).', 'error');
      return;
    }

    const cleanEmail = teacherFormEmail.trim() || `${cleanName.toLowerCase().replace(/\s+/g, '.')}@colegio.edu.ec`;
    
    // Ensure if a tutor course is selected, it's also present in assigned courses
    let finalAssignedCourses = [...teacherFormCourses];
    if (teacherFormTutorCourse && !finalAssignedCourses.includes(teacherFormTutorCourse)) {
      finalAssignedCourses.push(teacherFormTutorCourse);
    }

    let updatedTeachersList: Docente[];
    let oldTeacherName: string | null = null;

    if (editingTeacher) {
      oldTeacherName = editingTeacher.name;
      const updated: Docente = {
        ...editingTeacher,
        name: cleanName,
        email: cleanEmail,
        phone: teacherFormPhone.trim(),
        specialty: teacherFormSpecialty,
        photoUrl: teacherFormPhoto || editingTeacher.photoUrl,
        status: teacherFormStatus,
        assignedCourses: finalAssignedCourses
      };
      updatedTeachersList = teachers.map(t => t.id === editingTeacher.id ? updated : t);
    } else {
      const newTeacher: Docente = {
        id: `doc-${Date.now()}`,
        name: cleanName,
        email: cleanEmail,
        phone: teacherFormPhone.trim(),
        specialty: teacherFormSpecialty,
        photoUrl: teacherFormPhoto || undefined,
        status: teacherFormStatus,
        assignedCourses: finalAssignedCourses
      };
      updatedTeachersList = [...teachers, newTeacher];
    }

    // 1. Update Teachers
    setTeachers(updatedTeachersList);

    // 2. Synchronize Courses Database & Docente Tutor Database
    let updatedCoursesList = [...courses];
    let updatedCredentialsList = [...credentials];

    // A. If teacher name was modified, update all courses and tutor credentials that belonged to old name
    if (oldTeacherName && oldTeacherName !== cleanName) {
      updatedCoursesList = updatedCoursesList.map(c => {
        if (c.tutorDocente.trim().toLowerCase() === oldTeacherName!.trim().toLowerCase()) {
          return { ...c, tutorDocente: cleanName };
        }
        return c;
      });

      updatedCredentialsList = updatedCredentialsList.map(cred => {
        if (cred.tutorName.trim().toLowerCase() === oldTeacherName!.trim().toLowerCase()) {
          return { ...cred, tutorName: cleanName, updatedAt: new Date().toISOString() };
        }
        return cred;
      });

      if (propsGradeSubjectTeachers && onUpdateGradeSubjectTeachers) {
        const newGradeSub = { ...propsGradeSubjectTeachers };
        let changed = false;
        for (const k in newGradeSub) {
          if (newGradeSub[k] === oldTeacherName) {
            newGradeSub[k] = cleanName;
            changed = true;
          }
        }
        if (changed) onUpdateGradeSubjectTeachers(newGradeSub);
      }
    }

    // B. If a specific course is assigned as Docente Tutor in the form
    if (teacherFormTutorCourse) {
      updatedCoursesList = updatedCoursesList.map(c => {
        if (c.name === teacherFormTutorCourse) {
          return { ...c, tutorDocente: cleanName };
        }
        return c;
      });

      const credIdx = updatedCredentialsList.findIndex(
        cred => cred.courseName.trim().toLowerCase().replace(/\s+/g, '') === teacherFormTutorCourse.trim().toLowerCase().replace(/\s+/g, '')
      );

      if (credIdx >= 0) {
        updatedCredentialsList[credIdx] = {
          ...updatedCredentialsList[credIdx],
          tutorName: cleanName,
          updatedAt: new Date().toISOString()
        };
      } else {
        updatedCredentialsList.push({
          courseName: teacherFormTutorCourse,
          tutorName: cleanName,
          passcode: generateAutoPasscode(teacherFormTutorCourse, cleanName),
          updatedAt: new Date().toISOString()
        });
      }
    }

    setCourses(updatedCoursesList);
    setCredentials(updatedCredentialsList);

    // Reset Form
    setTeacherFormName('');
    setTeacherFormEmail('');
    setTeacherFormPhone('');
    setTeacherFormPhoto('');
    setTeacherFormSpecialty('Docente de Aula');
    setTeacherFormStatus('Activo');
    setTeacherFormCourses([]);
    setTeacherFormTutorCourse('');
    setShowAddTeacher(false);
    setEditingTeacher(null);

    triggerToast(
      editingTeacher
        ? `Docente "${cleanName}" modificado y sincronizado con cursos y base de Docente Tutor.`
        : `Docente "${cleanName}" registrado exitosamente con cursos y credenciales de tutor.`
    );
  };

  const startEditTeacher = (teacher: Docente) => {
    setEditingTeacher(teacher);
    setTeacherFormName(teacher.name);
    setTeacherFormEmail(teacher.email);
    setTeacherFormPhone(teacher.phone);
    setTeacherFormPhoto(teacher.photoUrl || '');
    setTeacherFormSpecialty(teacher.specialty);
    setTeacherFormStatus(teacher.status);
    setTeacherFormCourses(teacher.assignedCourses || []);

    // Detect if this teacher is tutor of any course
    const tutorCourse = courses.find(c => c.tutorDocente.trim().toLowerCase() === teacher.name.trim().toLowerCase());
    setTeacherFormTutorCourse(tutorCourse ? tutorCourse.name : '');

    setShowAddTeacher(true);
  };

  const handleDeleteTeacher = (id: string, name: string) => {
    if (confirm(`¿Está seguro de remover a la/el docente "${name}" de la nómina escolar? This will unassign them from their courses.`)) {
      setTeachers(prev => prev.filter(t => t.id !== id));
      
      // Update any course where this teacher was tutor
      const updatedCourses = courses.map(c => {
        if (c.tutorDocente.trim().toLowerCase() === name.trim().toLowerCase()) {
          return { ...c, tutorDocente: 'Por Asignar' };
        }
        return c;
      });
      setCourses(updatedCourses);

      const updatedCredentials = credentials.map(cred => {
        if (cred.tutorName.trim().toLowerCase() === name.trim().toLowerCase()) {
          return { ...cred, tutorName: 'Por Asignar', updatedAt: new Date().toISOString() };
        }
        return cred;
      });
      setCredentials(updatedCredentials);

      triggerToast(`Docente "${name}" removido del sistema escolar.`);
    }
  };

  const handleToggleCourseForTeacher = (courseName: string) => {
    setTeacherFormCourses(prev => {
      if (prev.includes(courseName)) {
        return prev.filter(c => c !== courseName);
      } else {
        return [...prev, courseName];
      }
    });
  };

  const handleSelectAllCoursesForTeacher = () => {
    const allCourseNames = courses.map(c => c.name);
    setTeacherFormCourses(allCourseNames);
  };

  const handleDeselectAllCoursesForTeacher = () => {
    setTeacherFormCourses([]);
    if (teacherFormTutorCourse) {
      setTeacherFormTutorCourse('');
    }
  };

  // Remove a single assigned course directly from a teacher card
  const handleRemoveAssignedCourseFromTeacher = (teacherId: string, teacherName: string, courseToRemove: string) => {
    // 1. Update teacher
    const updatedTeachers = teachers.map(t => {
      if (t.id === teacherId) {
        return {
          ...t,
          assignedCourses: (t.assignedCourses || []).filter(c => c !== courseToRemove)
        };
      }
      return t;
    });
    setTeachers(updatedTeachers);

    // 2. Check if this teacher is also the tutorDocente of this course in courses list
    const courseObj = courses.find(c => c.name === courseToRemove);
    if (courseObj && courseObj.tutorDocente.trim().toLowerCase() === teacherName.trim().toLowerCase()) {
      const updatedCourses = courses.map(c => c.name === courseToRemove ? { ...c, tutorDocente: 'Por Asignar' } : c);
      setCourses(updatedCourses);
      
      const updatedCredentials = credentials.map(cred => {
        if (cred.courseName === courseToRemove || cred.courseName.toLowerCase().replace(/\s+/g, '') === courseToRemove.toLowerCase().replace(/\s+/g, '')) {
          return {
            ...cred,
            tutorName: 'Por Asignar',
            updatedAt: new Date().toISOString()
          };
        }
        return cred;
      });
      setCredentials(updatedCredentials);
    }

    triggerToast(`Curso "${courseToRemove}" desasignado de ${teacherName}.`);
  };

  // Clear all assigned courses for a teacher
  const handleClearAllAssignedCourses = (teacherId: string, teacherName: string) => {
    if (confirm(`¿Desea eliminar TODOS los cursos asignados a ${teacherName}?`)) {
      const updatedTeachers = teachers.map(t => t.id === teacherId ? { ...t, assignedCourses: [] } : t);
      setTeachers(updatedTeachers);

      let coursesChanged = false;
      const updatedCourses = courses.map(c => {
        if (c.tutorDocente.trim().toLowerCase() === teacherName.trim().toLowerCase()) {
          coursesChanged = true;
          return { ...c, tutorDocente: 'Por Asignar' };
        }
        return c;
      });

      if (coursesChanged) {
        setCourses(updatedCourses);

        const updatedCredentials = credentials.map(cred => {
          if (cred.tutorName.trim().toLowerCase() === teacherName.trim().toLowerCase()) {
            return {
              ...cred,
              tutorName: 'Por Asignar',
              updatedAt: new Date().toISOString()
            };
          }
          return cred;
        });
        setCredentials(updatedCredentials);
      }

      triggerToast(`Todos los cursos asignados a "${teacherName}" han sido eliminados.`);
    }
  };

  // Filters
  const filteredStudents = students.filter(st => {
    const matchesCourse = selectedCourseName === 'all' || st.grade === selectedCourseName;
    const matchesSearch = st.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          st.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          st.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCourse && matchesSearch;
  });

  const filteredTeachers = teachers.filter(t => {
    return t.name.toLowerCase().includes(teacherSearchTerm.toLowerCase()) ||
           t.specialty.toLowerCase().includes(teacherSearchTerm.toLowerCase()) ||
           t.email.toLowerCase().includes(teacherSearchTerm.toLowerCase());
  });

  return (
    <div className="space-y-6 animate-fadeIn" id="courses-management-container">
      
      {/* Toast Alert Feedback */}
      {msg && (
        <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 p-4 rounded-xl shadow-lg border text-xs font-bold transition-all animate-bounce ${
          msg.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
            : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <Check size={16} className={msg.type === 'success' ? 'text-emerald-600' : 'text-rose-600'} />
          <span>{msg.text}</span>
        </div>
      )}

      {/* Hero Header Section */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 mb-1">
              <GraduationCap size={20} className="shrink-0" />
              <span className="text-xs font-bold uppercase tracking-wider">Base de Datos Institucional</span>
            </div>
            <h2 className="text-xl font-bold text-slate-800">Cursos, Alumnos, Representantes y Docentes</h2>
            <p className="text-xs text-slate-500 mt-1">
              Gestione los paralelos, edite información de alumnos y representantes legales, y administre la nómina de docentes de la institución.
            </p>
          </div>
          
          <div className="flex items-center gap-2 shrink-0">
            {subTab === 'students-tutors' ? (
              <>
                {isCreator && (
                  <button
                    id="btn-show-add-course"
                    onClick={() => {
                      setEditingCourse(null);
                      setNewCourseName('');
                      setNewCourseTutor('');
                      setNewCourseRoom('');
                      setShowAddCourse(!showAddCourse);
                      setShowAddStudent(false);
                    }}
                    className="text-xs font-bold p-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FolderPlus size={14} />
                    <span>Nuevo Curso</span>
                  </button>
                )}
                <button
                  id="btn-show-add-student"
                  onClick={() => {
                    setShowAddStudent(!showAddStudent);
                    setShowAddCourse(false);
                    if (selectedCourseName !== 'all') {
                      setStudentGrade(selectedCourseName);
                    } else if (courses.length > 0) {
                      setStudentGrade(courses[0].name);
                    }
                  }}
                  className="text-xs font-bold p-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg border border-indigo-700 flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                >
                  <UserPlus size={14} />
                  <span>Ingresar Alumno & Tutor</span>
                </button>
              </>
            ) : isCreator ? (
              <button
                id="btn-show-add-teacher"
                onClick={() => {
                  setEditingTeacher(null);
                  setTeacherFormName('');
                  setTeacherFormEmail('');
                  setTeacherFormPhone('');
                  setTeacherFormSpecialty('Docente de Aula');
                  setTeacherFormStatus('Activo');
                  setTeacherFormCourses([]);
                  setShowAddTeacher(!showAddTeacher);
                }}
                className="text-xs font-bold p-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg border border-emerald-700 flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
              >
                <User size={14} />
                <span>Registrar Nuevo Docente</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* SubTab navigation link buttons */}
        <div className="flex items-center gap-1 bg-slate-50 border border-slate-150 rounded-lg p-1 mt-5">
          <button
            onClick={() => setSubTab('students-tutors')}
            className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-md font-bold text-xs transition-colors cursor-pointer ${
              subTab === 'students-tutors' 
                ? 'bg-white text-slate-800 shadow-xs' 
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users size={14} />
            <span>Alumnos y Representantes ({students.length})</span>
          </button>
          
          {isCreator ? (
            <>
              <button
                onClick={() => setSubTab('teachers')}
                className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-md font-bold text-xs transition-colors cursor-pointer ${
                  subTab === 'teachers' 
                    ? 'bg-white text-emerald-800 shadow-xs' 
                    : 'text-slate-500 hover:text-emerald-800'
                }`}
              >
                <Briefcase size={14} className={subTab === 'teachers' ? 'text-emerald-600' : ''} />
                <span>Nómina de Docentes ({teachers.length})</span>
              </button>
              <button
                onClick={() => setSubTab('subjects-levels')}
                className={`flex-1 flex items-center justify-center gap-2 p-2 rounded-md font-bold text-xs transition-colors cursor-pointer ${
                  subTab === 'subjects-levels' 
                    ? 'bg-white text-indigo-850 shadow-xs' 
                    : 'text-slate-500 hover:text-indigo-850'
                }`}
              >
                <BookOpen size={14} className={subTab === 'subjects-levels' ? 'text-indigo-600' : ''} />
                <span>Asignaturas y Niveles Académicos</span>
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => triggerToast('Módulo restringido: La Nómina de Docentes solo es accesible por el Creador desde "Acceso Privado".', 'error')}
                className="flex-1 flex items-center justify-center gap-1.5 p-2 rounded-md font-bold text-xs text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Acceso exclusivo del Creador"
              >
                <Lock size={13} className="text-amber-500" />
                <span>Nómina de Docentes</span>
                <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-mono font-normal">Privado</span>
              </button>
              <button
                onClick={() => triggerToast('Módulo restringido: Asignaturas y Niveles solo son accesibles por el Creador desde "Acceso Privado".', 'error')}
                className="flex-1 flex items-center justify-center gap-1.5 p-2 rounded-md font-bold text-xs text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Acceso exclusivo del Creador"
              >
                <Lock size={13} className="text-amber-500" />
                <span>Asignaturas y Niveles</span>
                <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-mono font-normal">Privado</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Forms Area */}
      {subTab === 'students-tutors' ? (
        <>
          {/* New/Edit Course Form */}
          {showAddCourse && (
            <form onSubmit={handleSaveCourse} className="bg-amber-50/45 border border-amber-250 rounded-xl p-5 space-y-4 animate-fadeIn text-left">
              <div className="flex items-center justify-between border-b border-amber-200/50 pb-2.5">
                <h3 className="font-bold text-xs text-amber-850 uppercase flex items-center gap-2">
                  <FolderPlus size={14} className="text-amber-600" />
                  <span>{editingCourse ? 'Editar y Actualizar Aula / Paralelo' : 'Registrar Nuevo Curso y Tutor General'}</span>
                </h3>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowAddCourse(false);
                    setEditingCourse(null);
                  }} 
                  className="text-[10px] text-amber-600 hover:underline font-bold"
                >
                  Cerrar
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Nombre del Curso / Paralelo *</label>
                  <input 
                    type="text" 
                    placeholder="Ej. 10mo Año de Básica - Paralelo B"
                    value={newCourseName}
                    onChange={e => setNewCourseName(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-700 font-medium font-sans"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Tutor Docente asignado *</label>
                  <select
                    value={newCourseTutor}
                    onChange={e => setNewCourseTutor(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-700"
                    required
                  >
                    <option value="">-- Seleccionar Docente --</option>
                    {teachers.map(t => (
                      <option key={t.id} value={t.name}>{t.name} ({t.specialty})</option>
                    ))}
                    <option value="Por Asignar">Por asignar de forma externa</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Aula / Espacio Físico *</label>
                  <input 
                    type="text" 
                    placeholder="Ej. Aula 102"
                    value={newCourseRoom}
                    onChange={e => setNewCourseRoom(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-700 font-sans"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Jornada Escolar / Sección *</label>
                  <select
                    value={newCourseSession}
                    onChange={e => setNewCourseSession(e.target.value as any)}
                    className="w-full p-2.5 bg-white border border-slate-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-700 cursor-pointer"
                    required
                  >
                    <option value="Matutina">Matutina (Mañana)</option>
                    <option value="Vespertina">Vespertina (Tarde)</option>
                    <option value="Nocturna">Nocturna (Noche)</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-between items-center pt-2">
                <div className="flex items-center gap-1.5 text-[10.5px] text-amber-700 font-medium">
                  <AlertCircle size={13} />
                  <span>Configure su aula, docente tutor, aula física y jornada antes de guardar los cambios en la base institucional.</span>
                </div>
                <div className="flex items-center gap-2">
                  {editingCourse && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setEditingCourse(null);
                        setShowAddCourse(false);
                      }}
                      className="p-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold border border-slate-250 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  )}
                  <button 
                    type="submit" 
                    className="p-2 px-5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    {editingCourse ? 'Actualizar Aula' : 'Guardar Curso / Aula'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* New Student & Tutor Form */}
          {showAddStudent && (
            <form onSubmit={handleRegisterStudent} className="bg-indigo-50/30 border border-indigo-200/50 rounded-xl p-5 space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-indigo-200/40 pb-2.5">
                <h3 className="font-bold text-xs text-indigo-900 uppercase flex items-center gap-2">
                  <UserPlus size={14} className="text-indigo-600" /> Matrícula Escolar: Ingresar Estudiante y Tutor Asignado
                </h3>
                <button 
                  type="button" 
                  onClick={() => setShowAddStudent(false)} 
                  className="text-[10px] text-indigo-600 hover:underline font-bold"
                >
                  Cerrar Formulario
                </button>
              </div>

              <div className="space-y-4">
                {/* Student Info */}
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase mb-2 select-none border-b border-slate-100 pb-1">1. Datos del Estudiante</div>
                  <div className="mb-4">
                    <PhotoUpload
                      currentPhotoUrl={studentPhoto}
                      onPhotoChange={setStudentPhoto}
                      label="Foto de Perfil del Estudiante"
                      sublabel="Sube o arrastra una fotografía formal para su carnet y ficha institucional"
                      defaultName={studentName || 'Estudiante'}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Nombre Completo del Estudiante *</label>
                      <input 
                        type="text" 
                        placeholder="Ej. Gabriel García Moreno"
                        value={studentName}
                        onChange={e => setStudentName(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 focus:border-indigo-400 focus:outline-none rounded-lg text-slate-700 font-sans"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1 flex items-center justify-between">
                        <span>Correo Institucional</span>
                        <span className="text-[9px] text-slate-400 font-normal italic lowercase">(opcional)</span>
                      </label>
                      <input 
                        type="email" 
                        placeholder="gabriel.garcia@colegio.edu.ec (Opcional)"
                        value={studentEmail}
                        onChange={e => setStudentEmail(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 focus:border-indigo-400 focus:outline-none rounded-lg text-slate-700 font-sans text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Asignar Curso / Paralelo *</label>
                      <select 
                        value={studentGrade}
                        onChange={e => setStudentGrade(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 focus:border-indigo-400 focus:outline-none rounded-lg text-slate-700 cursor-pointer"
                        required
                      >
                        <option value="">-- Seleccione un Curso --</option>
                        {displayedCourses.map(course => (
                          <option key={course.id} value={course.name}>{course.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Tutor Info */}
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase mb-2 select-none border-b border-slate-100 pb-1">2. Datos de Representación (Tutor Familiar)</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Nombre del Representante Legal *</label>
                      <input 
                        type="text" 
                        placeholder="Ej. Rosa Luz Moreno"
                        value={parentName}
                        onChange={e => setParentName(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 focus:border-indigo-400 focus:outline-none rounded-lg text-slate-700 font-sans"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1 flex items-center justify-between">
                        <span>Correo Electrónico (Notificaciones)</span>
                        <span className="text-[9px] text-slate-400 font-normal italic lowercase">(opcional)</span>
                      </label>
                      <input 
                        type="email" 
                        placeholder="rosa.moreno@gmail.com (Opcional)"
                        value={parentEmail}
                        onChange={e => setParentEmail(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 focus:border-indigo-400 focus:outline-none rounded-lg text-slate-700 font-sans text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Celular de Emergencia / WhatsApp *</label>
                      <input 
                        type="text" 
                        placeholder="+593 99 123 4567"
                        value={parentPhone}
                        onChange={e => setParentPhone(e.target.value)}
                        className="w-full p-2.5 bg-white border border-slate-200 focus:border-indigo-400 focus:outline-none rounded-lg text-slate-700 font-sans"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Special Needs Configuration (NEE) */}
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700 select-none">
                    <input 
                      type="checkbox" 
                      checked={isNee}
                      onChange={() => setIsNee(!isNee)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 w-4 h-4 cursor-pointer"
                    />
                    <span>¿Requiere Planificación de Adaptación Curricular Especial (NEE)?</span>
                  </label>

                  {isNee && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs animate-fadeIn">
                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Detalle del Diagnóstico Clínico / DECE</label>
                        <textarea 
                          placeholder="Ej. Diagnóstico de Dislexia, requiere evaluaciones adaptadas y simplificación de textos extensos."
                          value={neeDetail}
                          onChange={e => setNeeDetail(e.target.value)}
                          rows={3}
                          className="w-full p-2.5 bg-white border border-slate-200 focus:border-indigo-400 focus:outline-none rounded-lg text-slate-700 font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Adaptaciones metodológicas sugeridas (Uno por línea)</label>
                        <textarea 
                          placeholder="Evaluaciones orales conjuntas&#10;Disposición de 30% tiempo adicional&#10;Disposición preferencial al frente"
                          value={neeAccommodations}
                          onChange={e => setNeeAccommodations(e.target.value)}
                          rows={3}
                          className="w-full p-2.5 bg-white border border-slate-200 focus:border-indigo-400 focus:outline-none rounded-lg text-slate-700 font-sans"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-indigo-100 pt-3">
                <span className="text-[10px] text-slate-400 font-mono">ID será auto-generada por el servidor</span>
                <button 
                  type="submit" 
                  className="p-2.5 px-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Matricular Estudiante & Tutor
                </button>
              </div>
            </form>
          )}

          {/* EDIT STUDENT & TUTOR MODE */}
          {editingStudent && (
            <form onSubmit={handleUpdateStudentAction} className="bg-amber-50/50 border border-amber-300 rounded-xl p-5 space-y-4 animate-fadeIn relative">
              <div className="flex items-center justify-between border-b border-amber-200 pb-2.5">
                <h3 className="font-bold text-xs text-amber-900 uppercase flex items-center gap-2">
                  <Edit2 size={14} className="text-amber-600" /> Editar Datos de Estudiante y Representante Legal
                </h3>
                <button 
                  type="button" 
                  onClick={() => setEditingStudent(null)} 
                  className="text-xs text-amber-700 hover:text-amber-900 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <X size={14} /> Cancelar
                </button>
              </div>

              <div className="space-y-4">
                {/* Student */}
                <div>
                  <div className="text-[11px] font-bold text-amber-800 uppercase mb-2 select-none border-b border-amber-100 pb-1">1. Datos Personales del Estudiante</div>
                  <div className="mb-4">
                    <PhotoUpload
                      currentPhotoUrl={editingStudent.photoUrl}
                      onPhotoChange={photo => setEditingStudent({ ...editingStudent, photoUrl: photo })}
                      label="Foto de Perfil del Estudiante"
                      sublabel="Haga clic o arrastre una imagen para actualizar la fotografía"
                      defaultName={editingStudent.name}
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div>
                      <label className="block text-[10px] text-slate-600 uppercase font-semibold mb-1">Nombre Completo *</label>
                      <input 
                        type="text" 
                        value={editingStudent.name}
                        onChange={e => setEditingStudent({ ...editingStudent, name: e.target.value })}
                        className="w-full p-2.5 bg-white border border-amber-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-800 font-sans font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-600 uppercase font-semibold mb-1 flex items-center justify-between">
                        <span>Correo Institucional</span>
                        <span className="text-[9px] text-slate-400 font-normal italic lowercase">(opcional)</span>
                      </label>
                      <input 
                        type="email" 
                        value={editingStudent.email || ''}
                        onChange={e => setEditingStudent({ ...editingStudent, email: e.target.value })}
                        placeholder="estudiante@colegio.edu.ec (Opcional)"
                        className="w-full p-2.5 bg-white border border-amber-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-800 font-sans text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-600 uppercase font-semibold mb-1">Curso / Paralelo *</label>
                      <select 
                        value={editingStudent.grade}
                        onChange={e => setEditingStudent({ ...editingStudent, grade: e.target.value })}
                        className="w-full p-2.5 bg-white border border-amber-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-800 cursor-pointer"
                        required
                      >
                        {displayedCourses.map(course => (
                          <option key={course.id} value={course.name}>{course.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Parent/Tutor */}
                <div>
                  <div className="text-[11px] font-bold text-amber-800 uppercase mb-2 select-none border-b border-amber-100 pb-1">2. Datos de Representación (Tutor Familiar)</div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
                    <div>
                      <label className="block text-[10px] text-slate-600 uppercase font-semibold mb-1">Nombre del Representante *</label>
                      <input 
                        type="text" 
                        value={editingStudent.parentName}
                        onChange={e => setEditingStudent({ ...editingStudent, parentName: e.target.value })}
                        className="w-full p-2.5 bg-white border border-amber-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-800 font-sans font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-600 uppercase font-semibold mb-1 flex items-center justify-between">
                        <span>Correo del Representante (Contacto)</span>
                        <span className="text-[9px] text-slate-400 font-normal italic lowercase">(opcional)</span>
                      </label>
                      <input 
                        type="email" 
                        value={editingStudent.parentEmail || ''}
                        onChange={e => setEditingStudent({ ...editingStudent, parentEmail: e.target.value })}
                        placeholder="contacto@correo.com (Opcional)"
                        className="w-full p-2.5 bg-white border border-amber-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-800 font-sans text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-600 uppercase font-semibold mb-1">Teléfono / WhatsApp *</label>
                      <input 
                        type="text" 
                        value={editingStudent.parentPhone || ''}
                        onChange={e => setEditingStudent({ ...editingStudent, parentPhone: e.target.value })}
                        className="w-full p-2.5 bg-white border border-amber-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-800 font-sans"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-600 uppercase font-semibold mb-1">Clave de Acceso Tutor *</label>
                      <input 
                        type="text" 
                        value={editingStudent.accessCode || ''}
                        onChange={e => setEditingStudent({ ...editingStudent, accessCode: e.target.value })}
                        className="w-full p-2.5 bg-white border border-amber-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-800 font-mono font-bold"
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* NEE adaptability */}
                <div className="p-3.5 bg-amber-100/30 border border-amber-200 rounded-lg space-y-3 text-xs text-left">
                  <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-700 select-none">
                    <input 
                      type="checkbox" 
                      id="edit-student-nee-checkbox"
                      checked={editingStudent.needsSpecialAttention || false}
                      onChange={e => setEditingStudent({ 
                        ...editingStudent, 
                        needsSpecialAttention: e.target.checked,
                        specialNeedsDetail: e.target.checked ? (editingStudent.specialNeedsDetail || '') : undefined,
                        accommodations: e.target.checked ? (editingStudent.accommodations || []) : undefined
                      })}
                      className="rounded text-amber-600 focus:ring-amber-500 border-amber-300 w-4 h-4 cursor-pointer"
                    />
                    <span>¿Requiere Planificación de Adaptación Curricular Especial (NEE)?</span>
                  </label>

                  {editingStudent.needsSpecialAttention && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs animate-fadeIn">
                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Detalle del Diagnóstico Clínico / DECE</label>
                        <textarea 
                          placeholder="Ej. Diagnóstico de Dislexia, requiere evaluaciones adaptadas..."
                          value={editingStudent.specialNeedsDetail || ''}
                          onChange={e => setEditingStudent({ ...editingStudent, specialNeedsDetail: e.target.value })}
                          rows={3}
                          className="w-full p-2 bg-white border border-amber-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-800 font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-slate-500 uppercase font-semibold mb-1">Adaptaciones metodológicas sugeridas (Uno por línea)</label>
                        <textarea 
                          placeholder="Fórmula de evaluación adaptada..."
                          value={editingStudent.accommodations ? editingStudent.accommodations.join('\n') : ''}
                          onChange={e => setEditingStudent({ ...editingStudent, accommodations: e.target.value.split('\n') })}
                          rows={3}
                          className="w-full p-2 bg-white border border-amber-200 focus:border-amber-400 focus:outline-none rounded-lg text-slate-800 font-sans"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-amber-250">
                <button 
                  type="button" 
                  onClick={() => setEditingStudent(null)} 
                  className="p-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-650 rounded-lg text-xs font-bold border border-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="p-2 px-5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold border border-amber-600 shadow-sm cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          )}

          {/* Courses Summary Cards Header */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {displayedCourses.map(course => {
              const studentCount = students.filter(s => s.grade === course.name).length;
              const neeCount = students.filter(s => s.grade === course.name && s.needsSpecialAttention).length;
              const isSelected = selectedCourseName === course.name;

              return (
                <div 
                  key={course.id}
                  onClick={() => setSelectedCourseName(isSelected ? 'all' : course.name)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected 
                      ? 'bg-indigo-50/70 border-indigo-400 shadow-sm ring-1 ring-indigo-400' 
                      : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-start justify-between">
                      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">{course.room} ({course.session})</span>
                      <div className="flex items-center gap-1.5 animate-fadeIn" onClick={(e) => e.stopPropagation()}>
                        {neeCount > 0 && (
                          <span className="bg-amber-100 text-amber-800 border border-amber-200 font-bold text-[8px] px-1.5 py-0.5 rounded">
                            {neeCount} NEE
                          </span>
                        )}
                        {isCreator && (
                          <>
                            <button
                              id={`btn-edit-course-${course.id}`}
                              onClick={() => startEditCourse(course)}
                              className="p-1 hover:bg-slate-150 text-slate-450 hover:text-indigo-600 rounded transition-colors cursor-pointer"
                              title="Editar Aula"
                            >
                              <Edit2 size={11} />
                            </button>
                            <button
                              id={`btn-delete-course-${course.id}`}
                              onClick={() => handleDeleteCourseAction(course.id, course.name)}
                              className="p-1 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                              title="Eliminar Aula"
                            >
                              <Trash2 size={11} />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    <h4 className="font-bold text-sm text-slate-800 leading-tight">{course.name}</h4>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-4">
                    <div className="flex items-center gap-1">
                      <Users size={12} className="text-slate-400" />
                      <span className="text-xs text-slate-550 font-bold">{studentCount} Alumnos</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-slate-400 font-sans">Docente Tutor</p>
                      <p className="text-xs font-bold text-slate-700 leading-none">{course.tutorDocente}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Student Grid Database View */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs text-left">
            <div className="p-4 bg-slate-50 border-b border-slate-150 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-800 font-sans">Filtrar Curso:</span>
                <select 
                  value={selectedCourseName}
                  onChange={e => setSelectedCourseName(e.target.value)}
                  disabled={!!loggedCourse}
                  className="p-1 px-2.5 bg-white border border-slate-200 rounded-md text-slate-700 font-bold cursor-pointer font-sans disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {!loggedCourse && <option value="all">-- Todos los Cursos ({students.length} alumnos) --</option>}
                  {displayedCourses.map(c => (
                    <option key={c.id} value={c.name}>{c.name}</option>
                  ))}
                </select>

                <div className="flex flex-wrap items-center gap-1.5 sm:ml-2">
                  <button
                    onClick={handleExportAllExcel}
                    className="flex items-center gap-1.5 p-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold rounded-md transition-colors cursor-pointer"
                    title="Generar archivo Excel completo con una pestaña para cada curso"
                  >
                    <FileSpreadsheet size={13} />
                    <span>Excel Completo (Todos los Cursos) 📊</span>
                  </button>

                  {selectedCourseName !== 'all' && (
                    <button
                      onClick={handleExportCurrentExcel}
                      className="flex items-center gap-1.5 p-1 px-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 font-medium rounded-md transition-colors cursor-pointer"
                      title={`Generar archivo Excel estructurado para ${selectedCourseName}`}
                    >
                      <FileSpreadsheet size={13} className="text-emerald-700" />
                      <span>Excel Curso Seleccionado 📥</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="relative shrink-0 w-full lg:w-64">
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Buscar por Nombre o Tutor..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="w-full p-2 pl-9 bg-white border border-slate-200 focus:outline-none focus:border-slate-350 rounded-lg text-xs font-sans"
                />
              </div>
            </div>

            {/* List */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/60 text-slate-500 font-bold border-b border-slate-200">
                    <th className="p-3.5 pl-5">Estudiante</th>
                    <th className="p-3.5">Curso / Paralelo</th>
                    <th className="p-3.5">Contacto Estudiantil</th>
                    <th className="p-3.5">Representante (Tutor)</th>
                    <th className="p-3.5">Canales del Tutor</th>
                    <th className="p-3.5 text-center">Plan Especial NEE</th>
                    <th className="p-3.5 text-center pr-5">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-10 text-center text-slate-400">
                        <AlertCircle size={24} className="mx-auto mb-2 text-slate-300" />
                        <span>No se encontraron estudiantes para la selección actual.</span>
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map(student => (
                      <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3.5 pl-5">
                          <div className="flex items-center gap-3">
                            <img 
                              src={student.photoUrl} 
                              alt={student.name} 
                              className="w-9 h-9 rounded-full object-cover border border-slate-200"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <p className="font-bold text-slate-850 leading-tight">{student.name}</p>
                              <p className="text-[10px] text-slate-400 font-mono">ID: {student.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <span className="p-1 px-2.5 bg-slate-100 rounded-full font-bold text-[10.5px] text-slate-650 font-sans">
                            {student.grade}
                          </span>
                        </td>
                        <td className="p-3.5 font-mono text-[11px] text-slate-550">
                          <div className="flex items-center gap-1">
                            <Mail size={12} className="text-slate-350" />
                            <span>{student.email}</span>
                          </div>
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-1.5">
                            <UserCheck size={13} className="text-indigo-500" />
                            <span className="font-bold text-slate-800">{student.parentName}</span>
                          </div>
                          <div className="mt-1 flex items-center gap-1">
                            <span className="text-[9px] text-slate-400 font-sans">Clave:</span>
                            <span className="font-mono text-[10px] bg-indigo-50 text-indigo-700 px-1 border border-indigo-100/60 rounded font-bold">{student.accessCode || '—'}</span>
                          </div>
                        </td>
                        <td className="p-3.5 space-y-0.5">
                          <div className="flex items-center gap-1 font-mono text-[10.5px]">
                            <Mail size={11} className="text-slate-400 shrink-0" />
                            <span className="text-slate-550 truncate max-w-[150px]">{student.parentEmail}</span>
                          </div>
                          <div className="flex items-center gap-1 font-mono text-[11px]">
                            <Phone size={11} className="text-slate-400 shrink-0" />
                            <span className="text-slate-600">{student.parentPhone}</span>
                          </div>
                        </td>
                        <td className="p-3.5 text-center">
                          {student.needsSpecialAttention ? (
                            <div className="inline-flex flex-col items-center">
                              <span className="bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[9px] px-2 py-0.5 rounded-md uppercase">
                                ACTIVO
                              </span>
                              <span className="text-[8px] text-slate-400 mt-0.5 block truncate max-w-[120px]" title={student.specialNeedsDetail}>
                                {student.specialNeedsDetail || 'Ver detalle'}
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-350 text-[10px] font-bold">—</span>
                          )}
                        </td>
                        <td className="p-3.5 text-center pr-5">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setEditingStudent(student)}
                              className="p-1.5 hover:bg-indigo-50 hover:text-indigo-600 rounded-md transition-colors text-slate-450 cursor-pointer"
                              title="Editar Estudiante y Tutor de Familia"
                            >
                              <Edit2 size={13} />
                            </button>
                            <button
                              onClick={() => setStudentToDelete(student)}
                              className="p-1.5 hover:bg-rose-50 hover:text-rose-600 rounded-md transition-colors text-slate-400 cursor-pointer"
                              title="Eliminar registro"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-3 bg-slate-50/50 border-t border-slate-200 text-[10px] text-slate-400 font-mono uppercase tracking-wider flex justify-between items-center px-5">
              <span>Base de datos segura local (E2EE/Offline Ready)</span>
              <span>Mostrando {filteredStudents.length} de {students.length} alumnos</span>
            </div>
          </div>
        </>
      ) : subTab === 'teachers' ? (
        /* DOCENTES TAB (NÓMINA DE PROFESORES) */
        <div className="space-y-6">
          
          {/* Add/Edit Teacher Form Accordion */}
          {showAddTeacher && (
            <form onSubmit={handleSaveTeacher} className="bg-emerald-50/40 border border-emerald-250 rounded-xl p-5 space-y-4 animate-fadeIn text-left text-xs">
              <div className="flex items-center justify-between border-b border-emerald-205 pb-2.5">
                <h3 className="font-bold text-xs text-emerald-900 uppercase flex items-center gap-2">
                  {editingTeacher ? <Edit2 size={14} className="text-emerald-700" /> : <UserPlus size={14} className="text-emerald-700" />}
                  <span>{editingTeacher ? `Modificar Docente: ${editingTeacher.name}` : 'Registrar Nuevo Miembro Docente'}</span>
                </h3>
                <button 
                  type="button" 
                  onClick={() => setShowAddTeacher(false)} 
                  className="text-xs text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1 cursor-pointer"
                >
                  <X size={14} /> Cancelar
                </button>
              </div>

              <div className="mb-2">
                <PhotoUpload
                  currentPhotoUrl={teacherFormPhoto}
                  onPhotoChange={setTeacherFormPhoto}
                  label="Foto de Perfil del Docente"
                  sublabel="Suba o arrastre una imagen formal para el registro del cuerpo docente"
                  defaultName={teacherFormName || 'Docente'}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] text-slate-550 uppercase font-semibold mb-1">Nombre Completo del Profesor (Docente) *</label>
                  <input 
                    type="text" 
                    placeholder="Ej. Dr. Benjamín Carrión"
                    value={teacherFormName}
                    onChange={e => setTeacherFormName(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 focus:border-emerald-500 focus:outline-none rounded-lg text-slate-800 font-sans"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-550 uppercase font-semibold mb-1 flex items-center justify-between">
                    <span>Correo Institucional</span>
                    <span className="text-[9px] text-slate-400 font-normal italic lowercase">(opcional)</span>
                  </label>
                  <input 
                    type="email" 
                    placeholder="docente@colegio.edu.ec (Opcional)"
                    value={teacherFormEmail}
                    onChange={e => setTeacherFormEmail(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 focus:border-emerald-500 focus:outline-none rounded-lg text-slate-800 font-sans text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-550 uppercase font-semibold mb-1">Celular de Contacto / Oficina *</label>
                  <input 
                    type="text" 
                    placeholder="+593 98 123 9999"
                    value={teacherFormPhone}
                    onChange={e => setTeacherFormPhone(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 focus:border-emerald-500 focus:outline-none rounded-lg text-slate-800 font-sans"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
                <div>
                  <label className="block text-[10px] text-slate-550 uppercase font-semibold mb-1">Asignatura Principal / Especialidad *</label>
                  <select 
                    value={teacherFormSpecialty}
                    onChange={e => setTeacherFormSpecialty(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 focus:border-emerald-500 focus:outline-none rounded-lg text-slate-800 cursor-pointer"
                    required
                  >
                    <option value="Docente de Aula">Docente de Aula</option>
                    {SUBJECTS.map((subj, idx) => (
                      <option key={idx} value={subj}>{subj}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-550 uppercase font-semibold mb-1">Estado Administrativo *</label>
                  <select 
                    value={teacherFormStatus}
                    onChange={e => setTeacherFormStatus(e.target.value as any)}
                    className="w-full p-2.5 bg-white border border-slate-200 focus:border-emerald-500 focus:outline-none rounded-lg text-slate-800 cursor-pointer font-bold"
                    required
                  >
                    <option value="Activo" className="text-emerald-700">Activo (En funciones)</option>
                    <option value="Licencia" className="text-amber-700">De Licencia formativa/médica</option>
                    <option value="Inactivo" className="text-rose-700">Inactivo / Pasivo</option>
                  </select>
                </div>
              </div>

              {/* Docente Tutor Assignment - Connect with Docente Tutor Database */}
              <div className="bg-amber-50/70 border border-amber-250 p-3.5 rounded-lg mt-3 text-left">
                <div className="flex items-center justify-between border-b border-amber-200/80 pb-1.5 mb-2">
                  <p className="font-bold text-[10px] text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Key size={13} className="text-amber-700" />
                    <span>3. Docente Tutor Oficial (Base de Datos de Tutores y Credenciales)</span>
                  </p>
                  <span className="text-[9px] text-amber-800 bg-amber-100/90 border border-amber-300 font-bold px-2 py-0.5 rounded-full">
                    Sincronización Automática
                  </span>
                </div>
                <div className="space-y-2">
                  <div>
                    <label className="block text-[10px] text-amber-950 font-bold mb-1">
                      ¿Es Docente Tutor de algún curso o paralelo oficial?
                    </label>
                    <select
                      value={teacherFormTutorCourse}
                      onChange={e => {
                        const val = e.target.value;
                        setTeacherFormTutorCourse(val);
                        if (val && !teacherFormCourses.includes(val)) {
                          setTeacherFormCourses(prev => [...prev, val]);
                        }
                      }}
                      className="w-full p-2.5 bg-white border border-amber-300 focus:border-amber-600 focus:outline-none rounded-lg text-slate-850 font-bold cursor-pointer"
                    >
                      <option value="">-- Ninguno (Docente de Asignatura / Especialista) --</option>
                      {courses.map(c => (
                        <option key={c.id} value={c.name}>
                          {c.name} {c.tutorDocente && c.tutorDocente !== 'Por Asignar' ? `(Tutor actual: ${c.tutorDocente})` : '(Sin tutor)'}
                        </option>
                      ))}
                    </select>
                  </div>
                  <p className="text-[10px] text-amber-800/90 leading-tight">
                    💡 Al designar a este docente como Tutor de un curso, se actualizará el titular en la nómina de cursos y se registrará o vinculará automáticamente en la <strong>Base de Datos de Claves de Acceso de Docente Tutor</strong>.
                  </p>
                </div>
              </div>

              {/* Course Assignment checklist */}
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-lg mt-3 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-1.5 mb-2">
                  <p className="font-bold text-[10px] text-slate-600 uppercase tracking-wider select-none">
                    4. Asignación de Cursos / Paralelos que Enseña ({teacherFormCourses.length} de {courses.length} seleccionados)
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSelectAllCoursesForTeacher}
                      className="text-[10px] bg-slate-200 hover:bg-slate-300 text-slate-700 px-2 py-0.5 rounded font-bold transition-colors cursor-pointer"
                    >
                      Seleccionar Todos
                    </button>
                    <button
                      type="button"
                      onClick={handleDeselectAllCoursesForTeacher}
                      className="text-[10px] bg-rose-50 hover:bg-rose-100 text-rose-700 px-2 py-0.5 rounded font-bold border border-rose-200 transition-colors cursor-pointer"
                    >
                      Eliminar / Desmarcar Todos
                    </button>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2 mt-2.5">
                  {courses.map(c => {
                    const isAssigned = teacherFormCourses.includes(c.name);
                    const isTutorCourse = teacherFormTutorCourse === c.name;

                    return (
                      <div 
                        key={c.id}
                        onClick={() => handleToggleCourseForTeacher(c.name)}
                        className={`p-2 px-3 rounded-lg border font-sans font-bold text-xs cursor-pointer select-none transition-all flex items-center gap-2 ${
                          isAssigned 
                            ? isTutorCourse
                              ? 'bg-amber-50 border-amber-400 text-amber-900 shadow-xs ring-1 ring-amber-300'
                              : 'bg-emerald-50 border-emerald-400 text-emerald-800 shadow-xs' 
                            : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center text-[10px] ${
                          isAssigned 
                            ? isTutorCourse ? 'bg-amber-600 border-amber-600 text-white' : 'bg-emerald-600 border-emerald-600 text-white' 
                            : 'border-slate-300'
                        }`}>
                          {isAssigned && '✓'}
                        </div>
                        <span className="truncate max-w-[220px]">{c.name}</span>
                        {isTutorCourse && (
                          <span className="text-[8.5px] bg-amber-200/80 text-amber-900 font-extrabold px-1.5 py-0.2 rounded uppercase">
                            Tutor
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3.5 border-t border-emerald-200">
                <button 
                  type="button" 
                  onClick={() => setShowAddTeacher(false)} 
                  className="p-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-bold border border-slate-100 cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="p-2.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold border border-emerald-600 shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Check size={14} />
                  <span>{editingTeacher ? 'Aplicar Cambios y Sincronizar' : 'Registrar Docente'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Teacher visual Cards list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            {teachers.map(teacher => {
              const statusColors = teacher.status === 'Activo' 
                ? 'bg-emerald-50 text-emerald-700 border-emerald-250' 
                : teacher.status === 'Licencia' 
                  ? 'bg-amber-50 text-amber-700 border-amber-250' 
                  : 'bg-rose-50 text-rose-700 border-rose-250';

              // Check if teacher is tutor of any course
              const tutorCourses = courses.filter(c => c.tutorDocente.trim().toLowerCase() === teacher.name.trim().toLowerCase());

              return (
                <div key={teacher.id} className="bg-white rounded-xl border border-slate-200 p-4 shrink-0 flex flex-col justify-between hover:shadow-xs transition-shadow">
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex gap-3 items-center">
                      {teacher.photoUrl ? (
                        <img 
                          src={teacher.photoUrl} 
                          alt={teacher.name} 
                          className="w-11 h-11 rounded-full object-cover border-2 border-emerald-200 shadow-xs shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-11 h-11 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center text-emerald-650 font-black relative shadow-xs shrink-0 text-base">
                          👨‍🏫
                        </div>
                      )}
                      <div>
                        <h4 className="font-bold text-sm text-slate-850 leading-tight flex items-center gap-1.5">
                          <span>{teacher.name}</span>
                        </h4>
                        <p className="text-[10px] text-zinc-400 font-mono mt-0.5">ID: {teacher.id} • Especialidad: <strong className="text-zinc-650">{teacher.specialty}</strong></p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className={`p-1 px-2 text-[9px] font-bold rounded-md ${statusColors} border shrink-0`}>
                        {teacher.status || 'Activo'}
                      </span>
                    </div>
                  </div>

                  {/* Tutor role highlight banner if assigned as tutor */}
                  {tutorCourses.length > 0 && (
                    <div className="mt-2.5 bg-amber-50 border border-amber-200 rounded-lg p-2 flex items-center gap-2 text-xs font-bold text-amber-900">
                      <Key size={13} className="text-amber-600 shrink-0" />
                      <div className="truncate">
                        <span className="text-[10px] uppercase tracking-wider text-amber-700 block font-extrabold">Docente Tutor Oficial:</span>
                        <span className="text-slate-850 text-[11px] font-black">{tutorCourses.map(c => c.name).join(', ')}</span>
                      </div>
                    </div>
                  )}

                  <div className="py-3 text-xs font-medium space-y-1 text-slate-600 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <Mail size={12} className="text-slate-400 shrink-0" />
                      <span className="font-mono text-[11px] text-slate-700">{teacher.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={12} className="text-slate-400 shrink-0" />
                      <span className="font-mono text-[11px] text-slate-700">{teacher.phone}</span>
                    </div>
                  </div>

                  {/* Course assignment tags with inline delete buttons */}
                  <div className="py-2.5">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">
                        Cursos / Asignaturas a cargo ({teacher.assignedCourses?.length || 0}):
                      </span>
                      {teacher.assignedCourses && teacher.assignedCourses.length > 0 && (
                        <button
                          type="button"
                          onClick={() => handleClearAllAssignedCourses(teacher.id, teacher.name)}
                          className="text-[9px] text-rose-600 hover:text-rose-700 font-bold hover:underline cursor-pointer flex items-center gap-0.5"
                          title="Eliminar todos los cursos asignados a este docente"
                        >
                          <Trash2 size={10} />
                          <span>Desasignar todos</span>
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {teacher.assignedCourses && teacher.assignedCourses.length > 0 ? (
                        teacher.assignedCourses.map((c, i) => (
                          <span 
                            key={i} 
                            className="group inline-flex items-center gap-1.5 bg-indigo-50/90 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 rounded-md py-0.5 pl-2 pr-1 font-sans font-bold text-[9.5px] tracking-tight transition-all shadow-2xs"
                          >
                            <span>{c}</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemoveAssignedCourseFromTeacher(teacher.id, teacher.name, c);
                              }}
                              className="text-indigo-400 hover:text-rose-600 hover:bg-rose-100 rounded p-0.5 transition-colors cursor-pointer"
                              title={`Eliminar curso "${c}" asignado`}
                            >
                              <X size={11} />
                            </button>
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-slate-400 italic">No tiene cursos asignados en la matriz curricular actual.</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-3 mt-1 text-xs">
                    <button
                      onClick={() => startEditTeacher(teacher)}
                      className="p-1 px-3 hover:bg-slate-100 text-slate-650 border border-slate-200 rounded-md font-bold transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 size={11} />
                      <span>Modificar Ficha & Cursos</span>
                    </button>
                    <button
                      onClick={() => handleDeleteTeacher(teacher.id, teacher.name)}
                      className="p-1 px-2.5 hover:bg-rose-50 text-rose-600 rounded-md transition-colors cursor-pointer"
                      title="Quitar docente de la nómina"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Find and Summary panel */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs text-left">
            <div className="p-4 bg-slate-50 border-b border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <span className="font-bold text-slate-800">Filtrado Rápido Especialidad / Búsqueda:</span>
              <div className="relative shrink-0 w-full sm:w-80">
                <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Buscar docente o especialización (Matemáticas, Inglés...)"
                  value={teacherSearchTerm}
                  onChange={e => setTeacherSearchTerm(e.target.value)}
                  className="w-full p-2 pl-9 bg-white border border-slate-200 focus:outline-none focus:border-slate-350 rounded-lg text-xs font-sans"
                />
              </div>
            </div>

            {/* List */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-100/60 text-slate-500 font-bold border-b border-slate-200">
                    <th className="p-3.5 pl-5">Docente</th>
                    <th className="p-3.5">Especialidad</th>
                    <th className="p-3.5">Contacto de Oficialía</th>
                    <th className="p-3.5">Estado</th>
                    <th className="p-3.5">Cursos Asignados</th>
                    <th className="p-3.5 text-right pr-5">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredTeachers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-10 text-center text-slate-400">
                        <AlertCircle size={24} className="mx-auto mb-2 text-slate-300" />
                        <span>No se encontraron profesores registrados con esta búsqueda.</span>
                      </td>
                    </tr>
                  ) : (
                    filteredTeachers.map(teacher => (
                      <tr key={teacher.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-3.5 pl-5 font-bold text-slate-900">
                          <div className="flex items-center gap-2.5">
                            {teacher.photoUrl ? (
                              <img 
                                src={teacher.photoUrl} 
                                alt={teacher.name}
                                className="w-8 h-8 rounded-full object-cover border border-emerald-200 shadow-2xs shrink-0"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-emerald-100/70 border border-emerald-200 flex items-center justify-center text-xs font-bold text-emerald-800 shrink-0">
                                {teacher.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
                              </div>
                            )}
                            <span>{teacher.name}</span>
                          </div>
                        </td>
                        <td className="p-3.5 font-bold text-emerald-800">{teacher.specialty}</td>
                        <td className="p-3.5 font-mono text-[11px] text-slate-550">{teacher.email} • {teacher.phone}</td>
                        <td className="p-3.5">
                          <span className={`text-[10px] font-bold ${
                            teacher.status === 'Activo' 
                              ? 'text-emerald-700' 
                              : teacher.status === 'Licencia' 
                                ? 'text-amber-700' 
                                : 'text-rose-750'
                          }`}>
                            ● {teacher.status || 'Activo'}
                          </span>
                        </td>
                        <td className="p-3.5 text-slate-500 font-bold">
                          {teacher.assignedCourses ? teacher.assignedCourses.length : 0} paralelos
                        </td>
                        <td className="p-3.5 text-right pr-5">
                          <button
                            onClick={() => startEditTeacher(teacher)}
                            className="text-indigo-600 hover:underline font-bold"
                          >
                            Modificar
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            <div className="p-3 bg-slate-50/50 border-t border-slate-200 text-[10px] text-slate-400 font-mono uppercase tracking-wider flex justify-between items-center px-5">
              <span>Nómina General Colegial Auditada - {teachers.filter(t => t.status === 'Activo').length} Docentes Activos</span>
              <span>Total de registros: {teachers.length} docentes</span>
            </div>
          </div>

        </div>
      ) : (
        /* ASIGNATURAS Y NIVELES ACADÉMICOS TAB */
        <div className="space-y-6 animate-fadeIn">
          {/* Header */}
          <div className="bg-indigo-50/50 border border-indigo-200 rounded-xl p-5 text-left text-xs">
            <h3 className="font-bold text-sm text-indigo-900 mb-1 flex items-center gap-2">
              <BookOpen size={16} className="text-indigo-700" />
              <span>Gestión de Asignaturas y Coordinadores de Nivel Académico</span>
            </h3>
            <p className="text-slate-600 leading-relaxed font-medium">
              A continuación puede definir y expandir la malla curricular dividida por niveles: 
              <strong className="text-indigo-900"> Elemental (2do a 4to EGB)</strong>, 
              <strong className="text-indigo-900"> Media (5to a 7mo EGB)</strong>, 
              <strong className="text-indigo-900"> Superior (8vo a 10mo EGB)</strong> y 
              <strong className="text-indigo-900"> Bachillerato (1ero a 3ero BGU)</strong>. 
              Configure los tutores generales de grado y asigne profesores especialistas a las materias de cada paralelo.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Left sidebar: level picker */}
            <div className="space-y-3 text-left">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">
                Nivel de Enseñanza
              </div>
              {(['Elemental', 'Media', 'Superior', 'Bachillerato'] as EducationalLevel[]).map(lvl => (
                <button
                  key={lvl}
                  onClick={() => {
                    setSelectedLevel(lvl);
                    setNewSubjectInput('');
                  }}
                  className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left font-bold transition-all cursor-pointer ${
                    selectedLevel === lvl 
                      ? 'bg-indigo-600 border-indigo-700 text-white shadow-md shadow-indigo-100'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <GraduationCap size={16} className={selectedLevel === lvl ? 'text-indigo-100' : 'text-slate-400'} />
                    <div className="text-left">
                      <span className="text-xs font-sans leading-none block">{lvl}</span>
                      <span className={`text-[9px] font-mono leading-none mt-1 block ${selectedLevel === lvl ? 'text-indigo-200' : 'text-slate-400'}`}>
                        {lvl === 'Elemental' ? '2do a 4to EGB' : lvl === 'Media' ? '5to a 7mo EGB' : lvl === 'Superior' ? '8vo a 10mo EGB' : '1ero a 3ero BGU'}
                      </span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold ${selectedLevel === lvl ? 'bg-indigo-500/50 text-white' : 'bg-slate-100 text-slate-500'}`}>
                    {levelSubjects[lvl]?.length || 0} Mat.
                  </span>
                </button>
              ))}
            </div>

            {/* Middle: subjects list for selected level */}
            <div className="lg:col-span-3 space-y-6">
              {/* Subjects in current level */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-150 pb-4 mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Malla Curricular: Nivel {selectedLevel}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Asignaturas de educación obligatoria y optativas del nivel.</p>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      placeholder="Nueva asignatura..."
                      value={newSubjectInput}
                      onChange={e => setNewSubjectInput(e.target.value)}
                      className="p-2 px-3 border border-slate-200 focus:outline-none focus:border-indigo-500 rounded-lg text-xs"
                    />
                    <button
                      onClick={() => handleAddSubjectToLevel(selectedLevel, newSubjectInput)}
                      className="p-2 px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Plus size={14} />
                      <span>Agregar</span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {levelSubjects[selectedLevel]?.map(subject => (
                    <div 
                      key={subject}
                      className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg py-1.5 pl-3 pr-2 font-bold text-slate-700 text-xs"
                    >
                      <span>{subject}</span>
                      <button
                        onClick={() => handleDeleteSubjectFromLevel(selectedLevel, subject)}
                        className="p-0.5 text-slate-400 hover:text-rose-600 rounded-md transition-colors"
                        title="Quitar de la malla curricular"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                  {levelSubjects[selectedLevel]?.length === 0 && (
                    <div className="w-full text-center py-6 text-slate-400 text-xs font-medium">
                      No hay asignaturas en este nivel. Agregue una arriba.
                    </div>
                  )}
                </div>
              </div>

              {/* Tutors and Teacher Assignments for each course/grade in this level */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 text-left space-y-5">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">Cursos & Paralelos Asociados al Nivel</h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Asigne el Tutor de Grado y configure los docentes especialistas de cada asignatura.</p>
                </div>

                <div className="space-y-4">
                  {courses
                    .filter(course => getLevelFromGrade(course.name) === selectedLevel)
                    .map(course => (
                      <div 
                        key={course.id} 
                        className="border border-slate-200/80 hover:border-indigo-150 rounded-xl p-4 space-y-3.5 transition-all bg-slate-50/20"
                      >
                        {/* Course Title and Grade Tutor Selection */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
                            <h4 className="font-bold text-slate-800 text-xs">{course.name}</h4>
                          </div>

                          <div className="flex items-center gap-2 text-xs font-sans">
                            <span className="text-slate-550 font-semibold">Tutor de Grado:</span>
                            <select
                              value={course.tutorDocente}
                              onChange={e => handleUpdateCourseTutor(course.id, e.target.value)}
                              className="p-1 px-2.5 bg-white border border-slate-200 rounded-lg text-slate-800 font-bold focus:outline-none focus:border-indigo-500"
                            >
                              <option value="">-- Sin tutor asignado --</option>
                              {teachers.map(t => (
                                <option key={t.id} value={t.name}>{t.name} ({t.specialty})</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Subjects details and assigned teachers list for this grade */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 text-[11px]">
                          {levelSubjects[selectedLevel]?.map(subject => {
                            const currentTeacher = gradeSubjectTeachers[`${course.name} - ${subject}`] || '';
                            return (
                              <div 
                                key={subject} 
                                className="bg-white border border-slate-150 rounded-lg p-2 flex flex-col justify-between gap-1.5 shadow-2xs hover:shadow-xs transition-all"
                              >
                                <div className="flex justify-between items-start gap-1">
                                  <span className="font-bold text-slate-750 line-clamp-1">{subject}</span>
                                  {currentTeacher ? (
                                    <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1 rounded uppercase shrink-0">
                                      Asignado
                                    </span>
                                  ) : (
                                    <span className="text-[9px] font-bold text-rose-600 bg-rose-50 px-1 rounded uppercase shrink-0">
                                      Sin Docente
                                    </span>
                                  )}
                                </div>
                                
                                <select
                                  value={currentTeacher}
                                  onChange={e => handleUpdateSubjectTeacher(course.name, subject, e.target.value)}
                                  className="w-full p-1 bg-slate-50 border border-slate-200 rounded text-[10.5px] font-medium text-slate-750 focus:outline-none focus:border-indigo-500"
                                >
                                  <option value="">-- Asignar Docente --</option>
                                  {teachers.map(t => (
                                    <option key={t.id} value={t.name}>{t.name}</option>
                                  ))}
                                </select>
                              </div>
                            );
                          })}
                          {(!levelSubjects[selectedLevel] || levelSubjects[selectedLevel].length === 0) && (
                            <div className="col-span-full py-4 text-center text-slate-400 font-medium">
                              Por favor defina la malla de asignaturas del nivel primero.
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  {courses.filter(course => getLevelFromGrade(course.name) === selectedLevel).length === 0 && (
                    <div className="text-center py-8 text-slate-400 font-medium">
                      No hay cursos registrados en el nivel {selectedLevel}. 
                      Cree un nuevo curso arriba con el nombre correspondiente (ej. un curso que contenga la palabra "segundo", "tercero", etc.).
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- EXPLICIT DELETE CONFIRMATION MODAL --- */}
      {studentToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-200 animate-fadeIn space-y-4 text-left">
            <div className="flex items-start gap-3">
              <div className="p-3 bg-rose-100 text-rose-700 rounded-xl shrink-0">
                <AlertTriangle size={22} />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm text-slate-800">¿Eliminar Estudiante de la Base de Datos?</h3>
                <p className="text-xs text-slate-600 leading-normal">
                  Está a punto de borrar permanentemente el registro de <strong className="text-slate-900">{studentToDelete.name}</strong> del curso <strong>{studentToDelete.grade}</strong>.
                </p>
                <p className="text-[11px] text-rose-600 font-medium">
                  ⚠️ Se eliminarán también sus calificaciones trimestrales, asistencias y códigos de acceso asociados. Esta acción no se puede deshacer.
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
                <span>Sí, Eliminar Registro</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
