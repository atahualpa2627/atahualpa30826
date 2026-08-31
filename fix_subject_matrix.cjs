const fs = require('fs');

let content = fs.readFileSync('src/components/SubjectMatrix.tsx', 'utf8');

// 1. Move isPlatformCreator up, right after teachersList
const platformCreatorBlock = `  // Plataforma creator check: MSc. Andrés R. Carvajal P. / SuperAdmin
  const isPlatformCreator = useMemo(() => {
    if (!loggedTeacherName) return true; // Default admin / creator view
    const norm = loggedTeacherName.toLowerCase();
    return norm.includes('andrés carvajal') || norm.includes('andres carvajal') || norm.includes('carvajal') || norm.includes('rector') || norm.includes('creador') || norm.includes('director');
  }, [loggedTeacherName]);`;

// Remove it from its original place
content = content.replace(platformCreatorBlock, '');

// Insert it after teachersList
content = content.replace(
  `  }, [propsTeachers]);`,
  `  }, [propsTeachers]);

${platformCreatorBlock}`
);

// 2. Add selectableCoursesList after isPlatformCreator
const selectableCoursesBlock = `

  // Helper to normalize course string for flexible matching
  const isCourseMatch = (grade: string | undefined, targetCourse: string | null) => {
    if (!grade || !targetCourse) return false;
    const normGrade = grade.toLowerCase().replace(/\\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    const normTarget = targetCourse.toLowerCase().replace(/\\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    return normGrade === normTarget || grade === targetCourse;
  };

  const selectableCoursesList = useMemo<CourseItem[]>(() => {
    if (isPlatformCreator) return coursesList;
    
    const normLogged = loggedTeacherName ? loggedTeacherName.toLowerCase().trim().replace(/lic\\.|prof\\.|msc\\.|dra\\.|dr\\./g, "").replace(/\\s+/g, " ").trim() : '';
    const teacher = teachersList.find(t => {
      const normT = t.name.toLowerCase().trim().replace(/lic\\.|prof\\.|msc\\.|dra\\.|dr\\./g, "").replace(/\\s+/g, " ").trim();
      return normT === normLogged || normT.includes(normLogged) || normLogged.includes(normT);
    });
    
    return coursesList.filter(c => {
      const normTutor = c.tutorDocente ? c.tutorDocente.toLowerCase().trim().replace(/lic\\.|prof\\.|msc\\.|dra\\.|dr\\./g, "").replace(/\\s+/g, " ").trim() : '';
      if (normLogged && (normTutor === normLogged || normTutor.includes(normLogged) || normLogged.includes(normTutor))) return true;
      
      if (teacher && teacher.assignedCourses) {
        if (teacher.assignedCourses.some(ac => isCourseMatch(c.name, ac))) return true;
      }
      return false;
    });
  }, [coursesList, isPlatformCreator, loggedTeacherName, teachersList]);`;

// Remove original isCourseMatch since we moved it up
content = content.replace(
`  // Helper to normalize course string for flexible matching
  const isCourseMatch = (grade: string | undefined, targetCourse: string | null) => {
    if (!grade || !targetCourse) return false;
    const normGrade = grade.toLowerCase().replace(/\\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    const normTarget = targetCourse.toLowerCase().replace(/\\s+/g, "").replace(/-/g, "").replace(/de/g, "").replace(/básica/g, "basica").replace(/bachillerato/g, "bach");
    return normGrade === normTarget || grade === targetCourse;
  };`, '');

content = content.replace(
  `${platformCreatorBlock}`,
  `${platformCreatorBlock}
${selectableCoursesBlock}`
);

// 3. Update initialCourse to use selectableCoursesList
content = content.replace(
  `if (coursesList.length > 0) return coursesList[0].name;`,
  `if (selectableCoursesList.length > 0) return selectableCoursesList[0].name;`
);
content = content.replace(
  `  }, [loggedCourse, coursesList, students]);`,
  `  }, [loggedCourse, selectableCoursesList, students]);`
);


// 4. In the UI dropdown for courses, use selectableCoursesList instead of coursesList
// Wait, the UI doesn't use coursesList directly for the dropdown? Let's check how the UI renders course dropdown.
// Let's replace coursesList.map with selectableCoursesList.map in the dropdown (if it exists)
content = content.replace(
  `{coursesList.map(c => (`,
  `{selectableCoursesList.map(c => (`
);


