const fs = require('fs');

let content = fs.readFileSync('src/components/SubjectMatrix.tsx', 'utf8');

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

  // Editing cell state`;

content = content.replace(`  // Editing cell state`, selectableSubjectsBlock);

// One more issue. In lines 159-165, `selectableSubjectsList` is referenced but it's defined way down on line 351!
// We can't reference it before it's defined, and `selectableSubjectsList` depends on `resolveAssignedTeacher`, which depends on `selectedCourse`, etc.
// So we must move the useEffect down after `selectableSubjectsList` is defined.

const useEffectBlock = `  // Ensure selected subject belongs to the active course level and is selectable by the teacher
  useEffect(() => {
    if (selectableSubjectsList.length > 0 && !selectableSubjectsList.includes(selectedSubject)) {
      setSelectedSubject(selectableSubjectsList[0]);
    } else if (!availableSubjects.includes(selectedSubject)) {
      setSelectedSubject(availableSubjects[0] || SUBJECTS[0]);
    }
  }, [availableSubjects, selectableSubjectsList, selectedSubject]);`;

// Remove it from current place
content = content.replace(useEffectBlock, '');

// Insert it right after selectableSubjectsList definition
content = content.replace(
  `  }, [availableSubjects, isPlatformCreator, isUserCourseTutor, selectedCourse, loggedTeacherName, resolveAssignedTeacher]);`,
  `  }, [availableSubjects, isPlatformCreator, isUserCourseTutor, selectedCourse, loggedTeacherName, resolveAssignedTeacher]);

${useEffectBlock}`
);

fs.writeFileSync('src/components/SubjectMatrix.tsx', content);
