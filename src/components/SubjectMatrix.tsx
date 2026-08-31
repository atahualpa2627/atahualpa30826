/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  FileSpreadsheet, Check, AlertCircle, Info, Lock, UserCheck, GraduationCap, 
  BookOpen, Users, CheckCircle2, ChevronDown, Sparkles, Edit3, Clock, RotateCcw
} from 'lucide-react';
import { Student, TrimestralGrades, Docente, CourseItem } from '../types';
import { 
  SUBJECTS, 
  EducationalLevel, 
  SUBJECTS_BY_LEVEL, 
  getLevelFromGrade, 
  DEFAULT_GRADE_SUBJECT_TEACHERS,
  isTutorOnlySubject,
  TUTOR_ONLY_SUBJECTS
} from '../data';
import { DEFAULT_INSTITUTIONAL_COURSES, DEFAULT_INSTITUTIONAL_TEACHERS } from './GestionInstitucional';

interface SubjectMatrixProps {
  students: Student[];
  grades: TrimestralGrades[];
  onUpdateGrade: (
    studentId: string, 
    subject: string, 
    term: 't1' | 't2' | 't3' | 'supletorio', 
    val: number | undefined, 
    teacherName?: string
  ) => void;
  courses?: CourseItem[];
  teachers?: Docente[];
  gradeSubjectTeachers?: Record<string, string>;
  onUpdateGradeSubjectTeachers?: (newMap: Record<string, string>) => void;
  levelSubjects?: Record<EducationalLevel, string[]>;
  loggedCourse?: string | null;
  loggedTeacherName?: string | null;
}

