/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, Calendar, Clock, AlertTriangle, BookOpen, UserPlus,
  CheckCircle2, PlusCircle, AlertCircle, Plus, Send, Activity, GraduationCap, BarChart2
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Student, AttendanceRecord, TrimestralGrades, ProgressLog, AttendanceStatus } from '../types';
import { SUBJECTS } from '../data';

interface AdminDashboardProps {
  students: Student[];
  attendanceRecords: AttendanceRecord[];
  grades: TrimestralGrades[];
  progressLogs: ProgressLog[];
  activeStudentId: string;
  onSelectStudent: (id: string) => void;
  onAddDailyLog: (log: Omit<ProgressLog, 'id' | 'timestamp'>) => void;
  onAddAttendanceRecord: (record: Omit<AttendanceRecord, 'id' | 'timestamp'>) => void;
}

const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-800 text-white p-3 rounded-lg shadow-lg text-[11px] font-sans space-y-1.5 min-w-[140px] text-left">
        <p className="font-bold border-b border-slate-800 pb-1 text-slate-350">{label}</p>
        {payload.map((item: any) => (
          <div key={item.name} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-1 text-slate-400">
              <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: item.color }} />
              {item.name}:
            </span>
            <span className="font-mono font-bold text-slate-100">{item.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminDashboard({
  students,
  attendanceRecords,
  grades,
  progressLogs,
  activeStudentId,
  onSelectStudent,
  onAddDailyLog,
  onAddAttendanceRecord
}: AdminDashboardProps) {
  // New Attendance Form State
  const [attStatus, setAttStatus] = useState<AttendanceStatus>('asistencia');
  const [attMinutes, setAttMinutes] = useState<number>(10);
  const [attJust, setAttJust] = useState<string>('');
  
  // New Progress Log Form State
  const [logSubject, setLogSubject] = useState<string>(SUBJECTS[0]);
  const [logScore, setLogScore] = useState<number>(8);
  const [logParticipation, setLogParticipation] = useState<'Alta' | 'Media' | 'Baja'>('Alta');
  const [logComment, setLogComment] = useState<string>('');
  const [logFlag, setLogFlag] = useState<boolean>(false);

  const [filterQuery, setFilterQuery] = useState('');
  const [showNeedsOnly, setShowNeedsOnly] = useState(false);

  // Chart aggregation view state: Grouped by Student or grouped by Date
  const [chartMode, setChartMode] = useState<'student' | 'date'>('student');

  // Filter students based on selection queries
  const filteredStudents = students.filter(student => {
    const matchesQuery = student.name.toLowerCase().includes(filterQuery.toLowerCase()) || 
                         student.grade.toLowerCase().includes(filterQuery.toLowerCase());
    const matchesNeeds = showNeedsOnly ? student.needsSpecialAttention : true;
    return matchesQuery && matchesNeeds;
  });

  // 1. Group attendance metrics per student
  const attendanceByStudent = students.map(st => {
    const studentRecords = attendanceRecords ? attendanceRecords.filter(r => r.studentId === st.id) : [];
    const asistencias = studentRecords.filter(r => r.status === 'asistencia').length;
    const faltas = studentRecords.filter(r => r.status === 'falta').length;
    const atrasos = studentRecords.filter(r => r.status === 'atraso').length;

    // Get short name (e.g. Santiago Rojas -> Santiago R.)
    const parts = st.name.trim().split(/\s+/);
    const shortName = parts[0] + (parts[1] ? ` ${parts[1][0]}.` : '');

    return {
      name: shortName,
      Asistencias: asistencias,
      Faltas: faltas,
      Atrasos: atrasos
    };
  });

  // 2. Group attendance metrics per Date (Timeline)
  const attendanceByDateMap: { [key: string]: { name: string; dateRaw: string; Asistencias: number; Faltas: number; Atrasos: number } } = {};
  if (attendanceRecords && attendanceRecords.length > 0) {
    attendanceRecords.forEach(r => {
      const rawDate = r.date;
      if (!attendanceByDateMap[rawDate]) {
        const dateParts = rawDate.split('-');
        const day = dateParts[2] || '';
        const monthNum = dateParts[1] || '';
        const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const month = months[parseInt(monthNum, 10) - 1] || monthNum;
        const label = `${day} ${month}`;
        
        attendanceByDateMap[rawDate] = {
          name: label,
          dateRaw: rawDate,
          Asistencias: 0,
          Faltas: 0,
          Atrasos: 0
        };
      }
      
      if (r.status === 'asistencia') {
        attendanceByDateMap[rawDate].Asistencias++;
      } else if (r.status === 'falta') {
        attendanceByDateMap[rawDate].Faltas++;
      } else if (r.status === 'atraso') {
        attendanceByDateMap[rawDate].Atrasos++;
      }
    });
  }

  const attendanceByDate = Object.values(attendanceByDateMap)
    .sort((a, b) => a.dateRaw.localeCompare(b.dateRaw))
    .slice(-7); // display last 7 recorded days for clean visual layout

  const getAttendanceSummary = () => {
    const today = new Date().toISOString().split('T')[0];
    const totalCount = students.length;
    const recordsToday = attendanceRecords.filter(r => r.date === today);
    const absencesToday = recordsToday.filter(r => r.status === 'falta').length;
    const latesToday = recordsToday.filter(r => r.status === 'atraso').length;
    const presentsToday = totalCount - absencesToday;

    // Attendance rate
    const rate = totalCount > 0 ? Math.round((presentsToday / totalCount) * 100) : 100;
    return { absencesToday, latesToday, rate };
  };

  const getAcademicPerformanceSummary = () => {
    const averages = students.map(student => {
      const sGrades = grades.filter(g => g.studentId === student.id);
      if (sGrades.length === 0) return 0;
      const sum = sGrades.reduce((acc, g) => acc + (g.t1 + g.t2 + g.t3) / 3, 0);
      return sum / sGrades.length;
    });

    const failingStudents = averages.filter(v => v < 7.0 && v > 0).length;
    const classGPA = averages.length > 0 ? Number((averages.reduce((sum, v) => sum + v, 0) / averages.length).toFixed(2)) : 0;
    return { failingStudents, classGPA };
  };

  const { absencesToday, latesToday, rate: attendanceRate } = getAttendanceSummary();
  const { failingStudents, classGPA } = getAcademicPerformanceSummary();

  const handleRegisterAttendance = (studentId: string) => {
    const today = new Date().toISOString().split('T')[0];
    onAddAttendanceRecord({
      studentId,
      date: today,
      status: attStatus,
      minutesLate: attStatus === 'atraso' ? attMinutes : undefined,
      justification: attStatus !== 'asistencia' ? attJust : undefined,
      author: 'MSc. Andrés Carvajal'
    });
    // Reset temporary states
    setAttJust('');
  };

  const handleRegisterProgress = (studentId: string) => {
    const today = new Date().toISOString().split('T')[0];
    onAddDailyLog({
      studentId,
      date: today,
      subject: logSubject,
      score: Number(logScore),
      participation: logParticipation,
      comment: logComment,
      flaggedForParent: logFlag
    });
    // Reset progress values
    setLogComment('');
    setLogScore(8);
    setLogFlag(false);
  };

  const activeStudent = students.find(s => s.id === activeStudentId) || students[0];

  return (
    <div className="space-y-6" id="admin-dashboard-container">
      {/* Real-time KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* GPA Academic summary card */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Promedio General</span>
            <span className="p-1 px-1.5 bg-indigo-50 text-indigo-600 rounded text-[10px] font-bold">10.0 Máx</span>
          </div>
          <div className="flex items-baseline justify-between mt-3 mb-1">
            <span className="text-3xl font-mono font-bold text-slate-800">{classGPA}</span>
            <span className="text-xs text-emerald-500 font-medium font-mono">Normal ↑</span>
          </div>
          <div className="w-full h-1 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-indigo-600 transition-all duration-500" style={{ width: `${classGPA * 10}%` }}></div>
          </div>
        </div>

        {/* Attendance Rate percentage card */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Tasa de Asistencia</span>
            <span className="p-1 px-1.5 bg-emerald-50 text-emerald-600 rounded text-[10px] font-bold">Óptima</span>
          </div>
          <div className="flex items-baseline justify-between mt-3 mb-1">
            <span className="text-3xl font-mono font-bold text-slate-800">{attendanceRate}%</span>
            <span className="text-[10px] text-slate-500">{absencesToday} faltas hoy</span>
          </div>
          <div className="w-full h-1 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${attendanceRate}%` }}></div>
          </div>
        </div>

        {/* Lates indicator card */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Atrasos Totales</span>
            <span className="p-1 px-1.5 bg-amber-50 text-amber-600 rounded text-[10px] font-bold">Límite 10m</span>
          </div>
          <div className="flex items-baseline justify-between mt-3 mb-1">
            <span className="text-3xl font-mono font-bold text-amber-600">
              {attendanceRecords.filter(r => r.status === 'atraso').length}
            </span>
            <span className="text-[10px] text-slate-400">Esta semana</span>
          </div>
          <div className="w-full h-1 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-amber-400 transition-all duration-500" style={{ width: '45%' }}></div>
          </div>
        </div>

        {/* Failed students warning card */}
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-tight">Bajo Rendimiento</span>
            <span className="p-0.5 px-1.5 bg-rose-50 text-rose-600 rounded text-[10px] font-bold">Nota &lt; 7</span>
          </div>
          <div className="flex items-baseline justify-between mt-3 mb-1">
            <span className="text-3xl font-mono font-bold text-rose-600">{failingStudents} Alumnos</span>
            <span className="text-[10px] text-rose-500 font-bold">Modo Remedial</span>
          </div>
          <div className="w-full h-1 bg-slate-100 rounded-full mt-2 overflow-hidden">
            <div className="h-full bg-rose-500 transition-all duration-500" style={{ width: `${failingStudents * 20}%` }}></div>
          </div>
        </div>
      </div>

      {/* Chart Panel Section */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs text-left" id="attendance-chart-panel">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-4 mb-4 gap-3">
          <div>
            <span className="text-[10px] text-indigo-600 font-bold uppercase tracking-wider block">Estadísticas de Asistencia</span>
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5 mt-0.5">
              <BarChart2 size={16} className="text-indigo-500" /> Frecuencia de Asistencias, Faltas y Atrasos
            </h3>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg p-1">
            <button
              id="chart-mode-student-btn"
              onClick={() => setChartMode('student')}
              className={`p-1.5 px-3 rounded-md font-bold text-[10px] transition-colors cursor-pointer ${
                chartMode === 'student'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-550 hover:text-slate-800'
              }`}
            >
              Por Estudiante
            </button>
            <button
              id="chart-mode-date-btn"
              onClick={() => setChartMode('date')}
              className={`p-1.5 px-3 rounded-md font-bold text-[10px] transition-colors cursor-pointer ${
                chartMode === 'date'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-550 hover:text-slate-800'
              }`}
            >
              Tendencia Diaria (Historial 7 días)
            </button>
          </div>
        </div>

        {/* Real-time bar chart container */}
        <div className="h-[280px] w-full" id="attendance-bar-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartMode === 'student' ? attendanceByStudent : attendanceByDate}
              margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="name" 
                tick={{ fill: '#64748b', fontSize: 10 }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis 
                tick={{ fill: '#64748b', fontSize: 10 }}
                axisLine={{ stroke: '#cbd5e1' }}
                tickLine={{ stroke: '#cbd5e1' }}
                allowDecimals={false}
              />
              <Tooltip content={<CustomChartTooltip />} cursor={{ fill: '#f8fafc', opacity: 0.5 }} />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '10.5px', fontFamily: 'Inter, sans-serif', paddingTop: '10px' }}
              />
              <Bar name="Asistencias" dataKey="Asistencias" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={30} />
              <Bar name="Atrasos" dataKey="Atrasos" fill="#f59e0b" radius={[4, 4, 0, 0]} maxBarSize={30} />
              <Bar name="Faltas" dataKey="Faltas" fill="#f43f5e" radius={[4, 4, 0, 0]} maxBarSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Main Core Work Split: Student Directory & Action registry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Student Directory */}
        <div className="lg:col-span-4 bg-white rounded-lg border border-slate-200 p-4 space-y-3 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
              <Users size={16} className="text-slate-500" /> Directorio de Paralelo
            </h3>
            <span className="text-xs text-slate-400 font-mono font-semibold">{filteredStudents.length} Alumnos</span>
          </div>

          <div className="space-y-2">
            <input 
              id="student-search-input"
              type="text" 
              placeholder="Buscar estudiante o curso..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full text-xs p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 transition-colors"
            />
            
            <label className="flex items-center space-x-2 text-xs text-slate-600 cursor-pointer select-none">
              <input 
                id="filter-nee-checkbox"
                type="checkbox" 
                checked={showNeedsOnly}
                onChange={() => setShowNeedsOnly(!showNeedsOnly)}
                className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
              />
              <span>Mostrar solo Necesidades Especiales (NEE)</span>
            </label>
          </div>

          <div className="space-y-1.5 max-h-[360px] overflow-y-auto scrollbar-thin">
            {filteredStudents.length === 0 ? (
              <div className="text-center py-10 text-xs text-slate-400">
                Ningún alumno coincide con los filtros.
              </div>
            ) : (
              filteredStudents.map(student => {
                const isActive = student.id === activeStudentId;
                return (
                  <button
                    key={student.id}
                    id={`student-select-${student.id}`}
                    onClick={() => onSelectStudent(student.id)}
                    className={`w-full text-left p-2.5 rounded-lg border transition-all flex items-center justify-between ${
                      isActive 
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-sm' 
                        : 'bg-slate-50 hover:bg-slate-100/70 text-slate-700 border-slate-200/60'
                    }`}
                  >
                    <div className="flex items-center space-x-2 min-w-0">
                      <img 
                        src={student.photoUrl} 
                        alt={student.name} 
                        className="w-8 h-8 rounded-full object-cover border border-slate-300"
                      />
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs truncate leading-tight">{student.name}</h4>
                        <p className={`text-[10px] truncate ${isActive ? 'text-indigo-200' : 'text-slate-400'}`}>
                          {student.grade}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 shrink-0">
                      {student.needsSpecialAttention && (
                        <span className={`text-[8px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                          isActive 
                            ? 'bg-indigo-700 text-indigo-100 border-indigo-500' 
                            : 'bg-indigo-100 text-indigo-700 border-indigo-250'
                        }`}>
                          NEE
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Docente Action Portal Registry */}
        <div className="lg:col-span-8 space-y-6">
          {!activeStudent ? (
            <div className="bg-white rounded-xl border border-slate-150 p-10 text-center space-y-4">
              <Users size={48} className="mx-auto text-slate-300 animate-pulse" />
              <h3 className="font-bold text-sm text-slate-700">No hay estudiantes disponibles</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                No se encontraron alumnos en la nómina de este curso. Registre o importe alumnos para habilitar los registros diarios de asistencia y calificaciones formativas.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-100 p-5 space-y-5">
              {/* Header selection info */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] text-indigo-600 font-semibold tracking-wider uppercase block">Portal Docente - Registro Diario</span>
                  <h3 className="font-bold text-base text-slate-800">Evaluación del Progreso para: {activeStudent.name}</h3>
                </div>
                <div className="text-right">
                  <span className="text-xs bg-slate-50 text-slate-500 border border-slate-200 px-2 py-1 rounded-md font-mono">
                    Representante: {activeStudent.parentName}
                  </span>
                </div>
              </div>

              {/* Split controls: Attendance vs Progress */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                
                {/* Box 1: Registrar Asistencia del Día */}
                <div className="space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  <div className="flex items-center space-x-1.5 text-slate-800 font-semibold text-xs border-b border-slate-100 pb-2">
                    <Calendar size={14} className="text-indigo-600" />
                    <h4>Asistencia e Incidentes</h4>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">Estado en aula</label>
                      <div className="grid grid-cols-3 gap-1 grid-dense">
                        {(['asistencia', 'falta', 'atraso'] as AttendanceStatus[]).map(status => (
                          <button
                            key={status}
                            id={`att-status-${status}`}
                            type="button"
                            onClick={() => setAttStatus(status)}
                            className={`py-1.5 rounded-md text-[10px] font-bold capitalize border transition-all ${
                              attStatus === status 
                                ? status === 'asistencia' ? 'bg-emerald-500 text-white border-emerald-600 shadow-xs' :
                                  status === 'falta' ? 'bg-rose-500 text-white border-rose-600 shadow-xs' :
                                  'bg-amber-500 text-white border-amber-600 shadow-xs'
                                : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {status}
                          </button>
                        ))}
                      </div>
                    </div>

                    {attStatus === 'atraso' && (
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">Minutos de atraso</label>
                        <input 
                          id="att-minutes-input"
                          type="number" 
                          min={1} 
                          max={120}
                          value={attMinutes}
                          onChange={(e) => setAttMinutes(Number(e.target.value))}
                          className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    )}

                    {attStatus !== 'asistencia' && (
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">Justificación o Motivo</label>
                        <input 
                          id="att-justification-input"
                          type="text" 
                          placeholder="ej. Cita médica dental, transporte descompuesto..."
                          value={attJust}
                          onChange={(e) => setAttJust(e.target.value)}
                          className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    )}

                    <button
                      id="register-attendance-submit"
                      type="button"
                      onClick={() => handleRegisterAttendance(activeStudent.id)}
                      className="w-full text-xs py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 mt-2"
                    >
                      <CheckCircle2 size={13} /> Registrar y Notificar Familiar
                    </button>
                  </div>
                </div>

                {/* Box 2: Diagnóstico de Avance Diario y Desempeño */}
                <div className="space-y-4 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  <div className="flex items-center space-x-1.5 text-slate-800 font-semibold text-xs border-b border-slate-100 pb-2">
                    <BookOpen size={14} className="text-indigo-600" />
                    <h4>Diario de Calificación Formativa</h4>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">Materia</label>
                        <select
                          id="log-subject-select"
                          value={logSubject}
                          onChange={(e) => setLogSubject(e.target.value)}
                          className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                        >
                          {SUBJECTS.map(subj => (
                            <option key={subj} value={subj}>{subj}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">Nota formativa (1-10)</label>
                        <input 
                          id="log-score-input"
                          type="number" 
                          min={1} 
                          max={10} 
                          step={0.5}
                          value={logScore}
                          onChange={(e) => setLogScore(Number(e.target.value))}
                          className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 font-mono font-semibold"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">Participación</label>
                        <select
                          id="log-participation-select"
                          value={logParticipation}
                          onChange={(e) => setLogParticipation(e.target.value as any)}
                          className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500"
                        >
                          <option value="Alta">Alta</option>
                          <option value="Media">Media</option>
                          <option value="Baja">Baja</option>
                        </select>
                      </div>

                      <div className="flex items-end mb-1">
                        <label className="flex items-center space-x-1.5 text-xs text-slate-600 cursor-pointer pb-1.5">
                          <input 
                            id="log-flag-checkbox"
                            type="checkbox" 
                            checked={logFlag}
                            onChange={() => setLogFlag(!logFlag)}
                            className="rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                          />
                          <span className="text-[10px] font-medium text-rose-500 flex items-center gap-0.5">
                            <AlertCircle size={10} /> Forzar Correo Push
                          </span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] text-slate-400 uppercase font-semibold mb-1">Observación formativa diaria</label>
                      <textarea
                        id="log-comment-textarea"
                        placeholder="ej. Excelente participación oral, completó los ejercicios con alta destreza..."
                        value={logComment}
                        onChange={(e) => setLogComment(e.target.value)}
                        className="w-full text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-500 resize-none h-11"
                      />
                    </div>

                    <button
                      id="register-progress-submit"
                      type="button"
                      onClick={() => handleRegisterProgress(activeStudent.id)}
                      className="w-full text-xs py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 mt-2"
                    >
                      <PlusCircle size={13} /> Guardar Diario Pedagógico
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
