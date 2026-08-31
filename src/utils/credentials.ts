/**
 * Utility helper for automatic assignment and generation of teacher access passcodes.
 */

import { TeacherCredential } from '../types';

/**
 * Generates an automatic, unique, structured institutional access key for a teacher based on course & tutor name.
 */
export function generateAutoPasscode(courseName: string, tutorName: string): string {
  const normTutor = tutorName.toLowerCase();
  
  // Master password for platform creator / rector MSc. Andrés Carvajal
  if (normTutor.includes('andrés carvajal') || normTutor.includes('andres carvajal')) {
    return 'Andy220667#12';
  }

  const normCourse = courseName.toLowerCase();
  let code = '2026';
  
  if (normCourse.includes('2do') && normCourse.includes('básica')) code = '2B#2026';
  else if (normCourse.includes('3er') && normCourse.includes('básica')) code = '3B#2026';
  else if (normCourse.includes('4to') && normCourse.includes('básica')) code = '4B#2026';
  else if (normCourse.includes('5to') && normCourse.includes('básica')) code = '5B#2026';
  else if (normCourse.includes('6to') && normCourse.includes('básica')) code = '6B#2026';
  else if (normCourse.includes('7mo') && normCourse.includes('básica')) code = '7B#2026';
  else if (normCourse.includes('8avo') || normCourse.includes('8vo')) code = '8A#2026';
  else if (normCourse.includes('9no')) code = '9A#2026';
  else if (normCourse.includes('10mo') || normCourse.includes('décimo') || normCourse.includes('decimo')) code = '10A#2026';
  else if (normCourse.includes('1er') && normCourse.includes('bachillerato')) code = '1B#Bach';
  else if (normCourse.includes('2do') && normCourse.includes('bachillerato')) code = '2B#Bach';
  else if (normCourse.includes('3er') && normCourse.includes('bachillerato')) code = '3B#Bach';
  else {
    const parts = tutorName.trim().split(' ');
    const surname = parts[parts.length - 1] || 'Docente';
    const cleanSurname = surname.replace(/[^a-zA-Z]/g, '');
    code = `${cleanSurname}#2026`;
  }

  return `Docente${code}`;
}

/**
 * Default list of institutional teacher credentials with automatically assigned unique keys.
 */
export const DEFAULT_TEACHER_CREDENTIALS: TeacherCredential[] = [
  { courseName: "1ro Año de Básica - Paralelo A", tutorName: "Lic. Mariela Garcés", passcode: "Docente1B#2026", updatedAt: new Date().toISOString() },
  { courseName: "2do Año de Básica - Paralelo A", tutorName: "MSc. Mayra Tituaña", passcode: "Docente2B#2026", updatedAt: new Date().toISOString() },
  { courseName: "3ro Año de Básica - Paralelo A", tutorName: "Lic. Patricia Martinez", passcode: "Docente3B#2026", updatedAt: new Date().toISOString() },
  { courseName: "4to Año de Básica - Paralelo A", tutorName: "Lic. Tatiana Cabezas", passcode: "Docente4B#2026", updatedAt: new Date().toISOString() },
  { courseName: "5to Año de Básica - Paralelo A", tutorName: "Prof. Alicia Bolaños", passcode: "Docente5B#2026", updatedAt: new Date().toISOString() },
  { courseName: "6to Año de Básica - Paralelo A", tutorName: "MSc. Juan Vargas", passcode: "Docente6B#2026", updatedAt: new Date().toISOString() },
  { courseName: "7mo Año de Básica - Paralelo A", tutorName: "MSc. Rosa Ortíz", passcode: "Docente7B#2026", updatedAt: new Date().toISOString() },
  { courseName: "8vo Año de Básica - Paralelo A", tutorName: "MSc. Reinaldo Rosado", passcode: "Docente8A#2026", updatedAt: new Date().toISOString() },
  { courseName: "9no Año de Básica - Paralelo A", tutorName: "MSc. Andrés R. Carvajal P.", passcode: "Andy220667#12", updatedAt: new Date().toISOString() },
  { courseName: "10mo Año de Básica - Paralelo A", tutorName: "MSc. Gloria Vasquez", passcode: "Docente10A#2026", updatedAt: new Date().toISOString() },
  { courseName: "1ero de Bachillerato - Paralelo A", tutorName: "Lic. Mónica Nuñez", passcode: "Docente1B#Bach", updatedAt: new Date().toISOString() },
  { courseName: "2do de Bachillerato - Paralelo A", tutorName: "Ing. Diana Pineda", passcode: "Docente2B#Bach", updatedAt: new Date().toISOString() },
  { courseName: "3ero de Bachillerato - Paralelo A", tutorName: "Lic. Diego Lapuerta", passcode: "Docente3B#Bach", updatedAt: new Date().toISOString() }
];

/**
 * Ensures all courses in a credentials array have auto-assigned keys (replaces generic or missing keys).
 */
export function autoAssignAllCredentials(currentCredentials: TeacherCredential[]): TeacherCredential[] {
  const updated = [...currentCredentials];
  
  // Ensure default courses exist
  for (const def of DEFAULT_TEACHER_CREDENTIALS) {
    const idx = updated.findIndex(c => c.courseName.toLowerCase().replace(/\s+/g, '') === def.courseName.toLowerCase().replace(/\s+/g, ''));
    if (idx === -1) {
      updated.push({
        ...def,
        updatedAt: new Date().toISOString()
      });
    } else {
      // If passcode is empty or generic, replace with auto-assigned unique key
      if (!updated[idx].passcode || updated[idx].passcode === '17H01619' || updated[idx].passcode === '1234') {
        updated[idx] = {
          ...updated[idx],
          passcode: generateAutoPasscode(updated[idx].courseName, updated[idx].tutorName),
          updatedAt: new Date().toISOString()
        };
      }
    }
  }

  // Also check any remaining custom courses in updated
  return updated.map(c => {
    if (!c.passcode || c.passcode === '17H01619' || c.passcode === '1234') {
      return {
        ...c,
        passcode: generateAutoPasscode(c.courseName, c.tutorName),
        updatedAt: new Date().toISOString()
      };
    }
    return c;
  });
}