export default function SubjectMatrix({
  students,
  grades,
  onUpdateGrade,
  courses: propsCourses,
  teachers: propsTeachers,
  gradeSubjectTeachers: propsGradeSubjectTeachers,
  onUpdateGradeSubjectTeachers,
  levelSubjects: propsLevelSubjects,
  loggedCourse,
  loggedTeacherName
}: SubjectMatrixProps) {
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

  // Available teachers list
  const teachersList = useMemo<Docente[]>(() => {
    if (propsTeachers && propsTeachers.length > 0) return propsTeachers;
    try {
      const raw = localStorage.getItem('school_teachers_list');
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_INSTITUTIONAL_TEACHERS;
  }, [propsTeachers]);

  // Plataforma creator check: MSc. Andrés R. Carvajal P. / SuperAdmin
  const isPlatformCreator = useMemo(() => {
    if (!loggedTeacherName) return true; // Default admin / creator view
    const norm = loggedTeacherName.toLowerCase();
    return norm.includes('andrés carvajal') || norm.includes('andres carvajal') || norm.includes('carvajal') || norm.includes('rector') || norm.includes('creador') || norm.includes('director');
  }, [loggedTeacherName]);


  // Helper to normalize course string for flexible matching
  const isCourseMatch = (grade: string | undefined, targetCourse: string | null) => {
    if (!grade || !targetCourse) return false;
    const normGrade = grade.toLowerCase().replace(/\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    const normTarget = targetCourse.toLowerCase().replace(/\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    return normGrade === normTarget || grade === targetCourse;
  };

  const selectableCoursesList = useMemo<CourseItem[]>(() => {
    if (isPlatformCreator) return coursesList;
    
    const normLogged = loggedTeacherName ? loggedTeacherName.toLowerCase().trim().replace(/lic\.|prof\.|msc\.|dra\.|dr\./g, "").replace(/\s+/g, " ").trim() : '';
    const teacher = teachersList.find(t => {
      const normT = t.name.toLowerCase().trim().replace(/lic\.|prof\.|msc\.|dra\.|dr\./g, "").replace(/\s+/g, " ").trim();
      return normT === normLogged || normT.includes(normLogged) || normLogged.includes(normT);
    });
    
    return coursesList.filter(c => {
      const normTutor = c.tutorDocente ? c.tutorDocente.toLowerCase().trim().replace(/lic\.|prof\.|msc\.|dra\.|dr\./g, "").replace(/\s+/g, " ").trim() : '';
      if (normLogged && (normTutor === normLogged || normTutor.includes(normLogged) || normLogged.includes(normTutor))) return true;
      
      if (teacher && teacher.assignedCourses) {
        if (teacher.assignedCourses.some(ac => isCourseMatch(c.name, ac))) return true;
      }

      // Check if any subject of this course is explicitly assigned to this teacher in gradeSubjectTeachers
      const lvl = getLevelFromGrade(c.name);
      const subjectsInLvl = (propsLevelSubjects && propsLevelSubjects[lvl]) || SUBJECTS_BY_LEVEL[lvl] || [];
      const hasAssignedSubj = subjectsInLvl.some(subj => {
        const key = `${c.name} - ${subj}`;
        const assignedT = (propsGradeSubjectTeachers && propsGradeSubjectTeachers[key]) || DEFAULT_GRADE_SUBJECT_TEACHERS[key] || '';
        const normAssigned = assignedT.toLowerCase().trim().replace(/lic\.|prof\.|msc\.|dra\.|dr\./g, "").replace(/\s+/g, " ").trim();
        return normAssigned && (normAssigned === normLogged || normAssigned.includes(normLogged) || normLogged.includes(normAssigned));
      });
      if (hasAssignedSubj) return true;

      return false;
    });
  }, [coursesList, isPlatformCreator, loggedTeacherName, teachersList, propsGradeSubjectTeachers, propsLevelSubjects]);

  // Determine initial course
  const initialCourse = useMemo(() => {
    if (loggedCourse) return loggedCourse;
    if (selectableCoursesList.length > 0) return selectableCoursesList[0].name;
    if (students.length > 0 && students[0].grade) return students[0].grade;
    return '10mo Año de Básica - Paralelo A';
  }, [loggedCourse, selectableCoursesList, students]);

  const [selectedCourse, setSelectedCourse] = useState<string>(initialCourse);

  // Synchronize when loggedCourse changes
  useEffect(() => {
    if (loggedCourse) {
      setSelectedCourse(loggedCourse);
    }
  }, [loggedCourse]);

  // Determine current educational level and available subjects
  const currentLevel = useMemo<EducationalLevel>(() => {
    return getLevelFromGrade(selectedCourse);
  }, [selectedCourse]);

  const availableSubjects = useMemo<string[]>(() => {
    if (propsLevelSubjects && propsLevelSubjects[currentLevel] && propsLevelSubjects[currentLevel].length > 0) {
      return propsLevelSubjects[currentLevel];
    }
    try {
      const raw = localStorage.getItem('school_level_subjects');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed[currentLevel] && parsed[currentLevel].length > 0) {
          return parsed[currentLevel];
        }
      }
    } catch (e) {
      console.error(e);
    }
    return SUBJECTS_BY_LEVEL[currentLevel] || SUBJECTS;
  }, [currentLevel, propsLevelSubjects]);

  const [selectedSubject, setSelectedSubject] = useState<string>(() => {
    return availableSubjects[0] || SUBJECTS[0];
  });

  // Filter students strictly for selected course - never leak students from other courses
  const courseStudents = useMemo(() => {
    return students.filter(s => isCourseMatch(s.grade, selectedCourse));
  }, [students, selectedCourse]);

  // Selected Course Object and its assigned Tutor
  const selectedCourseObj = useMemo(() => {
    return coursesList.find(c => isCourseMatch(c.name, selectedCourse));
  }, [coursesList, selectedCourse]);

  const selectedCourseTutor = useMemo(() => {
    return selectedCourseObj?.tutorDocente || 'Docente Tutor';
  }, [selectedCourseObj]);

  // Check if active subject is restricted to Tutor only
  const isSubjectTutorOnly = useMemo(() => {
    return isTutorOnlySubject(selectedSubject);
  }, [selectedSubject]);

  // Check if logged user is the designated tutor of the selected course
  const isUserCourseTutor = useMemo(() => {
    if (!loggedTeacherName) return true; // Creator/Admin default
    const normLogged = loggedTeacherName.toLowerCase().trim().replace(/lic\.|prof\.|msc\.|dra\.|dr\./g, "").replace(/\s+/g, " ").trim();
    const normTutor = selectedCourseTutor.toLowerCase().trim().replace(/lic\.|prof\.|msc\.|dra\.|dr\./g, "").replace(/\s+/g, " ").trim();
    return normLogged.includes(normTutor) || normTutor.includes(normLogged);
  }, [loggedTeacherName, selectedCourseTutor]);

  // Resolve assigned teacher for course and subject
  const resolveAssignedTeacher = (courseName: string, subjectName: string): string => {
    const key = `${courseName} - ${subjectName}`;
    const courseObj = coursesList.find(c => isCourseMatch(c.name, courseName));
    const tutorName = courseObj?.tutorDocente;

    // 0. If it's a tutor-only subject, it strictly belongs to the course tutor!
    if (isTutorOnlySubject(subjectName) && tutorName) {
      return tutorName;
    }
    
    // 1. Direct from props
    if (propsGradeSubjectTeachers && propsGradeSubjectTeachers[key]) {
      return propsGradeSubjectTeachers[key];
    }
    
    // 2. From localStorage
    try {
      const cached = localStorage.getItem('school_grade_subject_teachers');
      if (cached) {
        const mapping = JSON.parse(cached);
        if (mapping[key]) return mapping[key];
        // Fuzzy key match
        const foundKey = Object.keys(mapping).find(k => {
          const parts = k.split(' - ');
          if (parts.length >= 2) {
            const c = parts[0];
            const s = parts[parts.length - 1];
            return isCourseMatch(c, courseName) && s.trim().toLowerCase() === subjectName.trim().toLowerCase();
          }
          return false;
        });
        if (foundKey && mapping[foundKey]) return mapping[foundKey];
      }
    } catch (e) {
      console.error(e);
    }

    // 3. From DEFAULT_GRADE_SUBJECT_TEACHERS
    if (DEFAULT_GRADE_SUBJECT_TEACHERS[key]) {
      return DEFAULT_GRADE_SUBJECT_TEACHERS[key];
    }
    const defaultFuzzy = Object.keys(DEFAULT_GRADE_SUBJECT_TEACHERS).find(k => {
      return isCourseMatch(k, courseName) && k.includes(subjectName);
    });
    if (defaultFuzzy && DEFAULT_GRADE_SUBJECT_TEACHERS[defaultFuzzy]) {
      return DEFAULT_GRADE_SUBJECT_TEACHERS[defaultFuzzy];
    }

    // 4. From Course Tutor
    if (courseObj?.tutorDocente) {
      return courseObj.tutorDocente;
    }

    // 5. From Teacher assigned courses & specialty
    const matchingTeacher = teachersList.find(t => 
      t.assignedCourses?.some(c => isCourseMatch(c, courseName)) && 
      (t.specialty.toLowerCase().includes(subjectName.toLowerCase()) || subjectName.toLowerCase().includes(t.specialty.toLowerCase()))
    );
    if (matchingTeacher) return matchingTeacher.name;

    // Fallback general default
    return loggedTeacherName || 'MSc. Andrés Carvajal';
  };

  const [currentTeacherName, setCurrentTeacherName] = useState<string>(() => {
    return resolveAssignedTeacher(initialCourse, availableSubjects[0] || SUBJECTS[0]);
  });

  const [isCustomTeacher, setIsCustomTeacher] = useState<boolean>(false);
  const [assignmentNotice, setAssignmentNotice] = useState<string | null>(null);
  const [tutorPermissionAlert, setTutorPermissionAlert] = useState<string | null>(null);

  // Synchronize teacher when course or subject changes
  useEffect(() => {
    const assigned = resolveAssignedTeacher(selectedCourse, selectedSubject);
    setCurrentTeacherName(assigned);
    
    // Check if the assigned teacher is in the predefined list
    const existsInList = teachersList.some(t => t.name.trim().toLowerCase() === assigned.trim().toLowerCase());
    setIsCustomTeacher(!existsInList);
  }, [selectedCourse, selectedSubject, propsGradeSubjectTeachers, coursesList, teachersList]);

  // Handle changing the teacher for the current course & subject
  const handleTeacherSelectionChange = (newTeacherName: string) => {
    if (isSubjectTutorOnly) {
      setTutorPermissionAlert(`La asignatura "${selectedSubject}" está reservada para el Docente Tutor (${selectedCourseTutor}).`);
      setTimeout(() => setTutorPermissionAlert(null), 4000);
      return;
    }

    if (newTeacherName === '__custom__') {
      setIsCustomTeacher(true);
      return;
    }

    setIsCustomTeacher(false);
    setCurrentTeacherName(newTeacherName);

    // Save and propagate new assignment
    const key = `${selectedCourse} - ${selectedSubject}`;
    const newMapping: Record<string, string> = {
      ...(propsGradeSubjectTeachers || {}),
      [key]: newTeacherName
    };

    try {
      const cached = localStorage.getItem('school_grade_subject_teachers');
      const existing = cached ? JSON.parse(cached) : {};
      existing[key] = newTeacherName;
      localStorage.setItem('school_grade_subject_teachers', JSON.stringify(existing));
    } catch (e) {
      console.error(e);
    }

    if (onUpdateGradeSubjectTeachers) {
      onUpdateGradeSubjectTeachers(newMapping);
    }

    // Show temporary feedback
    setAssignmentNotice(`Docente asignado: ${newTeacherName}`);
    setTimeout(() => {
      setAssignmentNotice(null);
    }, 3000);
  };

  const handleCustomTeacherBlur = (customName: string) => {
    if (isSubjectTutorOnly) return;
    const clean = customName.trim();
    if (!clean) return;
    setCurrentTeacherName(clean);

    const key = `${selectedCourse} - ${selectedSubject}`;
    const newMapping: Record<string, string> = {
      ...(propsGradeSubjectTeachers || {}),
      [key]: clean
    };

    try {
      const cached = localStorage.getItem('school_grade_subject_teachers');
      const existing = cached ? JSON.parse(cached) : {};
      existing[key] = clean;
      localStorage.setItem('school_grade_subject_teachers', JSON.stringify(existing));
    } catch (e) {
      console.error(e);
    }

    if (onUpdateGradeSubjectTeachers) {
      onUpdateGradeSubjectTeachers(newMapping);
    }
  };


  const selectableSubjectsList = useMemo<string[]>(() => {
    if (isPlatformCreator) return availableSubjects;
    
    return availableSubjects.filter(subj => {
      const isTutorSubj = isTutorOnlySubject(subj);
      if (isTutorSubj) return isUserCourseTutor;
      
      const assignedT = resolveAssignedTeacher(selectedCourse, subj);
      const normLogged = loggedTeacherName ? loggedTeacherName.toLowerCase().trim().replace(/lic\.|prof\.|msc\.|dra\.|dr\./g, "").replace(/\s+/g, " ").trim() : '';
      const normAssigned = assignedT.toLowerCase().trim().replace(/lic\.|prof\.|msc\.|dra\.|dr\./g, "").replace(/\s+/g, " ").trim();
      
      return normAssigned.includes(normLogged) || normLogged.includes(normAssigned);
    });
  }, [availableSubjects, isPlatformCreator, isUserCourseTutor, selectedCourse, loggedTeacherName, resolveAssignedTeacher]);

  // Ensure selected subject belongs to the active course level and is selectable by the teacher
  useEffect(() => {
    if (selectableSubjectsList.length > 0 && !selectableSubjectsList.includes(selectedSubject)) {
      setSelectedSubject(selectableSubjectsList[0]);
    } else if (!availableSubjects.includes(selectedSubject)) {
      setSelectedSubject(availableSubjects[0] || SUBJECTS[0]);
    }
  }, [availableSubjects, selectableSubjectsList, selectedSubject]);

  // Editing cell state
  const [editingCell, setEditingCell] = useState<{ studentId: string; term: 't1' | 't2' | 't3' | 'supletorio' } | null>(null);
  const [tempVal, setTempVal] = useState<string>('');



  // Determine if active user has permission to enter grades for the selected subject
  const canEditGradesForSelectedSubject = useMemo(() => {
    if (isPlatformCreator) return true;
    if (isSubjectTutorOnly) return isUserCourseTutor;
    
    if (!loggedTeacherName) return true;
    
    const assignedT = currentTeacherName;
    const normLogged = loggedTeacherName.toLowerCase().trim().replace(/lic\.|prof\.|msc\.|dra\.|dr\./g, "").replace(/\s+/g, " ").trim();
    const normAssigned = assignedT.toLowerCase().trim().replace(/lic\.|prof\.|msc\.|dra\.|dr\./g, "").replace(/\s+/g, " ").trim();
    
    return normAssigned.includes(normLogged) || normLogged.includes(normAssigned);
  }, [isPlatformCreator, isSubjectTutorOnly, isUserCourseTutor, currentTeacherName, loggedTeacherName]);

  const getStudentGradesForSubject = (studentId: string, subject: string): {
    t1?: number;
    t2?: number;
    t3?: number;
    supletorio?: number;
    teacherName?: string;
  } => {
    const match = grades.find(g => g.studentId === studentId && g.subject === subject);
    if (match) {
      return {
        t1: match.t1,
        t2: match.t2,
        t3: match.t3,
        supletorio: match.supletorio,
        teacherName: match.teacherName
      };
    }
    // Al abrir la plataforma las notas inician vacías para que el docente las ingrese
    return {
      t1: undefined,
      t2: undefined,
      t3: undefined,
      supletorio: undefined,
      teacherName: currentTeacherName
    };
  };

  const handleEditClick = (
    studentId: string, 
    term: 't1' | 't2' | 't3' | 'supletorio', 
    currentVal: number | undefined
  ) => {
    if (!canEditGradesForSelectedSubject) {
      setTutorPermissionAlert(`Acceso protegido: Las calificaciones de "${selectedSubject}" solamente pueden ser subidas y asentadas por el Docente Tutor de este curso (${selectedCourseTutor}).`);
      setTimeout(() => setTutorPermissionAlert(null), 5000);
      return;
    }
    setEditingCell({ studentId, term });
    // Si la celda tiene valor, mostrarlo; si está vacía, dejar campo limpio
    setTempVal(currentVal !== undefined ? currentVal.toString() : '');
  };

  const handleSaveCell = (studentId: string, term: 't1' | 't2' | 't3' | 'supletorio') => {
    if (tempVal.trim() === '') {
      // Dejar vacía (undefined)
      onUpdateGrade(studentId, selectedSubject, term, undefined, currentTeacherName);
      setEditingCell(null);
      return;
    }

    const valNum = parseFloat(tempVal.replace(',', '.'));
    if (!isNaN(valNum) && valNum >= 0 && valNum <= 10.0) {
      const roundedVal = Math.round(valNum * 100) / 100;
      onUpdateGrade(studentId, selectedSubject, term, roundedVal, currentTeacherName);
    }
    setEditingCell(null);
  };

  const [showEncerarModal, setShowEncerarModal] = useState<boolean>(false);
  const [encerarTerm, setEncerarTerm] = useState<'all' | 't1' | 't2' | 't3'>('all');

  const handleEncerarGrades = (scope: 'all' | 't1' | 't2' | 't3') => {
    if (!isPlatformCreator) {
      alert('Acción restringida: Solamente el Creador de la Plataforma (MSc. Andrés R. Carvajal P.) puede ejecutar el encerado masivo de calificaciones.');
      return;
    }
    courseStudents.forEach(st => {
      if (scope === 'all') {
        onUpdateGrade(st.id, selectedSubject, 't1', 0, currentTeacherName);
        onUpdateGrade(st.id, selectedSubject, 't2', 0, currentTeacherName);
        onUpdateGrade(st.id, selectedSubject, 't3', 0, currentTeacherName);
        onUpdateGrade(st.id, selectedSubject, 'supletorio', undefined, currentTeacherName);
      } else {
        onUpdateGrade(st.id, selectedSubject, scope, 0, currentTeacherName);
      }
    });
    setShowEncerarModal(false);
    setAssignmentNotice(`Se han encerado (0.00) exitosamente las calificaciones (${scope === 'all' ? 'Todos los trimestres' : scope.toUpperCase()}) para ${selectedCourse} • ${selectedSubject}.`);
    setTimeout(() => {
      setAssignmentNotice(null);
    }, 4000);
  };

  const handleKeyPress = (e: React.KeyboardEvent, studentId: string, term: 't1' | 't2' | 't3' | 'supletorio') => {
    if (e.key === 'Enter') {
      handleSaveCell(studentId, term);
    } else if (e.key === 'Escape') {
      setEditingCell(null);
    }
  };

  // Compute stats for current course and subject
  const statistics = useMemo(() => {
    let totalScore = 0;
    let validGradesCount = 0;
    let approvedCount = 0;
    let supletorioCount = 0;
    let failedCount = 0;
    let unenteredCount = 0;

    courseStudents.forEach(st => {
      const g = getStudentGradesForSubject(st.id, selectedSubject);
      const isUnentered = g.t1 === undefined && g.t2 === undefined && g.t3 === undefined && g.supletorio === undefined;
      
      const filledTerms = [g.t1, g.t2, g.t3].filter((v): v is number => v !== undefined);
      const avg = filledTerms.length > 0 ? (filledTerms.reduce((a, b) => a + b, 0) / filledTerms.length) : 0;

      if (isUnentered) {
        unenteredCount++;
      } else {
        totalScore += avg;
        validGradesCount++;

        if (avg >= 7.0) {
          approvedCount++;
        } else if (g.supletorio !== undefined && g.supletorio >= 7.0) {
          approvedCount++;
        } else if (g.supletorio !== undefined && g.supletorio < 7.0) {
          failedCount++;
        } else {
          supletorioCount++;
        }
      }
    });

    const average = validGradesCount > 0 ? (totalScore / validGradesCount) : 0;

    return {
      total: courseStudents.length,
      average: Math.round(average * 100) / 100,
      approvedCount,
      supletorioCount,
      failedCount,
      unenteredCount
    };
  }, [courseStudents, selectedSubject, grades]);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 shadow-xs" id="subject-matrix-container">
      {/* Header & Filter Controls Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between border-b border-slate-200 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded border border-indigo-200 tracking-wider uppercase inline-flex items-center gap-1">
              <Sparkles size={10} className="text-indigo-600" /> Registro Oficial de Calificaciones
            </span>
            {loggedCourse && (
              <span className="text-[10px] bg-emerald-50 text-emerald-700 font-semibold px-2 py-0.5 rounded border border-emerald-200">
                Curso Activo: {loggedCourse}
              </span>
            )}
          </div>
          <h3 className="font-bold text-sm sm:text-base text-slate-800 flex items-center gap-2 mt-1">
            <FileSpreadsheet size={18} className="text-indigo-600 shrink-0" /> 
            <span>Matriz de Calificaciones por Trimestre, Notas Finales y Supletorio</span>
          </h3>
        </div>

        {/* Filter Selection Controls */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-50/80 p-2.5 rounded-xl border border-slate-200 shadow-2xs">
          {/* 1. Course Selector */}
          <div className="flex items-center space-x-1.5">
            <label className="text-xs text-slate-600 font-bold flex items-center gap-1">
              <GraduationCap size={13} className="text-indigo-600" /> Curso:
            </label>
            <select
              id="subject-matrix-course-select"
              value={selectedCourse}
              onChange={(e) => {
                setSelectedCourse(e.target.value);
                setEditingCell(null);
              }}
              className="text-xs p-1.5 px-2.5 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-slate-800 cursor-pointer max-w-[200px] truncate shadow-2xs"
            >
              {selectableCoursesList.map(c => (
                <option key={c.id || c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* 2. Subject Selector */}
          <div className="flex items-center space-x-1.5">
            <label className="text-xs text-slate-600 font-bold flex items-center gap-1">
              <BookOpen size={13} className="text-indigo-600" /> Asignatura:
            </label>
            <select
              id="subject-matrix-select"
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setEditingCell(null);
              }}
              className={`text-xs p-1.5 px-2.5 bg-white border rounded-lg focus:outline-none focus:ring-2 font-extrabold cursor-pointer max-w-[210px] truncate shadow-2xs ${
                isSubjectTutorOnly 
                  ? 'border-amber-400 text-amber-950 focus:ring-amber-500 bg-amber-50/50' 
                  : 'border-slate-300 text-indigo-900 focus:ring-indigo-500'
              }`}
            >
              {selectableSubjectsList.map(subj => {
                const isTutorSub = isTutorOnlySubject(subj);
                return (
                  <option key={subj} value={subj}>
                    {subj} {isTutorSub ? '👑 [Docente Tutor]' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {/* 3. Docente de Asignatura Selector (Escoger el docente correspondiente) */}
          <div className="flex items-center space-x-1.5">
            <label className="text-xs text-slate-600 font-bold flex items-center gap-1">
              <UserCheck size={13} className="text-emerald-600" /> Docente de Asignatura:
            </label>

            {isSubjectTutorOnly ? (
              <div 
                className="flex items-center gap-1.5 p-1.5 px-3 bg-amber-50 border border-amber-300 rounded-lg text-xs font-bold text-amber-900 shadow-2xs max-w-[250px] truncate"
                title={`Materia asignada por ley al Docente Tutor (${selectedCourseTutor})`}
              >
                <Lock size={12} className="text-amber-600 shrink-0" />
                <span className="truncate">{selectedCourseTutor}</span>
                <span className="text-[9.5px] bg-amber-200 text-amber-900 font-extrabold px-1.5 py-0.2 rounded shrink-0">Tutor</span>
              </div>
            ) : !isCustomTeacher ? (
              <div className="relative">
                <select
                  id="subject-matrix-teacher-select"
                  disabled={!isPlatformCreator}
                  value={currentTeacherName}
                  onChange={(e) => handleTeacherSelectionChange(e.target.value)}
                  className="text-xs p-1.5 pl-2.5 pr-7 bg-white border border-emerald-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 font-black text-emerald-900 cursor-pointer shadow-2xs max-w-[230px] truncate"
                  title="Seleccione el Docente correspondiente a este curso y asignatura"
                >
                  <optgroup label="Docentes de la Institución">
                    {teachersList.map(t => (
                      <option key={t.id || t.name} value={t.name}>
                        {t.name} {t.specialty ? `(${t.specialty})` : ''}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Opciones Adicionales">
                    <option value="__custom__">✏️ Ingresar Otro Docente Personalizado...</option>
                  </optgroup>
                </select>
                <ChevronDown size={12} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <input
                  id="subject-matrix-teacher-input"
                  type="text"
                  value={currentTeacherName}
                  onChange={(e) => setCurrentTeacherName(e.target.value)}
                  onBlur={(e) => handleCustomTeacherBlur(e.target.value)}
                  className="text-xs p-1.5 px-2.5 bg-white border border-emerald-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 font-black text-emerald-900 w-48 shadow-2xs"
                  placeholder="Nombre del docente"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setIsCustomTeacher(false)}
                  title="Volver a lista de docentes registrados"
                  className="p-1 text-slate-400 hover:text-slate-600 rounded bg-slate-100 border border-slate-200"
                >
                  <Users size={13} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tutor Exclusivity Status Banner */}
      {isSubjectTutorOnly && (
        <div className={`p-3 rounded-xl border text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shadow-2xs animate-fade-in ${
          canEditGradesForSelectedSubject 
            ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950'
            : 'bg-amber-50/95 border-amber-300 text-amber-950'
        }`}>
          <div className="flex items-center gap-2 font-bold">
            {canEditGradesForSelectedSubject ? (
              <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            ) : (
              <Lock size={16} className="text-amber-600 shrink-0" />
            )}
            <span>
              <strong>Materia Exclusiva de Tutoría:</strong> {selectedSubject} — {canEditGradesForSelectedSubject ? (
                <span>Habilitado para ingresar y asentar notas como <strong>Docente Tutor asignado ({selectedCourseTutor})</strong></span>
              ) : (
                <span>Acceso restringido. Estas notas <strong>solamente pueden ser subidas por el Docente Tutor ({selectedCourseTutor})</strong> de {selectedCourse}.</span>
              )}
            </span>
          </div>
          {!canEditGradesForSelectedSubject && (
            <span className="text-[10px] bg-amber-200/80 text-amber-900 font-mono font-bold px-2 py-0.5 rounded-full border border-amber-300 shrink-0">
              🔒 Solo Lectura
            </span>
          )}
        </div>
      )}

      {/* Tutor Permission Alert Toast */}
      {tutorPermissionAlert && (
        <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-900 flex items-center justify-between shadow-sm animate-shake">
          <div className="flex items-center gap-2 font-bold">
            <AlertCircle size={16} className="text-rose-600 shrink-0" />
            <span>{tutorPermissionAlert}</span>
          </div>
          <button 
            type="button" 
            onClick={() => setTutorPermissionAlert(null)}
            className="text-rose-600 hover:text-rose-800 text-xs font-bold underline ml-2 cursor-pointer"
          >
            Entendido
          </button>
        </div>
      )}

      {/* Assignment Feedback Badge */}
      {assignmentNotice && (
        <div className="p-2 px-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 flex items-center justify-between animate-fade-in shadow-2xs">
          <div className="flex items-center gap-1.5 font-semibold">
            <CheckCircle2 size={14} className="text-emerald-600" />
            <span>{assignmentNotice} para <strong>{selectedCourse}</strong> • <strong>{selectedSubject}</strong></span>
          </div>
          <span className="text-[10px] text-emerald-600 font-mono">Actualizado en el Sistema Central</span>
        </div>
      )}

      {/* Mini Info banner explaining grading */}
      <div className="p-3 bg-indigo-50/60 border border-indigo-150 rounded-xl text-[11.5px] text-indigo-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
        <div className="flex items-start space-x-2.5 leading-relaxed">
          <Info size={16} className="shrink-0 mt-0.5 text-indigo-600" />
          <div>
            <strong>Ingreso Trimestral con Dos Decimales:</strong> Las notas inician enceradas (0.00) y admiten dos decimales (ej: 8.75, 9.50). Haga clic en las celdas de <strong>PRIMER TRIMESTRE</strong>, <strong>SEGUNDO TRIMESTRE</strong>, <strong>TERCER TRIMESTRE</strong> y <strong>SUPLETORIO</strong> para asentarlas. La columna <strong>NOTAS FINALES</strong> calcula de forma automática el promedio oficial con dos decimales <span className="inline-flex items-center gap-1 font-mono text-[10px] bg-amber-100 text-amber-900 px-1 rounded font-bold border border-amber-300"><Lock size={9} /> ((T1+T2+T3)/3)</span>.
          </div>
        </div>

        {isPlatformCreator ? (
          <button
            type="button"
            id="btn-encerar-grades-creator"
            onClick={() => setShowEncerarModal(true)}
            className="shrink-0 self-end sm:self-center p-1.5 px-3 bg-white hover:bg-rose-50 active:bg-rose-100 border border-slate-300 hover:border-rose-300 text-slate-700 hover:text-rose-700 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer"
            title="Encerar calificaciones de este curso / asignatura a 0.00 (Autorizado para Creador)"
          >
            <RotateCcw size={12} className="text-slate-500 hover:text-rose-600" />
            <span>Encerar Notas (0.00)</span>
            <span className="text-[9px] bg-indigo-100 text-indigo-800 px-1 py-0.2 rounded font-mono font-bold">Creador</span>
          </button>
        ) : (
          <div 
            className="shrink-0 self-end sm:self-center p-1.5 px-3 bg-slate-100 border border-slate-200 text-slate-400 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-not-allowed select-none"
            title="El botón encerar notas solamente puede ser activado por el Creador de la plataforma (MSc. Andrés R. Carvajal P.)"
          >
            <Lock size={12} className="text-slate-400" />
            <span>Encerar Notas</span>
            <span className="text-[9px] bg-slate-200 text-slate-500 px-1 py-0.2 rounded font-mono">Solo Creador</span>
          </div>
        )}
      </div>

      {/* Modal de confirmación para Encerar Calificaciones */}
      {showEncerarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-rose-100 text-rose-700 rounded-xl">
                <RotateCcw size={22} />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Encerar Calificaciones</h3>
                <p className="text-xs text-slate-500 font-medium">
                  {selectedCourse} • {selectedSubject}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Esta acción establecerá en <strong>cero (0.00)</strong> las calificaciones seleccionadas para todos los estudiantes de este curso en la materia indicada.
            </p>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 block">Seleccione el alcance a encerar:</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'all', label: 'Todos los Trimestres (T1, T2, T3)' },
                  { id: 't1', label: 'Solo 1er Trimestre (T1)' },
                  { id: 't2', label: 'Solo 2do Trimestre (T2)' },
                  { id: 't3', label: 'Solo 3er Trimestre (T3)' }
                ].map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setEncerarTerm(opt.id as any)}
                    className={`p-2 rounded-lg text-xs font-bold text-left border transition-all cursor-pointer ${
                      encerarTerm === opt.id
                        ? 'bg-rose-50 text-rose-800 border-rose-300 ring-1 ring-rose-400'
                        : 'bg-slate-50 text-slate-700 border-slate-250 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-150">
              <button
                type="button"
                onClick={() => setShowEncerarModal(false)}
                className="p-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg cursor-pointer transition-all"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleEncerarGrades(encerarTerm)}
                className="p-2 px-4 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white text-xs font-bold rounded-lg shadow-xs cursor-pointer transition-all flex items-center gap-1.5"
              >
                <Check size={14} />
                <span>Confirmar y Encerar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Spreadsheet Matrix Grid */}
      <div className="overflow-x-auto rounded-xl border border-slate-250 shadow-2xs">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50/90 text-slate-600 font-extrabold border-b border-slate-250 uppercase tracking-wider text-center text-[10px]">
              <th className="text-left py-3 px-4 w-[240px]">Estudiante ({courseStudents.length})</th>
              <th className="py-3 px-3 w-[105px] text-indigo-900 bg-indigo-50/30 border-x border-slate-200">PRIMER TRIMESTRE</th>
              <th className="py-3 px-3 w-[105px] text-indigo-900 bg-indigo-50/30 border-r border-slate-200">SEGUNDO TRIMESTRE</th>
              <th className="py-3 px-3 w-[105px] text-indigo-900 bg-indigo-50/30 border-r border-slate-200">TERCER TRIMESTRE</th>
              <th className="py-3 px-3 w-[120px] text-slate-800 bg-amber-50/70 border-r border-slate-200" title="Promedio automático protegido de los 3 trimestres">
                <div className="flex items-center justify-center gap-1">
                  <Lock size={10} className="text-amber-700" />
                  <span>NOTAS FINALES</span>
                </div>
              </th>
              <th className="py-3 px-3 w-[110px] text-rose-900 bg-rose-50/40 border-r border-slate-200">SUPLETORIO</th>
              <th className="py-3 px-4 w-[140px]">Estado / Dictamen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {courseStudents.map((student) => {
              const studentSubjectGrade = getStudentGradesForSubject(student.id, selectedSubject);
              const g1 = studentSubjectGrade.t1;
              const g2 = studentSubjectGrade.t2;
              const g3 = studentSubjectGrade.t3;
              
              const enteredGrades = [g1, g2, g3].filter((v): v is number => v !== undefined);
              const calculatedAvg = enteredGrades.length > 0
                ? enteredGrades.reduce((a, b) => a + b, 0) / enteredGrades.length
                : 0;
              const finalGradeDisplay = calculatedAvg;
              
              const supletorioVal = studentSubjectGrade.supletorio;
              const isUnentered = g1 === undefined && g2 === undefined && g3 === undefined && supletorioVal === undefined;
              
              // LOEI Pass/Fail logic
              let isPassed = false;
              let isPassedBySupletorio = false;
              let isRequiresSupletorio = false;
              let isReprobado = false;

              if (!isUnentered) {
                if (finalGradeDisplay >= 7.0) {
                  isPassed = true;
                } else if (supletorioVal !== undefined && supletorioVal >= 7.0) {
                  isPassed = true;
                  isPassedBySupletorio = true;
                } else if (supletorioVal !== undefined && supletorioVal < 7.0) {
                  isReprobado = true;
                } else {
                  isRequiresSupletorio = true;
                }
              }

              return (
                <tr 
                  key={student.id} 
                  className={`hover:bg-slate-50/80 transition-colors ${
                    isRequiresSupletorio ? 'bg-amber-50/20' : isReprobado ? 'bg-rose-50/20' : ''
                  }`}
                >
                  {/* Photo & Name */}
                  <td className="py-2.5 px-4 flex items-center space-x-3">
                    <img 
                      src={student.photoUrl} 
                      alt={student.name} 
                      className="w-8 h-8 rounded-full object-cover border border-slate-250 shadow-2xs shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="font-bold text-slate-800 block leading-tight truncate">{student.name}</span>
                      <span className="text-[9.5px] text-slate-400 font-mono flex items-center gap-1">
                        <span>{student.grade || selectedCourse}</span>
                        {student.accessCode && <span className="bg-slate-100 px-1 rounded text-slate-600 font-bold">{student.accessCode}</span>}
                      </span>
                    </div>
                  </td>

                  {/* PRIMER TRIMESTRE */}
                  <td className="py-2 px-2.5 font-mono text-center border-x border-slate-150">
                    {editingCell?.studentId === student.id && editingCell?.term === 't1' ? (
                      <input
                        id={`cell-edit-${student.id}-t1`}
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        value={tempVal}
                        onChange={(e) => setTempVal(e.target.value)}
                        onBlur={() => handleSaveCell(student.id, 't1')}
                        onKeyDown={(e) => handleKeyPress(e, student.id, 't1')}
                        placeholder="0.00"
                        className="w-18 p-1 bg-white border-2 border-indigo-600 text-center font-mono font-bold rounded text-slate-900 shadow-sm"
                        autoFocus
                      />
                    ) : (
                      <button 
                        id={`grade-${student.id}-t1`}
                        onClick={() => handleEditClick(student.id, 't1', g1)}
                        title={
                          !canEditGradesForSelectedSubject 
                            ? `Asignatura exclusiva del Docente Tutor (${selectedCourseTutor}). Clic para ver detalles.`
                            : "Clic para ingresar nota de 1er Trimestre con hasta dos decimales (Presione Enter para guardar)"
                        }
                        className={`w-full py-1.5 rounded font-bold font-mono text-xs transition-all border flex items-center justify-center gap-1 ${
                          !canEditGradesForSelectedSubject
                            ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                            : g1 === undefined
                              ? 'bg-slate-50/70 text-slate-400 border-dashed border-slate-300 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-400'
                              : g1 === 0
                                ? 'bg-slate-100 text-slate-600 border-slate-250 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-300'
                                : g1 < 7.0 
                                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100' 
                                  : 'bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {!canEditGradesForSelectedSubject && <Lock size={10} className="text-amber-500 shrink-0" />}
                        <span>{g1 !== undefined ? g1.toFixed(2) : '—'}</span>
                      </button>
                    )}
                  </td>

                  {/* SEGUNDO TRIMESTRE */}
                  <td className="py-2 px-2.5 font-mono text-center border-r border-slate-150">
                    {editingCell?.studentId === student.id && editingCell?.term === 't2' ? (
                      <input
                        id={`cell-edit-${student.id}-t2`}
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        value={tempVal}
                        onChange={(e) => setTempVal(e.target.value)}
                        onBlur={() => handleSaveCell(student.id, 't2')}
                        onKeyDown={(e) => handleKeyPress(e, student.id, 't2')}
                        placeholder="0.00"
                        className="w-18 p-1 bg-white border-2 border-indigo-600 text-center font-mono font-bold rounded text-slate-900 shadow-sm"
                        autoFocus
                      />
                    ) : (
                      <button 
                        id={`grade-${student.id}-t2`}
                        onClick={() => handleEditClick(student.id, 't2', g2)}
                        title={
                          !canEditGradesForSelectedSubject 
                            ? `Asignatura exclusiva del Docente Tutor (${selectedCourseTutor}). Clic para ver detalles.`
                            : "Clic para ingresar nota de 2do Trimestre con hasta dos decimales (Presione Enter para guardar)"
                        }
                        className={`w-full py-1.5 rounded font-bold font-mono text-xs transition-all border flex items-center justify-center gap-1 ${
                          !canEditGradesForSelectedSubject
                            ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                            : g2 === undefined
                              ? 'bg-slate-50/70 text-slate-400 border-dashed border-slate-300 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-400'
                              : g2 === 0
                                ? 'bg-slate-100 text-slate-600 border-slate-250 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-300'
                                : g2 < 7.0 
                                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100' 
                                  : 'bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {!canEditGradesForSelectedSubject && <Lock size={10} className="text-amber-500 shrink-0" />}
                        <span>{g2 !== undefined ? g2.toFixed(2) : '—'}</span>
                      </button>
                    )}
                  </td>

                  {/* TERCER TRIMESTRE */}
                  <td className="py-2 px-2.5 font-mono text-center border-r border-slate-150">
                    {editingCell?.studentId === student.id && editingCell?.term === 't3' ? (
                      <input
                        id={`cell-edit-${student.id}-t3`}
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        value={tempVal}
                        onChange={(e) => setTempVal(e.target.value)}
                        onBlur={() => handleSaveCell(student.id, 't3')}
                        onKeyDown={(e) => handleKeyPress(e, student.id, 't3')}
                        placeholder="0.00"
                        className="w-18 p-1 bg-white border-2 border-indigo-600 text-center font-mono font-bold rounded text-slate-900 shadow-sm"
                        autoFocus
                      />
                    ) : (
                      <button 
                        id={`grade-${student.id}-t3`}
                        onClick={() => handleEditClick(student.id, 't3', g3)}
                        title={
                          !canEditGradesForSelectedSubject 
                            ? `Asignatura exclusiva del Docente Tutor (${selectedCourseTutor}). Clic para ver detalles.`
                            : "Clic para ingresar nota de 3er Trimestre con hasta dos decimales (Presione Enter para guardar)"
                        }
                        className={`w-full py-1.5 rounded font-bold font-mono text-xs transition-all border flex items-center justify-center gap-1 ${
                          !canEditGradesForSelectedSubject
                            ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                            : g3 === undefined
                              ? 'bg-slate-50/70 text-slate-400 border-dashed border-slate-300 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-400'
                              : g3 === 0
                                ? 'bg-slate-100 text-slate-600 border-slate-250 hover:bg-indigo-50 hover:text-indigo-800 hover:border-indigo-300'
                                : g3 < 7.0 
                                  ? 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100' 
                                  : 'bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                        }`}
                      >
                        {!canEditGradesForSelectedSubject && <Lock size={10} className="text-amber-500 shrink-0" />}
                        <span>{g3 !== undefined ? g3.toFixed(2) : '—'}</span>
                      </button>
                    )}
                  </td>

                  {/* NOTAS FINALES (Promedio Automático de los Trimestres - Celda Inaccesible / Solo Lectura) */}
                  <td className="py-2 px-2.5 font-mono text-center border-r border-slate-150 bg-amber-50/40">
                    <div 
                      id={`grade-${student.id}-final`}
                      title="Promedio Anual Oficial: Calculado automáticamente de los trimestres registrados. Celda protegida."
                      className={`w-full py-1.5 rounded font-mono font-black text-xs border select-none cursor-default flex items-center justify-center gap-1 ${
                        isUnentered
                          ? 'bg-slate-50 text-slate-400 border-slate-200'
                          : finalGradeDisplay < 7.0 
                            ? 'bg-amber-100/80 text-amber-900 border-amber-300' 
                            : 'bg-indigo-50/80 text-indigo-900 border-indigo-200'
                      }`}
                    >
                      <Lock size={10} className="opacity-40 shrink-0" />
                      <span>{isUnentered ? '—' : finalGradeDisplay.toFixed(2)}</span>
                    </div>
                  </td>

                  {/* SUPLETORIO */}
                  <td className="py-2 px-2.5 font-mono text-center border-r border-slate-150 bg-rose-50/20">
                    {editingCell?.studentId === student.id && editingCell?.term === 'supletorio' ? (
                      <input
                        id={`cell-edit-${student.id}-supletorio`}
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        value={tempVal}
                        onChange={(e) => setTempVal(e.target.value)}
                        onBlur={() => handleSaveCell(student.id, 'supletorio')}
                        onKeyDown={(e) => handleKeyPress(e, student.id, 'supletorio')}
                        placeholder="7.00"
                        className="w-18 p-1 bg-white border-2 border-rose-600 text-center font-mono font-black rounded text-rose-900 shadow-sm"
                        autoFocus
                      />
                    ) : (
                      <button 
                        id={`grade-${student.id}-supletorio`}
                        onClick={() => handleEditClick(student.id, 'supletorio', supletorioVal)}
                        title={
                          !canEditGradesForSelectedSubject 
                            ? `Asignatura exclusiva del Docente Tutor (${selectedCourseTutor}). Clic para ver detalles.`
                            : "Clic para registrar nota de Examen Supletorio con dos decimales"
                        }
                        className={`w-full py-1.5 rounded font-mono text-xs font-bold transition-all border flex items-center justify-center gap-1 ${
                          !canEditGradesForSelectedSubject
                            ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
                            : supletorioVal !== undefined
                              ? supletorioVal >= 7.0
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                                : 'bg-rose-100 text-rose-800 border-rose-300 hover:bg-rose-200'
                              : isUnentered
                                ? 'bg-slate-50/60 text-slate-400 border-transparent hover:border-slate-200 hover:text-slate-600'
                                : finalGradeDisplay < 7.0
                                  ? 'bg-amber-50 text-amber-700 border-dashed border-amber-300 hover:bg-amber-100'
                                  : 'bg-slate-50/60 text-slate-400 border-transparent hover:border-slate-200 hover:text-slate-600'
                        }`}
                      >
                        {!canEditGradesForSelectedSubject && <Lock size={10} className="text-amber-500 shrink-0" />}
                        <span>{supletorioVal !== undefined ? supletorioVal.toFixed(2) : isUnentered ? '—' : finalGradeDisplay < 7.0 ? 'Pendiente' : '—'}</span>
                      </button>
                    )}
                  </td>

                  {/* Status Pills */}
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex justify-center">
                      {isUnentered ? (
                        <span className="text-[9.5px] uppercase font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-300 flex items-center justify-center gap-1">
                          <Clock size={11} className="text-slate-500" /> Sin Calificaciones
                        </span>
                      ) : isPassedBySupletorio ? (
                        <span className="text-[9.5px] uppercase font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md border border-emerald-300 flex items-center justify-center gap-1">
                          <Check size={11} className="text-emerald-700" /> Aprobado (Supletorio)
                        </span>
                      ) : isPassed ? (
                        <span className="text-[9.5px] uppercase font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-200 flex items-center justify-center gap-1">
                          <Check size={11} className="text-emerald-600" /> Aprobado
                        </span>
                      ) : isRequiresSupletorio ? (
                        <span className="text-[9.5px] uppercase font-black bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md border border-amber-300 flex items-center justify-center gap-1 animate-pulse">
                          <AlertCircle size={11} className="text-amber-700" /> Supletorio
                        </span>
                      ) : (
                        <span className="text-[9.5px] uppercase font-black bg-rose-100 text-rose-800 px-2 py-0.5 rounded-md border border-rose-300 flex items-center justify-center gap-1">
                          <AlertCircle size={11} className="text-rose-700" /> Reprobado / Remedial
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}

            {courseStudents.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 text-xs">
                  No se encontraron estudiantes matriculados en <strong>{selectedCourse}</strong>.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Summary Footer Analytics */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-50 border border-slate-200 rounded-xl p-3.5 px-4 text-xs text-slate-600 gap-3">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <Users size={14} className="text-indigo-600" />
            <span>Nómina: <strong className="text-slate-800 font-bold">{statistics.total}</strong> estudiantes</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Sparkles size={14} className="text-amber-500" />
            <span>Promedio del Curso: <strong className="text-indigo-900 font-mono font-bold">{statistics.average.toFixed(2)}/10.0</strong></span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {statistics.unenteredCount > 0 && (
            <span className="text-[11px] bg-slate-150 text-slate-700 font-bold px-2 py-0.5 rounded border border-slate-300">
              Sin Notas (0.0): {statistics.unenteredCount}
            </span>
          )}
          <span className="text-[11px] bg-emerald-100/70 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200">
            Aprobados: {statistics.approvedCount}
          </span>
          {statistics.supletorioCount > 0 && (
            <span className="text-[11px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded border border-amber-200">
              En Supletorio: {statistics.supletorioCount}
            </span>
          )}
          {statistics.failedCount > 0 && (
            <span className="text-[11px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded border border-rose-200">
              Reprobados: {statistics.failedCount}
            </span>
          )}
          <div className="pl-2 border-l border-slate-300 text-[11px] text-slate-500">
            Docente: <strong className="text-slate-700 font-bold">{currentTeacherName}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
