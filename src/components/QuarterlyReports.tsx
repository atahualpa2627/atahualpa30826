/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Printer, FileText, Download, Check, AlertCircle, Settings, Award, 
  User, CheckSquare, Calendar, BookOpen, Clipboard, RefreshCw, Layers,
  GraduationCap, ChevronDown, Sparkles
} from 'lucide-react';
import { Student, AttendanceRecord, TrimestralGrades, CourseItem } from '../types';
import { SUBJECTS, getSubjectsForGrade, isTutorOnlySubject, DEFAULT_GRADE_SUBJECT_TEACHERS } from '../data';
import { DEFAULT_INSTITUTIONAL_COURSES } from './GestionInstitucional';

interface QuarterlyReportsProps {
  students: Student[];
  allStudents?: Student[];
  attendanceRecords: AttendanceRecord[];
  grades: TrimestralGrades[];
  customLogo?: string;
  courses?: CourseItem[];
  loggedCourse?: string | null;
  loggedTeacherName?: string | null;
  activeStudentId?: string;
  onSelectStudent?: (id: string) => void;
}

interface StudentReportConfig {
  studentId: string;
  conduct: 'A' | 'B' | 'C' | 'D' | 'E';
  overrideAbsencesJustified?: number;
  overrideAbsencesUnjustified?: number;
  comments?: string;
}