// 5. Update canEditGradesForSelectedSubject
const canEditGradesBlockOld = `  // Determine if active user has permission to enter grades for the selected subject
  const canEditGradesForSelectedSubject = useMemo(() => {
    if (isPlatformCreator) return true;
    if (isSubjectTutorOnly) {
      return isUserCourseTutor;
    }
    return true; // Regular subjects allow grading
  }, [isPlatformCreator, isSubjectTutorOnly, isUserCourseTutor]);`;

const canEditGradesBlockNew = `  // Determine if active user has permission to enter grades for the selected subject
  const canEditGradesForSelectedSubject = useMemo(() => {
    if (isPlatformCreator) return true;
    if (isSubjectTutorOnly) return isUserCourseTutor;
    
    if (!loggedTeacherName) return true;
    
    const assignedT = currentTeacherName;
    const normLogged = loggedTeacherName.toLowerCase().trim().replace(/lic\\.|prof\\.|msc\\.|dra\\.|dr\\./g, "").replace(/\\s+/g, " ").trim();
    const normAssigned = assignedT.toLowerCase().trim().replace(/lic\\.|prof\\.|msc\\.|dra\\.|dr\\./g, "").replace(/\\s+/g, " ").trim();
    
    return normAssigned.includes(normLogged) || normLogged.includes(normAssigned);
  }, [isPlatformCreator, isSubjectTutorOnly, isUserCourseTutor, currentTeacherName, loggedTeacherName]);`;

content = content.replace(canEditGradesBlockOld, canEditGradesBlockNew);


// 6. Restrict availableSubjects -> selectableSubjectsList
// We need to define resolveAssignedTeacher early, or just filter it before rendering the dropdown.
// Let's define selectableSubjectsList right before the UI, since resolveAssignedTeacher is already defined by then.

const selectableSubjectsBlock = `
  const selectableSubjectsList = useMemo<string[]>(() => {
    if (isPlatformCreator) return availableSubjects;
    
    return availableSubjects.filter(subj => {
      const isTutorSubj = isTutorOnlySubject(subj);
      if (isTutorSubj) return isUserCourseTutor;
      
      const assignedT = resolveAssignedTeacher(selectedCourse, subj);
      const normLogged = loggedTeacherName ? loggedTeacherName.toLowerCase().trim().replace(/lic\\.|prof\\.|msc\\.|dra\\.|dr\\./g, "").replace(/\\s+/g, " ").trim() : '';
      const normAssigned = assignedT.toLowerCase().trim().replace(/lic\\.|prof\\.|msc\\.|dra\\.|dr\\./g, "").replace(/\\s+/g, " ").trim();
      
      return normAssigned.includes(normLogged) || normLogged.includes(normAssigned);
    });
  }, [availableSubjects, isPlatformCreator, isUserCourseTutor, selectedCourse, loggedTeacherName, resolveAssignedTeacher]);
`;

content = content.replace(
  `  // Helper for status styling`,
  `${selectableSubjectsBlock}

  // Helper for status styling`
);

// Update initial selected subject if the available ones don't include it.
// Actually we can just change the dropdown to map over selectableSubjectsList
content = content.replace(
  `{availableSubjects.map(subj => {`,
  `{selectableSubjectsList.map(subj => {`
);

// We need to ensure that selectedSubject falls back to a valid one from selectableSubjectsList
// if it's not in it. We can modify the useEffect that checks availableSubjects.
content = content.replace(
  `  // Ensure selected subject belongs to the active course level
  useEffect(() => {
    if (!availableSubjects.includes(selectedSubject)) {
      setSelectedSubject(availableSubjects[0] || SUBJECTS[0]);
    }
  }, [availableSubjects, selectedSubject]);`,
  
  `  // Ensure selected subject belongs to the active course level and is selectable by the teacher
  useEffect(() => {
    if (selectableSubjectsList.length > 0 && !selectableSubjectsList.includes(selectedSubject)) {
      setSelectedSubject(selectableSubjectsList[0]);
    } else if (!availableSubjects.includes(selectedSubject)) {
      setSelectedSubject(availableSubjects[0] || SUBJECTS[0]);
    }
  }, [availableSubjects, selectableSubjectsList, selectedSubject]);`
);


// Finally also disable the teacher dropdown if not creator or not tutor of that subject (so they can't change who is assigned)
content = content.replace(
  `id="subject-matrix-teacher-select"`,
  `id="subject-matrix-teacher-select"\n                  disabled={!isPlatformCreator}`
);

fs.writeFileSync('src/components/SubjectMatrix.tsx', content);
