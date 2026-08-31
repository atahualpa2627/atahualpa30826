/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  FileSpreadsheet, Upload, Download, Search, Check, AlertCircle, 
  HelpCircle, Play, Sparkles, RefreshCw, Plus, ArrowRight, Table as TableIcon,
  Layers, Info, FileDown, CheckCircle2, FileText
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Student, TrimestralGrades } from '../types';

interface ExcelRunnerProps {
  students: Student[];
  grades: TrimestralGrades[];
  onAddStudentsBatch: (newStudents: Student[], newGrades: TrimestralGrades[]) => void;
  isEmbeddedMode?: boolean;
}

export default function ExcelRunner({ students, grades, onAddStudentsBatch, isEmbeddedMode = false }: ExcelRunnerProps) {
  // Loading & Workbook States
  const [loading, setLoading] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string>('');
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [activeSheetName, setActiveSheetName] = useState<string>('');
  const [sheetData, setSheetData] = useState<any[][]>([]); // raw grid rows & cells
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Editing Cell State
  const [editingCell, setEditingCell] = useState<{ r: number; c: number } | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  // Grid filter & search
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Mapping Wizard state for platform integration
  const [isImportMode, setIsImportMode] = useState<boolean>(false);
  const [columnMappings, setColumnMappings] = useState<{
    name: number;
    grade: number;
    email: number;
    parentName: number;
    parentEmail: number;
    parentPhone: number;
    needsSpecialAttention: number;
  }>({
    name: -1,
    grade: -1,
    email: -1,
    parentName: -1,
    parentEmail: -1,
    parentPhone: -1,
    needsSpecialAttention: -1
  });

  const [importSummary, setImportSummary] = useState<{
    studentsToImport: any[];
    gradesToImport: any[];
    isValid: boolean;
  } | null>(null);

  const [importSuccess, setImportSuccess] = useState<string>('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load official embedded workbook
  const loadOfficialWorkbook = () => {
    setLoading(true);
    setErrorMsg('');
    setImportSuccess('');
    setFileName('Libro_Oficial_Calificaciones_Atahualpa_2026.xlsx');

    try {
      const wb = XLSX.utils.book_new();

      // Sheet 1: Rendimiento Académico
      const dataRendimiento = [
        ["CUADRO DE CALIFICACIONES OFICIALES - UNIDAD EDUCATIVA FISCAL ATAHUALPA", "", "", "", "", "", "", ""],
        ["Periodo Lectivo: 2026-2027 | Calderón - Quito - Ecuador", "", "", "", "", "", "", ""],
        ["Nombre Completo", "Correo Alumno", "Matemáticas", "Lengua y Literatura", "Inglés", "Ciencias Naturales", "Suma de Notas", "Promedio Individual"],
        ["Camila Isabel Ortiz", "camila.ortiz@colegio.edu.ec", "9.2", "8.5", "9.0", "8.8", "=SUM(C4:F4)", "=AVERAGE(C4:F4)"],
        ["Andrés Francisco Carvajal", "andres.carvajal@colegio.edu.ec", "8.5", "9.2", "9.5", "9.0", "=SUM(C5:F5)", "=AVERAGE(C5:F5)"],
        ["Isabella Romero Ortiz", "isabella.romero@colegio.edu.ec", "7.8", "8.0", "8.5", "8.2", "=SUM(C6:F6)", "=AVERAGE(C6:F6)"],
        ["Sebastián Castro Rosero", "sebastian.castro@colegio.edu.ec", "6.5", "7.0", "7.5", "7.2", "=SUM(C7:F7)", "=AVERAGE(C7:F7)"],
        ["Martina Villalba Espinoza", "martina.villalba@colegio.edu.ec", "9.0", "9.5", "9.2", "9.1", "=SUM(C8:F8)", "=AVERAGE(C8:F8)"],
        ["Mateo Cevallos Alvarado", "mateo.cevallos@colegio.edu.ec", "8.2", "8.0", "8.1", "8.3", "=SUM(C9:F9)", "=AVERAGE(C9:F9)"]
      ];
      const wsRendimiento = XLSX.utils.aoa_to_sheet(dataRendimiento);
      XLSX.utils.book_append_sheet(wb, wsRendimiento, "Rendimiento Académico");

      // Sheet 2: Población General
      const dataPoblacion = [
        ["REGISTRO GENERAL DE ESTUDIANTES Y CONTACTO FAMILIAR", "", "", "", "", "", ""],
        ["Unidad Educativa Fiscal Atahualpa", "", "", "", "", "", ""],
        ["Nombre Completo", "Correo Alumno", "Representante", "Correo Representante", "Celular Representante", "¿NEE?"],
        ["Camila Isabel Ortiz", "camila.ortiz@colegio.edu.ec", "Patricia Paredes", "acarvajalparedes@gmail.com", "+593 99 783 9102", "Si"],
        ["Andrés Francisco Carvajal", "andres.carvajal@colegio.edu.ec", "Mercedes Carvajal", "acarvajalparedes@gmail.com", "+593 99 111 2222", "No"],
        ["Isabella Romero Ortiz", "isabella.romero@colegio.edu.ec", "Carlos Romero", "cromero@outlook.com", "+593 98 444 3333", "No"],
        ["Sebastián Castro Rosero", "sebastian.castro@colegio.edu.ec", "Gloria Castro", "gcastro@yahoo.com", "+593 95 666 7777", "No"],
        ["Martina Villalba Espinoza", "martina.villalba@colegio.edu.ec", "Hugo Villalba", "hvillalba@gmail.com", "+593 97 222 9999", "Si"],
        ["Mateo Cevallos Alvarado", "mateo.cevallos@colegio.edu.ec", "Laura Cevallos", "lcevallos@gmail.com", "+593 99 888 1111", "No"]
      ];
      const wsPoblacion = XLSX.utils.aoa_to_sheet(dataPoblacion);
      XLSX.utils.book_append_sheet(wb, wsPoblacion, "Población General");

      // Sheet 3: Resumen Estadístico
      const dataEstadisticas = [
        ["RESUMEN ESTADÍSTICO DE ASIGNATURAS (U.E. ATAHUALPA)", "", ""],
        ["Materia", "Promedio General del Curso", "Estado Académico"],
        ["Matemáticas", "8.37", "Aprobado (Satisface Estándar)"],
        ["Lengua y Literatura", "8.53", "Aprobado (Satisface Estándar)"],
        ["Inglés", "8.63", "Aprobado (Satisface Estándar)"],
        ["Ciencias Naturales", "8.43", "Aprobado (Satisface Estándar)"],
        ["PROMEDIO GENERAL INSTITUCIONAL", "8.49", "Excelente - Nivel Óptimo"]
      ];
      const wsEstadisticas = XLSX.utils.aoa_to_sheet(dataEstadisticas);
      XLSX.utils.book_append_sheet(wb, wsEstadisticas, "Resumen Estadístico");

      setWorkbook(wb);
      setSheetNames(wb.SheetNames);
      
      const firstSheetName = "Rendimiento Académico";
      setActiveSheetName(firstSheetName);
      
      const worksheet = wb.Sheets[firstSheetName];
      const rawJson: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
      
      const maxCols = rawJson.reduce((max, row) => Math.max(max, row.length), 0);
      const standardizedGrid = rawJson.map(row => {
        const padded = [...row];
        while (padded.length < maxCols) {
          padded.push('');
        }
        return padded;
      });

      setSheetData(standardizedGrid);
      autoDetectColumns(standardizedGrid);
      setLoading(false);
    } catch (e: any) {
      console.error(e);
      setErrorMsg('Error al cargar el libro incrustado institucional.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isEmbeddedMode) {
      loadOfficialWorkbook();
    }
  }, [isEmbeddedMode]);

  // Helper to generate alphabet labels (A, B, C... Z, AA, AB...)
  const getColumnLabel = (index: number): string => {
    let label = '';
    let temp = index;
    while (temp >= 0) {
      label = String.fromCharCode((temp % 26) + 65) + label;
      temp = Math.floor(temp / 26) - 1;
    }
    return label;
  };

  // Handle local excel file upload and parsing
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    parseFile(file);
  };

  const parseFile = (file: File) => {
    setLoading(true);
    setErrorMsg('');
    setImportSuccess('');
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary', cellFormula: true, cellHTML: false, cellText: false });
        setWorkbook(wb);
        setSheetNames(wb.SheetNames);
        
        // Select first sheet by default
        const firstSheetName = wb.SheetNames[0];
        setActiveSheetName(firstSheetName);
        
        const worksheet = wb.Sheets[firstSheetName];
        // Convert to 2D array representing rows and columns
        const rawJson: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
        
        // Pad array to ensure structured table layout
        const maxCols = rawJson.reduce((max, row) => Math.max(max, row.length), 0);
        const standardizedGrid = rawJson.map(row => {
          const padded = [...row];
          while (padded.length < maxCols) {
            padded.push('');
          }
          return padded;
        });

        setSheetData(standardizedGrid);
        autoDetectColumns(standardizedGrid);
        setLoading(false);
      } catch (err: any) {
        console.error(err);
        setErrorMsg('Error al analizar el libro de Excel. Asegúrese de que sea un archivo .xlsx o .xls válido.');
        setLoading(false);
      }
    };
    reader.onerror = () => {
      setErrorMsg('Error al leer el archivo de la computadora.');
      setLoading(false);
    };
    reader.readAsBinaryString(file);
  };

  // Switch between sheets in the workbook
  const handleSheetChange = (sheetName: string) => {
    if (!workbook) return;
    setActiveSheetName(sheetName);
    const worksheet = workbook.Sheets[sheetName];
    const rawJson: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
    
    const maxCols = rawJson.reduce((max, row) => Math.max(max, row.length), 0);
    const standardizedGrid = rawJson.map(row => {
      const padded = [...row];
      while (padded.length < maxCols) {
        padded.push('');
      }
      return padded;
    });

    setSheetData(standardizedGrid);
    autoDetectColumns(standardizedGrid);
    setImportSummary(null);
  };

  // Auto detect columns for the mapping wizard
  const autoDetectColumns = (grid: any[][]) => {
    if (grid.length === 0) return;
    
    // Look for a header row in the first 3 rows
    let headerRowIdx = -1;
    for (let i = 0; i < Math.min(grid.length, 5); i++) {
      const row = grid[i];
      const hasKeywords = row.some(cell => {
        const s = String(cell).toLowerCase();
        return s.includes('nombre') || s.includes('email') || s.includes('alumno') || s.includes('estudiante');
      });
      if (hasKeywords) {
        headerRowIdx = i;
        break;
      }
    }

    if (headerRowIdx === -1) headerRowIdx = 0; // default to first row

    const headers = grid[headerRowIdx] || [];
    const mapping = {
      name: -1,
      grade: -1,
      email: -1,
      parentName: -1,
      parentEmail: -1,
      parentPhone: -1,
      needsSpecialAttention: -1
    };

    headers.forEach((cell, idx) => {
      const val = String(cell).toLowerCase().trim();
      if (val.includes('nombre') || val.includes('alumno') || val.includes('estudiante') || val.includes('completo')) {
        mapping.name = idx;
      } else if (val.includes('grado') || val.includes('curso') || val.includes('paralelo') || val.includes('nivel')) {
        mapping.grade = idx;
      } else if (val.includes('correo') && !val.includes('representante') && !val.includes('padre') && !val.includes('madre')) {
        mapping.email = idx;
      } else if (val.includes('representante') || val.includes('padre') || val.includes('madre') || val.includes('tutor') || val.includes('contacto_nombre')) {
        mapping.parentName = idx;
      } else if (val.includes('correo_rep') || val.includes('correo rep') || val.includes('parent_email') || (val.includes('correo') && (val.includes('representante') || val.includes('padre')))) {
        mapping.parentEmail = idx;
      } else if (val.includes('tel') || val.includes('cel') || val.includes('fono') || val.includes('parent_phone')) {
        mapping.parentPhone = idx;
      } else if (val.includes('nee') || val.includes('especial') || val.includes('atencion') || val.includes('discapacidad')) {
        mapping.needsSpecialAttention = idx;
      }
    });

    setColumnMappings(mapping);
  };

  // Edit cell value inside the spreadsheet
  const saveCellEdit = (r: number, c: number) => {
    if (!sheetData) return;
    const updated = [...sheetData];
    updated[r][c] = editValue;
    setSheetData(updated);
    setEditingCell(null);
    setImportSummary(null); // invalidate cached import calculation
  };

  // Run a basic Excel formula calculation simulator (SUM and AVERAGE)
  const calculateFormulaPreview = (cellValue: string): string => {
    if (typeof cellValue !== 'string' || !cellValue.startsWith('=')) {
      return cellValue;
    }

    // It's a formula, let's write a simple interpreter
    const formula = cellValue.toUpperCase().substring(1).trim();
    
    // SUM handler, e.g. SUM(A1:B2) or SUM(C2:C20)
    if (formula.startsWith('SUM(')) {
      try {
        const rangeStr = formula.match(/SUM\(([^)]+)\)/)?.[1] || '';
        const cells = parseExcelRange(rangeStr);
        let sum = 0;
        cells.forEach(pos => {
          const val = parseFloat(sheetData[pos.r]?.[pos.c]);
          if (!isNaN(val)) sum += val;
        });
        return sum.toFixed(2);
      } catch (e) {
        return '#ERROR_SUM';
      }
    }

    // AVERAGE handler, e.g. AVERAGE(C1:C10)
    if (formula.startsWith('AVERAGE(') || formula.startsWith('PROMEDIO(')) {
      try {
        const rangeStr = formula.match(/(?:AVERAGE|PROMEDIO)\(([^)]+)\)/)?.[1] || '';
        const cells = parseExcelRange(rangeStr);
        let sum = 0;
        let count = 0;
        cells.forEach(pos => {
          const val = parseFloat(sheetData[pos.r]?.[pos.c]);
          if (!isNaN(val)) {
            sum += val;
            count++;
          }
        });
        return count > 0 ? (sum / count).toFixed(2) : '0.00';
      } catch (e) {
        return '#ERROR_AVG';
      }
    }

    return cellValue; // fallback to formula text if unknown
  };

  // Parse excel range string like A1:B3 into index array [{r:0, c:0}, {r:1, c:0}...]
  const parseExcelRange = (rangeStr: string): { r: number; c: number }[] => {
    const parts = rangeStr.split(':');
    if (parts.length !== 2) return [];

    const startCell = parts[0].trim();
    const endCell = parts[1].trim();

    const start = parseCellCoord(startCell);
    const end = parseCellCoord(endCell);

    const coords: { r: number; c: number }[] = [];
    for (let r = Math.min(start.r, end.r); r <= Math.max(start.r, end.r); r++) {
      for (let c = Math.min(start.c, end.c); c <= Math.max(start.c, end.c); c++) {
        coords.push({ r, c });
      }
    }
    return coords;
  };

  // Convert A1 or C25 to row/col indices (A1 -> r=0, c=0)
  const parseCellCoord = (coordStr: string): { r: number; c: number } => {
    const letters = coordStr.match(/[A-Z]+/i)?.[0] || 'A';
    const numbers = coordStr.match(/\d+/)?.[0] || '1';

    let col = 0;
    for (let i = 0; i < letters.length; i++) {
      col = col * 26 + letters.toUpperCase().charCodeAt(i) - 64;
    }
    col = col - 1; // 0-indexed

    const row = parseInt(numbers) - 1; // 0-indexed
    return { r: row, c: col };
  };

  // Trigger spreadsheet download back to computer
  const handleExportFile = () => {
    if (!sheetData || sheetData.length === 0) return;
    
    try {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(sheetData);
      
      // Save sheet back
      XLSX.utils.book_append_sheet(wb, ws, activeSheetName || 'Sheet1');
      
      // If there were other sheets, try to preserve them unchanged
      if (workbook) {
        workbook.SheetNames.forEach(name => {
          if (name !== activeSheetName) {
            XLSX.utils.book_append_sheet(wb, workbook.Sheets[name], name);
          }
        });
      }

      XLSX.writeFile(wb, `Editado_${fileName || 'Libro_Excel'}`);
    } catch (err) {
      console.error(err);
      alert('Error al exportar el archivo.');
    }
  };

  // Step-by-step Excel analyzer to prepare platform import
  const prepareDataImport = () => {
    if (columnMappings.name === -1) {
      setErrorMsg('Debe mapear al menos la columna "Nombre" del estudiante para poder importar.');
      return;
    }

    setErrorMsg('');
    const listToImport: any[] = [];
    const gradesListToImport: any[] = [];

    // Skip the first row if we assume it's header
    const startRowIdx = 1;

    for (let r = startRowIdx; r < sheetData.length; r++) {
      const row = sheetData[r];
      // Skip empty rows
      const nameVal = row[columnMappings.name];
      if (!nameVal || String(nameVal).trim() === '') continue;

      const emailVal = columnMappings.email !== -1 && row[columnMappings.email] 
        ? String(row[columnMappings.email]).trim() 
        : `${String(nameVal).toLowerCase().replace(/\s+/g, '.')}@colegio.edu.ec`;

      const gradeVal = columnMappings.grade !== -1 && row[columnMappings.grade] 
        ? String(row[columnMappings.grade]).trim() 
        : '10mo Año de Básica - Paralelo A';

      const parentNameVal = columnMappings.parentName !== -1 && row[columnMappings.parentName]
        ? String(row[columnMappings.parentName]).trim()
        : `Representante de ${nameVal}`;

      const parentEmailVal = columnMappings.parentEmail !== -1 && row[columnMappings.parentEmail]
        ? String(row[columnMappings.parentEmail]).trim()
        : 'representante@colegio.edu.ec';

      const parentPhoneVal = columnMappings.parentPhone !== -1 && row[columnMappings.parentPhone]
        ? String(row[columnMappings.parentPhone]).trim()
        : '+593 99 000 0000';

      const specVal = columnMappings.needsSpecialAttention !== -1 && row[columnMappings.needsSpecialAttention]
        ? String(row[columnMappings.needsSpecialAttention]).toLowerCase()
        : '';
      const isSpecial = specVal.includes('si') || specVal.includes('sí') || specVal.includes('true') || specVal.includes('yes') || specVal.includes('1') || specVal.includes('nee');

      // Generate stable/unique ID & credentials
      const cleanId = `est-xls-${Date.now()}-${r}`;
      const firstWord = String(nameVal).split(' ')[0].toUpperCase();
      const codeNum = Math.floor(100 + Math.random() * 900);
      const accessCode = `${firstWord.substring(0, 3)}${codeNum}`;

      const studentObj: Student = {
        id: cleanId,
        name: String(nameVal).trim(),
        grade: gradeVal,
        email: emailVal,
        parentName: parentNameVal,
        parentEmail: parentEmailVal,
        parentPhone: parentPhoneVal,
        needsSpecialAttention: isSpecial,
        photoUrl: isSpecial 
          ? 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=120'
          : 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120',
        accessCode: accessCode,
        accommodations: isSpecial ? ['Atención y adaptación curricular guiada de primer grado'] : [],
        specialNeedsDetail: isSpecial ? 'Discapacidad o necesidad educativa especial reportada en el archivo Excel.' : undefined
      };

      listToImport.push(studentObj);

      // Seed core subjects with basic grades
      const subjects = ['Matemáticas', 'Ciencias Naturales', 'Lengua y Literatura', 'Estudios Sociales', 'Inglés', 'Educación Física'];
      subjects.forEach((subj, sIdx) => {
        // Look for subject grades in other cols
        let t1 = 7.0 + Math.random() * 2.5;
        let t2 = 7.0 + Math.random() * 2.5;
        let t3 = 7.0 + Math.random() * 2.5;

        // Attempt to find grades in the row by subject header name
        row.forEach((cellVal, cIdx) => {
          const headerName = String(sheetData[0]?.[cIdx] || '').toLowerCase();
          if (headerName.includes(subj.toLowerCase()) || headerName.includes(`nota ${subj.toLowerCase().substring(0, 5)}`)) {
            const parsedGrade = parseFloat(String(cellVal));
            if (!isNaN(parsedGrade) && parsedGrade >= 0 && parsedGrade <= 10) {
              t1 = parsedGrade;
              t2 = parsedGrade;
              t3 = parsedGrade;
            }
          }
        });

        gradesListToImport.push({
          id: `gr-xls-${Date.now()}-${r}-${sIdx}`,
          studentId: cleanId,
          subject: subj,
          t1: parseFloat(t1.toFixed(2)),
          t2: parseFloat(t2.toFixed(2)),
          t3: parseFloat(t3.toFixed(2)),
          updatedAt: new Date().toISOString()
        });
      });
    }

    setImportSummary({
      studentsToImport: listToImport,
      gradesToImport: gradesListToImport,
      isValid: listToImport.length > 0
    });
  };

  // Commit imported rows to App state
  const handleExecuteImport = () => {
    if (!importSummary || importSummary.studentsToImport.length === 0) return;
    
    onAddStudentsBatch(importSummary.studentsToImport, importSummary.gradesToImport);
    setImportSuccess(`¡Se han cargado y ejecutado exitosamente ${importSummary.studentsToImport.length} alumnos y ${importSummary.gradesToImport.length} calificaciones en el sistema Atahualpa!`);
    setImportSummary(null);
    setIsImportMode(false);
  };

  // Generate Atahualpa compatible template xlsx and trigger download
  const downloadSampleTemplate = () => {
    const headers = [
      'Nombre Completo', 
      'Correo Electrónico', 
      'Grado y Paralelo', 
      'Nombre del Representante', 
      'Correo Representante', 
      'Celular Representante',
      '¿Tiene NEE o Adaptación? (Si/No)',
      'Nota Matemáticas',
      'Nota Lengua y Literatura',
      'Nota Inglés'
    ];
    
    const sampleRows = [
      [
        'Andrés Francisco Carvajal', 
        'andres.carvajal@colegio.edu.ec', 
        '10mo Año de Básica - Paralelo A', 
        'Mercedes Carvajal Paredes', 
        'acarvajalparedes@gmail.com', 
        '+593 99 111 2222',
        'No',
        '8.5', '9.2', '7.8'
      ],
      [
        'Camila Isabel Ortiz', 
        'camila.ortiz@colegio.edu.ec', 
        '10mo Año de Básica - Paralelo A', 
        'Patricia Paredes', 
        'acarvajalparedes@gmail.com', 
        '+593 99 783 9102',
        'Si',
        '9.0', '8.5', '8.0'
      ],
      [
        'Galo Hernán Rosero', 
        'galo.rosero@colegio.edu.ec', 
        '9no Año de Básica - Paralelo B', 
        'Luis Rosero', 
        'lrosero@hotmail.com', 
        '+593 98 422 1109',
        'No',
        '7.0', '6.8', '9.0'
      ]
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headers, ...sampleRows]);
    XLSX.utils.book_append_sheet(wb, ws, "Alumnos Plantilla");
    XLSX.writeFile(wb, "Plantilla_Carga_Alumnos_Atahualpa.xlsx");
  };

  // Filter grid based on query
  const filteredRows = sheetData.filter((row, idx) => {
    if (idx === 0) return true; // always show headers
    if (!searchQuery) return true;
    return row.some(cell => String(cell).toLowerCase().includes(searchQuery.toLowerCase()));
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden" id="excel-runner-container">
      {/* Header Panel */}
      <div className="p-5 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className={`p-1.5 rounded-lg text-white ${isEmbeddedMode ? 'bg-indigo-650' : 'bg-emerald-600'}`}>
              <FileSpreadsheet size={18} />
            </span>
            <h2 className="text-base font-extrabold text-slate-850">
              {isEmbeddedMode ? 'Libro Excel Oficial Atahualpa 2026 📑' : 'Ejecutor de Libros de Excel Atahualpa'}
            </h2>
          </div>
          <p className="text-xs text-slate-500">
            {isEmbeddedMode 
              ? 'Libro de cálculo institucional oficial incrustado. Modifique celdas, vea el cálculo de fórmulas (fx) en vivo y sincronice con el sistema escolar central.'
              : 'Sube, ejecuta, modifica y mapea cualquier libro de cálculo de Microsoft Excel desde tu computadora directamente en la plataforma.'}
          </p>
        </div>

        {/* Header Actions */}
        <div className="flex flex-wrap gap-2">
          {isEmbeddedMode ? (
            <button
              onClick={loadOfficialWorkbook}
              className="p-1.5 px-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              title="Restablecer el Libro de Excel Oficial de la escuela a sus valores predeterminados"
            >
              <RefreshCw size={14} className="animate-spin-slow" />
              <span>Restablecer Libro Oficial</span>
            </button>
          ) : (
            <button
              onClick={downloadSampleTemplate}
              className="p-1.5 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              title="Descargar plantilla Excel preestablecida"
            >
              <FileDown size={14} className="text-indigo-600" />
              <span>Descargar Plantilla Excel</span>
            </button>
          )}

          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Upload size={14} />
            <span>Subir Otro Libro de Excel</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".xlsx, .xls, .csv"
            className="hidden" 
          />
        </div>
      </div>

      {/* Main Sandbox Workspace */}
      <div className="p-5">
        {errorMsg && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-lg flex items-center gap-2">
            <AlertCircle size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {importSuccess && (
          <div className="mb-4 p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-lg flex items-center gap-2.5 shadow-xs">
            <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold">{importSuccess}</p>
              <p className="text-slate-500 text-[11px] mt-0.5">El sistema central se ha actualizado. Revisa las pestañas "Cursos y Tutores" o "Matriz" para ver la información en tiempo real.</p>
            </div>
          </div>
        )}

        {/* Drag and Drop visual placeholder if empty */}
        {!workbook && !loading && (
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-200 hover:border-emerald-500 bg-slate-50/50 hover:bg-emerald-50/5 rounded-2xl p-12 text-center transition-all cursor-pointer space-y-4"
          >
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-xs">
              <Upload size={28} className="animate-bounce" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="font-bold text-slate-800 text-sm">Arrastra o selecciona un archivo Excel</h3>
              <p className="text-xs text-slate-500">
                Soporta extensiones de archivos estándar <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-emerald-600 font-bold">.xlsx</code>, <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-emerald-600 font-bold">.xls</code> o <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-emerald-600 font-bold">.csv</code>.
              </p>
            </div>
            <div className="inline-block p-1.5 px-4 bg-white border border-slate-200 hover:border-slate-350 text-slate-700 font-bold text-xs rounded-lg shadow-2xs">
              Examinar en mi computadora
            </div>
          </div>
        )}

        {/* Spinner Loader */}
        {loading && (
          <div className="py-20 flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="animate-spin text-emerald-600" size={32} />
            <p className="text-xs text-slate-500 font-medium">Analizando celdas, hojas y metadatos del libro de cálculo...</p>
          </div>
        )}

        {/* Spreadsheet Workspace Render */}
        {workbook && !loading && sheetData.length > 0 && (
          <div className="space-y-5 animate-fadeIn">
            {/* Action Bar for Active Workbook */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-850 p-3 rounded-lg text-white">
              <div className="flex items-center gap-2 text-xs">
                <span className="p-1 bg-white/10 rounded font-mono text-emerald-400 font-extrabold text-[10px]">ACTIVE</span>
                <span className="font-bold truncate max-w-xs">{fileName}</span>
                <span className="text-slate-400">• {sheetNames.length} Hoja(s)</span>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => setIsImportMode(!isImportMode)}
                  className={`p-1 px-3 text-xs font-bold rounded flex items-center gap-1 transition-all cursor-pointer ${
                    isImportMode 
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400' 
                      : 'bg-indigo-600 text-white hover:bg-indigo-500'
                  }`}
                >
                  <Sparkles size={13} />
                  <span>{isImportMode ? 'Volver al Visor de Celdas' : 'Mapear & Importar a Plataforma'}</span>
                </button>

                <button
                  onClick={handleExportFile}
                  className="p-1 px-3 bg-white/10 hover:bg-white/15 text-slate-200 font-bold text-xs rounded flex items-center gap-1 transition-all cursor-pointer"
                >
                  <Download size={13} />
                  <span>Descargar Cambios</span>
                </button>
              </div>
            </div>

            {/* IF: WIZARD IMPORT MODE IS ACTIVE */}
            {isImportMode ? (
              <div className="bg-slate-50/50 border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-1.5 text-slate-800">
                  <Sparkles className="text-amber-500" size={16} />
                  <h3 className="font-extrabold text-sm">Paso 1: Configurar Mapeo de Columnas Excel</h3>
                </div>
                <p className="text-xs text-slate-500">
                  Asigne qué columna de su hoja de Excel (<span className="font-bold text-slate-700">{activeSheetName}</span>) corresponde a cada uno de los campos requeridos por el sistema escolar Atahualpa. Intentamos autodetectarlos por usted.
                </p>

                {/* Grid of Selectors */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { key: 'name', label: 'Nombre Completo del Estudiante 👤', required: true },
                    { key: 'email', label: 'Correo del Alumno ✉️', required: false },
                    { key: 'grade', label: 'Grado / Paralelo 🏫', required: false },
                    { key: 'parentName', label: 'Nombre de Madre/Padre 👥', required: false },
                    { key: 'parentEmail', label: 'Correo del Representante 📬', required: false },
                    { key: 'parentPhone', label: 'Celular del Representante 📞', required: false },
                    { key: 'needsSpecialAttention', label: '¿Requiere Adaptación NEE? ⚠️', required: false },
                  ].map(field => {
                    const mappedVal = (columnMappings as any)[field.key];
                    return (
                      <div key={field.key} className="bg-white p-3 rounded-lg border border-slate-200 space-y-1.5 shadow-2xs">
                        <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
                          <span>{field.label}</span>
                          {field.required && <span className="text-rose-500 text-[10px] uppercase font-extrabold font-mono">Obligatorio</span>}
                        </label>
                        <select
                          value={mappedVal}
                          onChange={(e) => {
                            setColumnMappings(prev => ({
                              ...prev,
                              [field.key]: parseInt(e.target.value)
                            }));
                            setImportSummary(null);
                          }}
                          className="w-full p-1.5 bg-slate-50 border border-slate-200 text-xs rounded text-slate-700 focus:outline-none focus:border-indigo-500 font-medium"
                        >
                          <option value={-1}>-- No importar (Omitido) --</option>
                          {(sheetData[0] || []).map((header, idx) => (
                            <option key={idx} value={idx}>
                              Columna {getColumnLabel(idx)}: {String(header || '(Celda vacía)')}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>

                <div className="flex gap-2.5 pt-2">
                  <button
                    onClick={prepareDataImport}
                    className="p-2 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all"
                  >
                    <Play size={13} />
                    <span>Analizar Filas de Alumnos</span>
                  </button>
                  <button
                    onClick={() => setIsImportMode(false)}
                    className="p-2 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-650 font-bold text-xs rounded-lg cursor-pointer transition-all"
                  >
                    Cancelar
                  </button>
                </div>

                {/* Import Preview Summary if analyzed */}
                {importSummary && (
                  <div className="border border-indigo-150 bg-indigo-50/20 rounded-xl p-4 mt-4 space-y-3 animate-fadeIn">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <TableIcon size={15} className="text-indigo-600" />
                        <h4 className="font-extrabold text-xs text-slate-800">
                          Previsualización de Carga Atahualpa
                        </h4>
                      </div>
                      <span className="p-1 px-2.5 bg-indigo-100 text-indigo-800 font-mono text-[10px] font-extrabold rounded-full">
                        {importSummary.studentsToImport.length} Estudiante(s) Encontrados
                      </span>
                    </div>

                    <p className="text-xs text-slate-500">
                      Hemos mapeado las filas de forma segura. A continuación se muestra un extracto de lo que se ejecutará e insertará en el sistema:
                    </p>

                    {/* Miniature Preview Table */}
                    <div className="max-h-52 overflow-y-auto border border-slate-200 rounded bg-white text-[11px]">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold sticky top-0">
                            <th className="p-2">Nombre Alumno</th>
                            <th className="p-2">Grado asignado</th>
                            <th className="p-2">Correo Alumno</th>
                            <th className="p-2">Representante</th>
                            <th className="p-2">¿NEE?</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700">
                          {importSummary.studentsToImport.map((st, idx) => (
                            <tr key={idx} className="hover:bg-slate-50">
                              <td className="p-2 font-bold text-slate-800">{st.name}</td>
                              <td className="p-2">{st.grade}</td>
                              <td className="p-2 font-mono text-slate-500">{st.email}</td>
                              <td className="p-2">{st.parentName}</td>
                              <td className="p-2">
                                {st.needsSpecialAttention ? (
                                  <span className="p-0.5 px-1.5 bg-rose-50 text-rose-700 border border-rose-100 text-[9.5px] font-bold rounded-full">SÍ</span>
                                ) : (
                                  <span className="text-slate-400">No</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={handleExecuteImport}
                        className="p-2 px-5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-lg flex items-center gap-2 cursor-pointer shadow-xs transition-all animate-pulse"
                      >
                        <Check size={14} />
                        <span>Ejecutar Importación Completa e Incorporar en Vivo</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* ELSE: NORMAL CELLS VIEW INTERFACE */
              <div className="space-y-3">
                {/* Search and Help Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative max-w-sm w-full">
                    <Search className="absolute left-2.5 top-2.5 text-slate-400" size={14} />
                    <input
                      type="text"
                      placeholder="Buscar en esta hoja..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-8 p-1.5 bg-slate-50 border border-slate-200 text-xs rounded focus:outline-none focus:border-emerald-500 focus:bg-white text-slate-750 placeholder-slate-400 font-medium"
                    />
                  </div>
                  
                  <div className="text-[10.5px] text-slate-500 flex items-center gap-1 bg-amber-50/50 p-1.5 px-2.5 rounded border border-amber-100/30">
                    <Info size={12} className="text-amber-500 shrink-0" />
                    <span>Haga doble clic en cualquier celda para editar su contenido en vivo.</span>
                  </div>
                </div>

                {/* SPREADSHEET CANVAS GRID */}
                <div className="w-full overflow-x-auto border border-slate-200 rounded-xl shadow-2xs max-h-96 overflow-y-auto bg-slate-50 text-xs">
                  <table className="min-w-full border-collapse border-spacing-0 table-fixed bg-white">
                    {/* Header Columns Alphabet */}
                    <thead className="sticky top-0 z-10 shadow-3xs bg-slate-100 font-bold text-slate-600">
                      <tr>
                        {/* Corner empty spacer */}
                        <th className="w-12 border border-slate-250 bg-slate-200 text-center text-[10px] py-1"></th>
                        {(sheetData[0] || []).map((_, idx) => (
                          <th key={idx} className="w-36 border border-slate-250 bg-slate-150 p-1 font-mono text-center text-[10px] font-extrabold tracking-wider">
                            {getColumnLabel(idx)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredRows.map((row, rIdx) => {
                        // find original row index in sheetData (for correct editing)
                        const origRowIdx = sheetData.findIndex(origRow => origRow === row);
                        if (origRowIdx === -1) return null;

                        return (
                          <tr key={rIdx} className="hover:bg-slate-50 group">
                            {/* Row number label */}
                            <td className="sticky left-0 border border-slate-250 bg-slate-100 font-bold text-slate-500 text-center py-1.5 font-mono text-[10px] w-12 select-none">
                              {origRowIdx + 1}
                            </td>

                            {row.map((cell, cIdx) => {
                              const isEditing = editingCell?.r === origRowIdx && editingCell?.c === cIdx;
                              const cellValueStr = String(cell);
                              const isFormula = cellValueStr.startsWith('=');
                              const displayVal = calculateFormulaPreview(cellValueStr);

                              return (
                                <td 
                                  key={cIdx} 
                                  onDoubleClick={() => {
                                    setEditingCell({ r: origRowIdx, c: cIdx });
                                    setEditValue(cellValueStr);
                                  }}
                                  className={`border border-slate-200 p-1.5 font-medium min-w-36 overflow-hidden text-ellipsis whitespace-nowrap cursor-text text-left transition-colors relative ${
                                    isFormula ? 'bg-indigo-50/35 text-indigo-800' : 'text-slate-700'
                                  } ${isEditing ? 'bg-emerald-50/50 border-emerald-500 ring-1 ring-emerald-400' : ''}`}
                                  title={isFormula ? `Fórmula: ${cellValueStr} => Calc: ${displayVal}` : cellValueStr}
                                >
                                  {isEditing ? (
                                    <input
                                      type="text"
                                      autoFocus
                                      value={editValue}
                                      onChange={(e) => setEditValue(e.target.value)}
                                      onBlur={() => saveCellEdit(origRowIdx, cIdx)}
                                      onKeyDown={(e) => {
                                        if (e.key === 'Enter') saveCellEdit(origRowIdx, cIdx);
                                        if (e.key === 'Escape') setEditingCell(null);
                                      }}
                                      className="w-full bg-white border-none focus:outline-none text-xs p-0 text-slate-900 font-bold"
                                    />
                                  ) : (
                                    <div className="flex items-center justify-between">
                                      <span className={isFormula ? 'font-mono font-bold' : ''}>
                                        {displayVal || <span className="text-slate-300 italic text-[10px]">(vacío)</span>}
                                      </span>
                                      {isFormula && (
                                        <span className="text-[8px] bg-indigo-100 text-indigo-700 px-1 rounded font-mono select-none uppercase font-extrabold tracking-tight">
                                          fx
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Bottom Pagination & Sheet Tabs bar */}
                <div className="bg-slate-100 border border-slate-200 rounded-lg p-2 flex items-center justify-between text-xs">
                  {/* Sheets tabs container */}
                  <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono px-2 flex items-center gap-1">
                      <Layers size={11} className="text-slate-400" />
                      Hojas:
                    </span>
                    {sheetNames.map((name, idx) => {
                      const isActive = activeSheetName === name;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSheetChange(name)}
                          className={`p-1 px-3 border rounded text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 shadow-3xs ${
                            isActive 
                              ? 'bg-white text-emerald-700 border-slate-300 font-extrabold' 
                              : 'bg-slate-50 text-slate-600 hover:bg-white border-slate-200'
                          }`}
                        >
                          <TableIcon size={11} className={isActive ? 'text-emerald-600' : 'text-slate-400'} />
                          <span>{name}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="text-[10px] font-mono text-slate-500 hidden sm:block pr-1 font-bold">
                    Filas: {sheetData.length} | Columnas: {sheetData[0]?.length || 0}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