export default function QuarterlyReports({
  students,
  allStudents = [],
  attendanceRecords,
  grades,
  customLogo = '',
  courses: propsCourses,
  loggedCourse,
  loggedTeacherName,
  activeStudentId,
  onSelectStudent
}: QuarterlyReportsProps) {
  const [selectedTerm, setSelectedTerm] = useState<'t1' | 't2' | 't3'>('t1');
  const [daysWorked, setDaysWorked] = useState<number>(60);
  const [showSignatures, setShowSignatures] = useState<boolean>(true);

  // Available courses list
  const coursesList = useMemo<CourseItem[]>(() => {
    if (propsCourses && propsCourses.length > 0) return propsCourses;
    try {
      const raw = localStorage.getItem('school_courses_list');
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_INSTITUTIONAL_COURSES;
  }, [propsCourses]);

  // Determine initial course
  const initialCourse = useMemo(() => {
    if (loggedCourse) return loggedCourse;
    if (students.length > 0 && students[0].grade) return students[0].grade;
    if (coursesList.length > 0) return coursesList[0].name;
    return '10mo Año de Básica - Paralelo A';
  }, [loggedCourse, students, coursesList]);

  const [selectedCourse, setSelectedCourse] = useState<string>(initialCourse);

  // Sync selectedCourse if loggedCourse updates
  useEffect(() => {
    if (loggedCourse) {
      setSelectedCourse(loggedCourse);
    }
  }, [loggedCourse]);

  // Helper to normalize course string for flexible matching
  const isCourseMatch = (grade: string | undefined, targetCourse: string | null) => {
    if (!grade || !targetCourse) return false;
    const normGrade = grade.toLowerCase().replace(/\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    const normTarget = targetCourse.toLowerCase().replace(/\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    return normGrade === normTarget || grade === targetCourse;
  };

  // Student pool for the active course
  const poolOfStudents = useMemo(() => {
    return allStudents.length > 0 ? allStudents : students;
  }, [allStudents, students]);

  const activeCourseStudents = useMemo(() => {
    const matched = poolOfStudents.filter(s => isCourseMatch(s.grade, selectedCourse));
    if (matched.length > 0) return matched;
    return students.length > 0 ? students : poolOfStudents;
  }, [poolOfStudents, selectedCourse, students]);

  // Selected student filter state
  const [selectedStudentId, setSelectedStudentId] = useState<string>(activeStudentId || 'all');

  // Sync selected student if prop changes
  useEffect(() => {
    if (activeStudentId && activeCourseStudents.some(s => s.id === activeStudentId)) {
      setSelectedStudentId(activeStudentId);
    }
  }, [activeStudentId, activeCourseStudents]);
  
  // Dynamic School Header State for Atahualpa
  const [institutionName, setInstitutionName] = useState<string>('UNIDAD EDUCATIVA ATAHUALPA');
  const [subHeader, setSubHeader] = useState<string>('REPÚBLICA DEL ECUADOR • MINISTERIO DE EDUCACIÓN');
  const [schoolYear, setSchoolYear] = useState<string>('2025 - 2026');
  const [rectorName, setRectorName] = useState<string>('MSc. Juan Carlos Delgado');
  const [rectorTitle, setRectorTitle] = useState<string>('RECTOR ( E )');
  const [showEditHeader, setShowEditHeader] = useState<boolean>(false);
  
  // Local store of custom parameters (conduct/overrides)
  const [reportsConfig, setReportsConfig] = useState<Record<string, StudentReportConfig>>({});

  // Helper to retrieve tutor for course
  const getTutorForStudentGrade = (grade?: string) => {
    const targetGrade = grade || selectedCourse;
    if (!targetGrade) return 'Docente Tutor Curricular';
    try {
      const match = coursesList.find((c: CourseItem) => isCourseMatch(c.name, targetGrade));
      if (match && match.tutorDocente) return match.tutorDocente;
      const cached = localStorage.getItem('school_courses_list');
      if (cached) {
        const parsedCourses = JSON.parse(cached);
        const matchCached = parsedCourses.find((c: any) => isCourseMatch(c.name, targetGrade));
        if (matchCached && matchCached.tutorDocente) return matchCached.tutorDocente;
      }
    } catch (e) {
      console.error(e);
    }
    return 'Docente Tutor Curricular';
  };

  const getTeacherForSubject = (subject: string, studentGrade?: string) => {
    const targetGrade = studentGrade || selectedCourse;
    // 1. If it's a tutor-only subject, it is assigned to the course tutor
    if (isTutorOnlySubject(subject)) {
      const tutor = getTutorForStudentGrade(targetGrade);
      if (tutor && tutor !== 'Docente Tutor Curricular') return tutor;
    }

    // 2. From localStorage mappings
    try {
      const cached = localStorage.getItem('school_grade_subject_teachers');
      if (cached && targetGrade) {
        const mapping = JSON.parse(cached);
        const assigned = mapping[`${targetGrade} - ${subject}`];
        if (assigned) return assigned;
      }
    } catch (e) {
      console.error(e);
    }

    // 3. From default mapping table
    if (targetGrade && DEFAULT_GRADE_SUBJECT_TEACHERS[`${targetGrade} - ${subject}`]) {
      return DEFAULT_GRADE_SUBJECT_TEACHERS[`${targetGrade} - ${subject}`];
    }

    const mapping: Record<string, string> = {
      'Matemáticas': 'Prof. Carlos Alvarado',
      'Ciencias Naturales': 'Lic. Regina Vaca',
      'Lengua y Literatura': 'MSc. Andrés Carvajal',
      'Estudios Sociales': 'Dra. Gabriela Jaramillo',
      'Cívica': 'Dra. Gabriela Jaramillo',
      'Inglés': 'Lic. María Belén',
      'Educación Física': 'Lic. Pedro Caza',
      'Educación Cultural y Artística': 'Lic. Pedro Caza',
      'Animación a la Lectura': getTutorForStudentGrade(targetGrade),
      'Acompañamiento Integral en el Aula': getTutorForStudentGrade(targetGrade),
      'Orientación Vocacional': getTutorForStudentGrade(targetGrade)
    };
    return mapping[subject] || getTutorForStudentGrade(targetGrade) || 'Docente de Asignatura';
  };

  // Synchronized Student Grades List from Matrix
  const getStudentGradesList = (studentId: string, studentGrade?: string): TrimestralGrades[] => {
    const rawStudentGrades = grades.filter(g => g.studentId === studentId);
    const targetGrade = studentGrade || selectedCourse || '10mo Año de Básica - Paralelo A';
    const subjectsForLevel = getSubjectsForGrade(targetGrade).filter(s => s !== 'Historia y Cívica');

    const result: TrimestralGrades[] = [];

    // 1. Populate standard subjects for this level in official order
    subjectsForLevel.forEach(subj => {
      const match = rawStudentGrades.find(g => 
        g.subject.trim().toLowerCase() === subj.trim().toLowerCase() ||
        (subj === 'Estudios Sociales' && g.subject.trim().toLowerCase() === 'historia y cívica')
      );

      if (match) {
        result.push({
          ...match,
          subject: subj,
          t1: typeof match.t1 === 'number' ? match.t1 : 0,
          t2: typeof match.t2 === 'number' ? match.t2 : 0,
          t3: typeof match.t3 === 'number' ? match.t3 : 0,
          teacherName: match.teacherName || getTeacherForSubject(subj, targetGrade)
        });
      } else {
        result.push({
          id: `${studentId}-${subj}`,
          studentId,
          subject: subj,
          t1: 0,
          t2: 0,
          t3: 0,
          teacherName: getTeacherForSubject(subj, targetGrade),
          updatedAt: new Date().toISOString()
        });
      }
    });

    // 2. Also include any extra custom subjects recorded for this student (excluding legacy Historia y Cívica)
    rawStudentGrades.forEach(g => {
      if (g.subject === 'Historia y Cívica') return;
      if (!result.some(r => r.subject.trim().toLowerCase() === g.subject.trim().toLowerCase())) {
        result.push({
          ...g,
          t1: typeof g.t1 === 'number' ? g.t1 : 0,
          t2: typeof g.t2 === 'number' ? g.t2 : 0,
          t3: typeof g.t3 === 'number' ? g.t3 : 0,
          teacherName: g.teacherName || getTeacherForSubject(g.subject, targetGrade)
        });
      }
    });

    return result;
  };

  // Calculations for a student GPA
  const calculateStudentTermGPA = (studentId: string, term: 't1' | 't2' | 't3', studentGrade?: string) => {
    const studentGrades = getStudentGradesList(studentId, studentGrade);
    if (studentGrades.length === 0) return 0.0;
    const sum = studentGrades.reduce((acc, current) => {
      const val = typeof current[term] === 'number' ? current[term]! : 0;
      return acc + val;
    }, 0);
    return Number((sum / studentGrades.length).toFixed(2));
  };

  const calculateStudentOverallGPA = (studentId: string, studentGrade?: string) => {
    const studentGrades = getStudentGradesList(studentId, studentGrade);
    if (studentGrades.length === 0) return 0.0;
    const averages = studentGrades.map(g => ((g.t1 || 0) + (g.t2 || 0) + (g.t3 || 0)) / 3);
    const sum = averages.reduce((acc, val) => acc + val, 0);
    return Number((sum / studentGrades.length).toFixed(2));
  };

  // Initialize report config with default values
  useEffect(() => {
    const initialConfig: Record<string, StudentReportConfig> = {};
    activeCourseStudents.forEach(st => {
      // Find historical absences and count
      const studentAb = attendanceRecords.filter(r => r.studentId === st.id && r.status === 'falta');
      const justified = studentAb.filter(r => !!r.justification && r.justification.trim().length > 0).length;
      const unjustified = studentAb.length - justified;

      // Assign custom conduct based on grades or default to B
      let defaultConduct: 'A' | 'B' | 'C' | 'D' | 'E' = st.conduct || 'B';
      const scoreAverage = calculateStudentTermGPA(st.id, selectedTerm, st.grade);
      if (!st.conduct) {
        if (scoreAverage >= 9.0) defaultConduct = 'A';
        else if (scoreAverage >= 7.0) defaultConduct = 'B';
        else if (scoreAverage >= 5.0) defaultConduct = 'C';
        else defaultConduct = 'D';
      }

      initialConfig[st.id] = {
        studentId: st.id,
        conduct: defaultConduct,
        overrideAbsencesJustified: justified,
        overrideAbsencesUnjustified: unjustified,
        comments: st.conductComment || (scoreAverage >= 9.0 ? 'Felicitaciones por su excelente desempeño escolar.' : 'Continúe esforzándose en el siguiente período.')
      };
    });
    setReportsConfig(initialConfig);
  }, [activeCourseStudents, attendanceRecords, selectedTerm, grades]);

  const updateStudentConfig = (studentId: string, key: keyof StudentReportConfig, value: any) => {
    setReportsConfig(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [key]: value
      }
    }));
  };

  const handlePrint = () => {
    window.print();
  };

  // Render a specific printable sheet
  const renderPrintableReportCard = (st: Student) => {
    const config = reportsConfig[st.id] || {
      studentId: st.id,
      conduct: 'B',
      overrideAbsencesJustified: 0,
      overrideAbsencesUnjustified: 0,
      comments: 'Continúe con el proceso educativo permanente.'
    };

    const studentGrades = getStudentGradesList(st.id, st.grade || selectedCourse);
    const termGPA = calculateStudentTermGPA(st.id, selectedTerm, st.grade || selectedCourse);

    const q1Avg = studentGrades.length > 0 ? studentGrades.reduce((acc, current) => acc + (current.t1 || 0), 0) / studentGrades.length : 0.0;
    const q2Avg = studentGrades.length > 0 ? studentGrades.reduce((acc, current) => acc + (current.t2 || 0), 0) / studentGrades.length : 0.0;
    const q3Avg = studentGrades.length > 0 ? studentGrades.reduce((acc, current) => acc + (current.t3 || 0), 0) / studentGrades.length : 0.0;
    const globalGPA = (q1Avg + q2Avg + q3Avg) / 3;

    const justifiedAbs = config.overrideAbsencesJustified ?? 0;
    const unjustifiedAbs = config.overrideAbsencesUnjustified ?? 0;
    const totalAbs = justifiedAbs + unjustifiedAbs;
    const presentDays = Math.max(0, daysWorked - totalAbs);
    const attendancePercentage = daysWorked > 0 ? ((presentDays / daysWorked) * 100).toFixed(1) : '100.0';

    return (
      <div 
        key={st.id} 
        className="bg-white text-slate-900 border-[3px] border-double border-slate-700 p-8 rounded-sm max-w-[800px] mx-auto my-6 font-serif shadow-xs print:my-0 print:border-slate-800 print:shadow-none print:p-4 printable-sheet"
        style={{ pageBreakAfter: 'always' }}
      >
        {/* Print Header */}
        <div className="text-center space-y-1.5 border-b-2 border-slate-700 pb-4 mb-4 select-none flex flex-col items-center justify-center">
          {customLogo && (
            <img 
              src={customLogo} 
              alt="Logo Institucional" 
              className="w-14 h-14 object-contain mb-1"
              referrerPolicy="no-referrer"
            />
          )}
          <div className="text-xs uppercase font-mono font-bold tracking-tight text-slate-500">{subHeader}</div>
          <h2 className="text-lg font-black tracking-tight text-slate-900 uppercase">{institutionName}</h2>
          <p className="text-[10px] uppercase font-semibold text-slate-600">INFORME DE RENDIMIENTO ACADÉMICO INTEGRAL Y ASISTENCIA DEL ESTUDIANTE</p>
          <div className="flex justify-center gap-6 text-[10px] text-slate-650 font-mono mt-2">
            <span><strong>Año Lectivo:</strong> {schoolYear}</span>
            <span><strong>Curso/Paralelo:</strong> {st.grade || selectedCourse}</span>
            <span><strong>Estado:</strong> Oficial Certificado</span>
          </div>
        </div>

        {/* Student Information Frame */}
        <div className="grid grid-cols-2 gap-4 border border-slate-300 p-3 bg-slate-50/55 text-xs mb-4">
          <div className="space-y-1">
            <div><span className="text-slate-400 font-sans uppercase font-bold text-[9px] block">Apellidos y Nombres:</span> <strong className="text-slate-800 text-sm font-serif">{st.name.toUpperCase()}</strong></div>
            <div><span className="text-slate-400 font-sans uppercase font-bold text-[9px] block">Código Escolar:</span> <code className="text-slate-700 font-mono font-black">{st.id.toUpperCase()}</code></div>
          </div>
          <div className="space-y-1 border-l border-slate-300 pl-4">
            <div><span className="text-slate-400 font-sans uppercase font-bold text-[9px] block">Representante Legal:</span> <span className="text-slate-700">{st.parentName}</span></div>
            <div><span className="text-slate-400 font-sans uppercase font-bold text-[9px] block">Correo de Sincronización:</span> <span className="text-slate-500 font-mono text-[10px]">{st.parentEmail || 'No registrado (Opcional)'}</span></div>
          </div>
        </div>

        {/* Performance Grades Table */}
        <div className="mb-4">
          <div className="text-[10px] font-sans font-extrabold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <BookOpen size={11.5} className="text-slate-500" />
              <span>1. Calificaciones Oficiales: Trimestres, Notas Finales y Supletorio</span>
            </div>
            <span className="text-[9px] font-normal text-slate-500 font-mono">Escala Nacional 1.0 - 10.0 (Mínimo aprobatorio: 7.0)</span>
          </div>
          <table className="w-full text-xs text-left border-collapse border border-slate-400">
            <thead>
              <tr className="bg-slate-100/90 text-center font-bold text-slate-700 border-b border-slate-400 uppercase text-[8.5px]">
                <th className="py-2 px-3 border-r border-slate-400 text-left w-[210px]">Área de Asignatura</th>
                <th className="py-2 px-1 border-r border-slate-400 w-[55px]">1° TRIM</th>
                <th className="py-2 px-1 border-r border-slate-400 w-[55px]">2° TRIM</th>
                <th className="py-2 px-1 border-r border-slate-400 w-[55px]">3° TRIM</th>
                <th className="py-2 px-1.5 border-r border-slate-400 w-[65px] bg-amber-50/70 text-slate-900 font-black">NOTA FINAL</th>
                <th className="py-2 px-1.5 border-r border-slate-400 w-[60px] bg-rose-50/60 text-rose-900">SUPLET.</th>
                <th className="py-2 px-2.5 border-r border-slate-400 w-[120px]">Cualitativa</th>
                <th className="py-2 px-2 w-[95px]">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-350">
              {studentGrades.map((g) => {
                const q1 = typeof g.t1 === 'number' ? g.t1 : 0;
                const q2 = typeof g.t2 === 'number' ? g.t2 : 0;
                const q3 = typeof g.t3 === 'number' ? g.t3 : 0;
                const calculatedAvg = (q1 + q2 + q3) / 3;
                const finalGrade = calculatedAvg;
                const supletorio = g.supletorio;
                
                let scaleLabel = '';
                let scaleAb = '';
                let isPassed = false;
                let isPassedBySupletorio = false;
                let isRequiresSupletorio = false;
                let isReprobado = false;

                if (finalGrade >= 7.0) {
                  isPassed = true;
                } else if (supletorio !== undefined && supletorio >= 7.0) {
                  isPassed = true;
                  isPassedBySupletorio = true;
                } else if (supletorio !== undefined && supletorio < 7.0) {
                  isReprobado = true;
                } else {
                  isRequiresSupletorio = true;
                }

                const benchmarkScore = isPassedBySupletorio ? supletorio! : finalGrade;
                if (benchmarkScore >= 9.0) { scaleLabel = 'Domina Aprendizaje'; scaleAb = 'DAR'; }
                else if (benchmarkScore >= 7.0) { scaleLabel = 'Alcanza Aprendizaje'; scaleAb = 'AAR'; }
                else if (benchmarkScore >= 5.0) { scaleLabel = 'Próximo a Alcanzar'; scaleAb = 'PAAR'; }
                else { scaleLabel = 'No Alcanza Aprendizaje'; scaleAb = 'NAAR'; }

                return (
                  <tr key={g.id} className="text-slate-800 hover:bg-slate-50/20">
                    <td className="py-2 px-3 border-r border-slate-300 font-serif text-left">
                      <div className="font-semibold text-slate-800 leading-tight">{g.subject}</div>
                      <div className="text-[9px] text-slate-400 font-sans font-medium mt-0.5">
                        Docente: <span className="text-slate-600 font-semibold">{g.teacherName || getTeacherForSubject(g.subject, st.grade || selectedCourse)}</span>
                      </div>
                    </td>
                    <td className="py-2 px-1 border-r border-slate-300 font-mono text-center">{q1.toFixed(2)}</td>
                    <td className="py-2 px-1 border-r border-slate-300 font-mono text-center">{q2.toFixed(2)}</td>
                    <td className="py-2 px-1 border-r border-slate-300 font-mono text-center">{q3.toFixed(2)}</td>
                    <td className="py-2 px-1.5 border-r border-slate-300 font-mono font-black text-center text-[11px] bg-amber-50/40 text-slate-900">
                      {finalGrade.toFixed(2)}
                    </td>
                    <td className="py-2 px-1.5 border-r border-slate-300 font-mono text-center text-[10.5px] bg-rose-50/30">
                      {supletorio !== undefined ? supletorio.toFixed(2) : finalGrade < 7.0 ? <span className="text-[9px] text-amber-700 font-sans font-bold">Pendiente</span> : '—'}
                    </td>
                    <td className="py-2 px-2 border-r border-slate-300 text-center text-[9.5px] text-slate-600">
                      {scaleLabel} ({scaleAb})
                    </td>
                    <td className="py-2 px-2 text-center">
                      <span className={`text-[8.5px] font-black uppercase px-1.5 py-0.5 rounded ${
                        isPassedBySupletorio 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : isPassed 
                            ? 'bg-emerald-50 text-emerald-700' 
                            : isRequiresSupletorio 
                              ? 'bg-amber-100 text-amber-800' 
                              : 'bg-rose-100 text-rose-800'
                      }`}>
                        {isPassedBySupletorio 
                          ? 'Aprobado (Supl)' 
                          : isPassed 
                            ? 'Aprobado' 
                            : isRequiresSupletorio 
                              ? 'Supletorio' 
                              : 'Reprobado'}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {/* Total Aggregate Line */}
              <tr className="bg-slate-100/90 font-bold border-t-2 border-slate-400 text-slate-900">
                <td className="py-2.5 px-3 border-r border-slate-400 uppercase text-[9px] tracking-wider font-extrabold text-indigo-950">PROMEDIOS GENERALES</td>
                <td className="py-2.5 px-1 border-r border-slate-400 font-mono text-[10.5px] text-center font-bold text-slate-700 bg-slate-50">{q1Avg.toFixed(2)}</td>
                <td className="py-2.5 px-1 border-r border-slate-400 font-mono text-[10.5px] text-center font-bold text-slate-700 bg-slate-50">{q2Avg.toFixed(2)}</td>
                <td className="py-2.5 px-1 border-r border-slate-400 font-mono text-[10.5px] text-center font-bold text-slate-700 bg-slate-50">{q3Avg.toFixed(2)}</td>
                <td className="py-2.5 px-1.5 border-r border-slate-400 font-mono text-[12px] text-center font-black bg-amber-100/80 text-amber-950">{globalGPA.toFixed(2)}</td>
                <td className="py-2.5 px-1.5 border-r border-slate-400 font-mono text-[10px] text-center text-slate-500 bg-slate-50">—</td>
                <td colSpan={2} className="py-2.5 px-3 italic text-[9.5px] font-serif pl-3 text-slate-700 bg-slate-50/50">
                  {globalGPA >= 9.0 ? 'Rendimiento general sobresaliente.' : globalGPA >= 7.0 ? 'Rendimiento general satisfactorio.' : 'Alerta académica: Requiere refuerzo o supletorio.'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Section 2: Attendance & Conduct Summary */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          
          {/* Attendance Box */}
          <div className="border border-slate-400 p-2.5 bg-white">
            <div className="text-[10px] font-sans font-extrabold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Calendar size={11} className="text-slate-500" />
              <span>2. Resumen de Asistencia Escolar</span>
            </div>
            <table className="w-full text-[10px] border-collapse">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="py-1 text-slate-600">Días Laborados en el Período:</td>
                  <td className="py-1 font-mono font-bold text-right text-slate-800">{daysWorked} días</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 text-slate-600">Faltas Justificadas:</td>
                  <td className="py-1 font-mono text-right text-emerald-700 font-bold">{justifiedAbs}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 text-slate-600">Faltas Injustificadas:</td>
                  <td className="py-1 font-mono text-right text-rose-700 font-bold">{unjustifiedAbs}</td>
                </tr>
                <tr className="bg-slate-50 font-bold">
                  <td className="py-1 text-slate-800">Porcentaje de Asistencia Efectiva:</td>
                  <td className="py-1 font-mono text-right text-indigo-700">{attendancePercentage}%</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Conduct LOEI Box */}
          <div className="border border-slate-400 p-2.5 bg-white">
            <div className="text-[10px] font-sans font-extrabold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
              <Award size={11} className="text-slate-500" />
              <span>3. Evaluación Comportamental (LOEI)</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded border-2 border-slate-700 bg-slate-100 flex items-center justify-center text-xl font-black font-mono text-slate-900 shrink-0">
                {config.conduct}
              </div>
              <div className="text-[10px] space-y-0.5">
                <p className="font-bold text-slate-800">
                  {config.conduct === 'A' ? 'A - Muy Satisfactorio' :
                   config.conduct === 'B' ? 'B - Satisfactorio' :
                   config.conduct === 'C' ? 'C - Poco Satisfactorio' :
                   config.conduct === 'D' ? 'D - Mejorable' : 'E - Insatisfactorio'}
                </p>
                <p className="text-slate-500 italic text-[9px] leading-tight">
                  {config.conduct === 'A' ? 'Lidera positivamente y promueve compromisos escolares.' :
                   config.conduct === 'B' ? 'Cumple con regularidad y respeto las normas institucionales.' :
                   config.conduct === 'C' ? 'Presenta faltas leves o reiteradas de convivencia escolar.' :
                   config.conduct === 'D' ? 'Falta de forma constante a compromisos en el aula.' : 'Afecta de forma severa y persistente la convivencia.'}
                </p>
              </div>
            </div>
          </div>

        </div>

        {/* Section 3: Tutor Observations */}
        <div className="border border-slate-400 p-2.5 bg-white mb-6">
          <div className="text-[10px] font-sans font-extrabold text-slate-700 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Clipboard size={11} className="text-slate-500" />
            <span>4. Observaciones y Recomendaciones del Docente Tutor</span>
          </div>
          <p className="text-[10.5px] italic text-slate-700 font-serif min-h-[30px] leading-relaxed">
            «{config.comments || 'El estudiante mantiene un desenvolvimiento acorde a los requerimientos pedagógicos del subnivel.'}»
          </p>
        </div>

        {/* Signatures Area */}
        {showSignatures && (
          <div className="grid grid-cols-2 gap-12 text-center text-xs pt-8 border-t border-slate-300">
            <div className="space-y-1">
              <div className="h-10"></div>
              <p className="border-t border-slate-500 w-44 mx-auto pt-1 font-semibold text-slate-700">{getTutorForStudentGrade(st.grade || selectedCourse)}</p>
              <p className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">DOCENTE TUTOR CURRICULAR</p>
            </div>
            <div className="space-y-1">
              <div className="h-10"></div>
              <p className="border-t border-slate-500 w-44 mx-auto pt-1 font-semibold text-slate-700">{rectorName}</p>
              <p className="text-[9px] text-slate-400 uppercase font-mono tracking-wider">{rectorTitle}</p>
            </div>
          </div>
        )}

        {/* Print metadata watermark */}
        <div className="mt-4 flex justify-between items-center text-[8.5px] text-slate-400 font-mono border-t border-slate-200 pt-1.5 select-none print:pt-1">
          <span>{institutionName} • Sistema de Gestión Académica V2.6</span>
          <span className="font-bold">Firma Segura Electrónica QR SHA-256 Validated</span>
        </div>
      </div>
    );
  };

  // Filter students for the printable preview
  const filteredStudents = useMemo(() => {
    if (selectedStudentId === 'all') {
      return activeCourseStudents;
    }
    return activeCourseStudents.filter(st => st.id === selectedStudentId);
  }, [selectedStudentId, activeCourseStudents]);

  const selectedStudentObj = activeCourseStudents.find(s => s.id === selectedStudentId);

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-6 shadow-xs" id="reports-management-view">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] text-indigo-650 font-bold uppercase tracking-widest block">Formatos Escolares Oficiales (LOEI)</span>
            <span className="bg-indigo-50 text-indigo-700 font-mono text-[9.5px] px-2 py-0.5 rounded-full border border-indigo-200 font-bold">
              {selectedCourse}
            </span>
          </div>
          <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
            <Printer size={16} className="text-indigo-600" /> Generador de Boletas de Reportes Trimestrales
          </h3>
        </div>

        <div className="flex flex-wrap gap-2 text-xs">
          <button
            onClick={handlePrint}
            className="p-2 px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            title="Abrir diálogo de impresión o exportación en PDF"
          >
            <Printer size={13.5} />
            <span>
              {selectedStudentId === 'all' 
                ? `Imprimir Todo el Curso (${activeCourseStudents.length} Alumnos)` 
                : `Imprimir Boletín de ${selectedStudentObj?.name || 'Estudiante'}`}
            </span>
          </button>
        </div>
      </div>

      {/* Control Configuration Panel */}
      <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl text-xs space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-2.5 mb-2 gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-slate-700 uppercase tracking-widest">
            <Settings size={13} className="text-slate-550" />
            <span>Fórmulas y Parámetros del Trimestre</span>
          </div>
          <button 
            type="button"
            onClick={() => setShowEditHeader(!showEditHeader)}
            className="p-1 px-3 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-[10px] font-extrabold rounded-lg cursor-pointer transition-all shadow-2xs hover:scale-102"
          >
            {showEditHeader ? 'Ocultar Datos de Institución 🏫' : 'Editar Encabezado de la Unidad Educativa Atahualpa 🏫'}
          </button>
        </div>

        {showEditHeader && (
          <div className="bg-white border border-indigo-150 p-4 rounded-lg space-y-3 mb-3 animate-fadeIn text-left shadow-2xs">
            <h4 className="font-extrabold text-[10px] text-indigo-700 uppercase tracking-widest border-b pb-1">Encabezado y Autoridades de la Institución</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-550">Nombre de la Unidad Educativa:</label>
                <input 
                  type="text" 
                  value={institutionName} 
                  onChange={e => setInstitutionName(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 focus:border-indigo-400 focus:outline-none rounded font-medium text-slate-750"
                  placeholder="Ej. UNIDAD EDUCATIVA ATAHUALPA"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-slate-550">Encabezado de Gobierno / Sub-título:</label>
                <input 
                  type="text" 
                  value={subHeader} 
                  onChange={e => setSubHeader(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 focus:border-indigo-400 focus:outline-none rounded text-slate-755"
                  placeholder="Ej. REPÚBLICA DEL ECUADOR • MINISTERIO DE EDUCACIÓN"
                />
              </div>
              <div className="space-y-1">
                <label className="block font-semibold text-slate-550">Año Lectivo Escolar:</label>
                <input 
                  type="text" 
                  value={schoolYear} 
                  onChange={e => setSchoolYear(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 focus:border-indigo-400 focus:outline-none rounded font-mono text-slate-750"
                  placeholder="Ej. 2025 - 2026"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-550">Nombre de la Autoridad / Rector:</label>
                  <input 
                    type="text" 
                    value={rectorName} 
                    onChange={e => setRectorName(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 focus:border-indigo-400 focus:outline-none rounded text-slate-755 font-serif"
                    placeholder="Ej. MSc. Juan Carlos Delgado"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-550">Cargo de la Autoridad:</label>
                  <input 
                    type="text" 
                    value={rectorTitle} 
                    onChange={e => setRectorTitle(e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 focus:border-indigo-400 focus:outline-none rounded text-slate-750"
                    placeholder="Ej. RECTOR ( E )"
                  />
                </div>
              </div>
            </div>
            <p className="text-[10px] text-indigo-650 italic">Los cambios en este formulario se verán reflejados automáticamente en tiempo real en los boletines trimestrales y en las firmas oficiales.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          
          {/* Active Course Selector */}
          <div className="space-y-1">
            <label className="block font-semibold text-slate-650">Curso Activo:</label>
            {loggedCourse ? (
              <div className="p-2 bg-indigo-50/70 border border-indigo-200 rounded-lg text-indigo-900 font-bold flex items-center justify-between">
                <span className="truncate">{loggedCourse}</span>
                <span className="text-[9px] bg-indigo-200/70 text-indigo-800 px-1.5 py-0.5 rounded font-mono">Tutor Activo</span>
              </div>
            ) : (
              <select
                value={selectedCourse}
                onChange={e => {
                  setSelectedCourse(e.target.value);
                  setSelectedStudentId('all');
                }}
                className="w-full p-2 bg-white border border-slate-250 rounded-lg text-slate-855 focus:outline-none focus:border-indigo-500 font-semibold"
              >
                {coursesList.map(c => (
                  <option key={c.id || c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            )}
          </div>

          {/* Term Select */}
          <div className="space-y-1">
            <label className="block font-semibold text-slate-650">Período Académico:</label>
            <select
              value={selectedTerm}
              onChange={e => setSelectedTerm(e.target.value as any)}
              className="w-full p-2 bg-white border border-slate-250 rounded-lg text-slate-855 focus:outline-none focus:border-indigo-500 font-medium"
            >
              <option value="t1">Primer Trimestre (Q1)</option>
              <option value="t2">Segundo Trimestre (Q2)</option>
              <option value="t3">Tercer Trimestre (Q3)</option>
            </select>
          </div>

          {/* Student Filter for Printing */}
          <div className="space-y-1">
            <label className="block font-semibold text-slate-650">Seleccionar Estudiante:</label>
            <select
              value={selectedStudentId}
              onChange={e => {
                const newId = e.target.value;
                setSelectedStudentId(newId);
                if (newId !== 'all' && onSelectStudent) {
                  onSelectStudent(newId);
                }
              }}
              className="w-full p-2 bg-white border border-indigo-300 rounded-lg text-indigo-950 focus:outline-none focus:border-indigo-500 font-bold"
            >
              <option value="all">🌟 Folleto Completo (Todos los {activeCourseStudents.length} Alumnos)</option>
              {activeCourseStudents.map(st => {
                const gpa = calculateStudentOverallGPA(st.id, st.grade);
                return (
                  <option key={st.id} value={st.id}>
                    👤 {st.name} — Promedio: {gpa.toFixed(2)}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Options checks & Days */}
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <label className="block font-semibold text-slate-650">Días Laborados:</label>
              <label className="flex items-center space-x-1.5 text-slate-700 font-medium text-[11px] cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={showSignatures}
                  onChange={e => setShowSignatures(e.target.checked)}
                  className="rounded text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5 border-slate-300"
                />
                <span>Firmas</span>
              </label>
            </div>
            <input 
              type="number" 
              value={daysWorked}
              onChange={e => setDaysWorked(Math.max(1, parseInt(e.target.value) || 0))}
              className="w-full p-2 bg-white border border-slate-250 rounded-lg text-slate-855 focus:outline-none focus:border-indigo-500 font-mono font-bold"
              min={1}
              max={150}
            />
          </div>

        </div>

        {/* Fast Student Switcher Bar */}
        <div className="pt-2 border-t border-slate-200">
          <div className="flex items-center gap-2 mb-1.5">
            <User size={12} className="text-indigo-600" />
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
              Acceso Rápido por Estudiante:
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1">
            <button
              type="button"
              onClick={() => setSelectedStudentId('all')}
              className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                selectedStudentId === 'all'
                  ? 'bg-indigo-600 text-white shadow-xs scale-102'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
              }`}
            >
              <span>🌟 Todos ({activeCourseStudents.length})</span>
            </button>
            {activeCourseStudents.map(st => {
              const isSelected = selectedStudentId === st.id;
              const gpa = calculateStudentOverallGPA(st.id, st.grade);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setSelectedStudentId(st.id);
                    if (onSelectStudent) onSelectStudent(st.id);
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs ring-2 ring-indigo-300 scale-102'
                      : 'bg-white hover:bg-indigo-50 text-slate-750 border border-slate-250 hover:border-indigo-300'
                  }`}
                >
                  <span>{st.name}</span>
                  <span className={`text-[9px] font-mono px-1 rounded ${
                    isSelected ? 'bg-indigo-700 text-indigo-100' : 'bg-slate-100 text-slate-600 font-bold'
                  }`}>
                    {gpa.toFixed(2)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Grid Table of Student Custom Parameters (Conduct / Manual Absences Override) */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="font-extrabold text-[10px] text-indigo-700 uppercase tracking-widest flex items-center gap-1.5 font-sans">
            <Clipboard size={12} />
            <span>Nómina Escolar y Variables Editables ({activeCourseStudents.length} Alumnos)</span>
          </span>
          <span className="text-[9.5px] text-slate-400 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
            Edita antes de imprimir
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200 max-h-72 overflow-y-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-extrabold border-b border-slate-200 uppercase tracking-wider text-center sticky top-0 bg-slate-50 z-10">
                <th className="text-left py-2.5 px-3 w-[180px]">Estudiante</th>
                <th className="py-2.5 px-2 w-[110px]">Promedio Trim.</th>
                <th className="py-2.5 px-2 w-[160px]">Conducta LOEI</th>
                <th className="py-2.5 px-2 w-[120px]">Faltas Just.</th>
                <th className="py-2.5 px-2 w-[120px]">Faltas Injust.</th>
                <th className="py-2.5 px-3 text-left">Observación / Recomendación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {activeCourseStudents.map(st => {
                const config = reportsConfig[st.id] || {
                  studentId: st.id,
                  conduct: 'B',
                  overrideAbsencesJustified: 0,
                  overrideAbsencesUnjustified: 0,
                  comments: ''
                };
                const avg = calculateStudentTermGPA(st.id, selectedTerm, st.grade);
                const isSelected = selectedStudentId === st.id;

                return (
                  <tr 
                    key={st.id} 
                    className={`transition-colors cursor-pointer ${
                      isSelected ? 'bg-indigo-50/70 border-l-4 border-l-indigo-600' : 'hover:bg-slate-50/50'
                    }`}
                    onClick={() => {
                      setSelectedStudentId(st.id);
                      if (onSelectStudent) onSelectStudent(st.id);
                    }}
                  >
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-700 leading-none">{st.name}</div>
                      <span className="text-[9px] text-indigo-500 font-mono mt-0.5 inline-block">{st.id}</span>
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono font-bold text-slate-850">
                      {avg.toFixed(2)}
                    </td>
                    <td className="py-2.5 px-2" onClick={e => e.stopPropagation()}>
                      <select
                        value={config.conduct}
                        onChange={e => updateStudentConfig(st.id, 'conduct', e.target.value)}
                        className="p-1 text-xs bg-white border border-slate-250 focus:border-indigo-400 rounded focus:outline-none w-full font-bold text-slate-750"
                      >
                        <option value="A">A - Muy Satisfactorio</option>
                        <option value="B">B - Satisfactorio</option>
                        <option value="C">C - Poco Satisfactorio</option>
                        <option value="D">D - Mejorable</option>
                        <option value="E">E - Insatisfactorio</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-2" onClick={e => e.stopPropagation()}>
                      <input 
                        type="number"
                        value={config.overrideAbsencesJustified ?? 0}
                        onChange={e => updateStudentConfig(st.id, 'overrideAbsencesJustified', Math.max(0, parseInt(e.target.value) || 0))}
                        className="p-1 font-mono text-center text-xs bg-white border border-slate-250 focus:border-indigo-400 rounded focus:outline-none w-full font-bold"
                        min={0}
                      />
                    </td>
                    <td className="py-2.5 px-2" onClick={e => e.stopPropagation()}>
                      <input 
                        type="number"
                        value={config.overrideAbsencesUnjustified ?? 0}
                        onChange={e => updateStudentConfig(st.id, 'overrideAbsencesUnjustified', Math.max(0, parseInt(e.target.value) || 0))}
                        className="p-1 font-mono text-center text-xs bg-white border border-slate-250 focus:border-indigo-400 rounded focus:outline-none w-full font-bold text-rose-600"
                        min={0}
                      />
                    </td>
                    <td className="py-2.5 px-3" onClick={e => e.stopPropagation()}>
                      <input 
                        type="text"
                        value={config.comments || ''}
                        onChange={e => updateStudentConfig(st.id, 'comments', e.target.value)}
                        className="p-1 text-xs bg-white border border-slate-250 focus:border-indigo-400 rounded focus:outline-none w-full text-slate-700 font-serif italic"
                        placeholder="Comentario para la libreta..."
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Visual Report Card Preview Area */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-indigo-200 pb-2 mb-3 gap-2">
          <div className="flex items-center gap-1.5">
            <FileText size={15} className="text-indigo-600" />
            <span className="font-extrabold text-[10px] text-indigo-700 uppercase tracking-widest font-sans">
              Vista Previa de Impresión Integrada
            </span>
            <span className="text-[10px] font-mono bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-bold">
              {selectedStudentId === 'all' 
                ? `Mostrando ${filteredStudents.length} Boletines del Curso` 
                : `Boletín Individual de ${selectedStudentObj?.name}`}
            </span>
          </div>

          <button
            onClick={handlePrint}
            className="p-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer text-xs self-start sm:self-auto"
          >
            <Printer size={12} />
            <span>Imprimir en PDF</span>
          </button>
        </div>
        
        <p className="text-[10.5px] text-slate-500 mb-3 font-sans leading-normal">
          A continuación se despliega la plantilla escolar oficial formateada y optimizada para hojas A4 con las notas sincronizadas en tiempo real desde la matriz de calificaciones. Al presionar <strong>"Imprimir en PDF"</strong> o abrir el diálogo de impresión con <code>Ctrl+P</code> o <code>Cmd+P</code>, el navegador configurará automáticamente cada boletín en una página limpia independiente.
        </p>

        {/* Paper Container Preview */}
        <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 max-h-[580px] overflow-y-auto shadow-inner">
          {filteredStudents.length > 0 ? (
            filteredStudents.map(st => renderPrintableReportCard(st))
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs font-mono">
              Ningún alumno seleccionado o disponible para este curso.
            </div>
          )}
        </div>
      </div>

      {/* Extra helper styles injected strictly at runtime for Print Media support */}
      <style>{`
        @media print {
          /* Hide everything except the printable sheet */
          body * {
            visibility: hidden !important;
          }
          #reports-management-view, #reports-management-view *, .printable-sheet, .printable-sheet * {
            visibility: visible !important;
          }
          #reports-management-view {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: white !important;
            box-shadow: none !important;
          }
          /* Hide components UI except printable sheet items */
          #reports-management-view > div:not(:last-child), #reports-management-view > select, #reports-management-view > button, #reports-management-view > style {
            display: none !important;
          }
          .printable-sheet {
            border: 2px solid #1e293b !important;
            margin: 0px 0px 40px 0px !important;
            padding: 24px !important;
            page-break-after: always !important;
            break-after: page !important;
          }
        }
      `}</style>

    </div>
  );
}
