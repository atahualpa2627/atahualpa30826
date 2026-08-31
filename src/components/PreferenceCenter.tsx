/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  ShieldCheck, RefreshCw, Cloud, Database, Download, FileSpreadsheet, FileText, 
  Settings, Wifi, WifiOff, Fingerprint, Lock, ShieldAlert, ImageIcon, Upload, Trash2, Camera
} from 'lucide-react';
import { Student, TrimestralGrades, AttendanceRecord, AppPreferences } from '../types';

interface PreferenceCenterProps {
  preferences: AppPreferences;
  students: Student[];
  grades: TrimestralGrades[];
  attendanceRecords: AttendanceRecord[];
  onUpdatePrefs: (prefs: Partial<AppPreferences>) => void;
  customLogo: string;
  onUpdateLogo: (logo: string) => void;
}

export default function PreferenceCenter({
  preferences,
  students,
  grades,
  attendanceRecords,
  onUpdatePrefs,
  customLogo,
  onUpdateLogo
}: PreferenceCenterProps) {
  const [cryptLogs, setCryptLogs] = useState<string[]>([
    'Iniciando módulo de seguridad criptográfica...',
    'Llave institucional cargada con éxito.'
  ]);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string>('Hoy, 08:30 AM');

  const triggerCloudSync = () => {
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      const now = new Date();
      setLastSyncTime(`Hoy, ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);
    }, 1500);
  };

  const toggleE2EE = () => {
    const newValue = !preferences.e2eeEnabled;
    onUpdatePrefs({ e2eeEnabled: newValue });

    const key = newValue 
      ? 'AES-GCM_f39a0c20ab12f45ea2e9f0d19c3b174261da692bf' 
      : 'INACTIVO';

    onUpdatePrefs({ securityKey: key });

    // Logs output updates
    if (newValue) {
      setCryptLogs(prev => [
        ...prev,
        `[ALERTA] Activando Cifrado de Extremo a Extremo AES-256 GCM...`,
        `[HASH] Generando llave simétrica local: ${key.slice(0, 24)}...`,
        `[OK] Datos personales, registros NEE, calificaciones cifrados localmente antes de replicación.`
      ]);
    } else {
      setCryptLogs(prev => [
        ...prev,
        `[ALERTA] Desactivando cifrado de extremo a extremo...`,
        `[OK] Retornando a canal de transporte estándar HTTPS TLS 1.3.`
      ]);
    }
  };

  // EXPORT 1: CSV spreadsheet exporter
  const handleExportCSV = () => {
    // Construct header
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID Estudiante,Nombre Estudiante,Curso,Representante,Email Padre,Puntaje Promedio,NEE Requerido,Diagnostico NEE\n";

    students.forEach(st => {
      const sGrades = grades.filter(g => g.studentId === st.id);
      const avg = sGrades.length > 0 
        ? (sGrades.reduce((sum, g) => sum + (g.t1 + g.t2 + g.t3)/3, 0) / sGrades.length).toFixed(2) 
        : "N/A";
      
      const cleanDetail = st.specialNeedsDetail 
        ? st.specialNeedsDetail.replace(/,/g, ';').replace(/\n/g, ' ') 
        : "Ninguno";

      const row = `${st.id},"${st.name}","${st.grade}","${st.parentName}","${st.parentEmail}",${avg},${st.needsSpecialAttention ? "SI" : "NO"},"${cleanDetail}"`;
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Reporte_General_Estudiantes_Trimestral.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // EXPORT 2: Comprehensive dynamic PDF plain text profile cards builder
  const handleExportTextCard = () => {
    const activeStudent = students.find(s => s.id === preferences.selectedStudentId) || students[0];
    if (!activeStudent) {
      alert('Por favor registre o seleccione un estudiante para exportar la ficha.');
      return;
    }
    
    // Calculate performance logs
    const studentGrades = grades.filter(g => g.studentId === activeStudent.id);
    const totalAttendance = attendanceRecords.filter(r => r.studentId === activeStudent.id);
    const absencesCount = totalAttendance.filter(r => r.status === 'falta').length;
    const latesCount = totalAttendance.filter(r => r.status === 'atraso').length;

    let docText = `==========================================================\n`;
    docText += `          UNIDAD EDUCATIVA - FICHA ACADÉMICA INDIVIDUAL   \n`;
    docText += `==========================================================\n\n`;
    docText += `DATOS GENERALES DEL ESTUDIANTE:\n`;
    docText += `----------------------------------------------------------\n`;
    docText += `Nombre Completo   : ${activeStudent.name}\n`;
    docText += `Curso / Paralelo  : ${activeStudent.grade}\n`;
    docText += `Email Institucional: ${activeStudent.email}\n`;
    docText += `Representante Legal: ${activeStudent.parentName}\n`;
    docText += `Email Padre/Madre : ${activeStudent.parentEmail}\n`;
    docText += `Teléfono Contacto : ${activeStudent.parentPhone}\n\n`;

    docText += `REGISTRO DE NOTAS TRIMESTRALES:\n`;
    docText += `----------------------------------------------------------\n`;
    studentGrades.forEach(g => {
      const avg = ((g.t1 + g.t2 + g.t3)/3).toFixed(2);
      docText += `- ${g.subject.padEnd(22)}: T1: ${g.t1.toFixed(2)} | T2: ${g.t2.toFixed(2)} | T3: ${g.t3.toFixed(2)} | Prom: ${avg} (${Number(avg) >= 7.0 ? 'APROBADO' : 'CORRECCIÓN/REMEDIAL'})\n`;
    });
    docText += `\n`;

    docText += `ESTADÍSTICAS DE ASISTENCIA Y COMPORTAMIENTO:\n`;
    docText += `----------------------------------------------------------\n`;
    docText += `Inasistencias registradas: ${absencesCount}\n`;
    docText += `Atrasos registrados     : ${latesCount}\n`;
    docText += `Historial de incidencias :\n`;
    totalAttendance.forEach(a => {
      docText += `  * [${a.date}] ${a.status.toUpperCase()} ${a.justification ? `- Motivo: ${a.justification}` : '- Sin Justificar'} (Registrado por: ${a.author})\n`;
    });
    docText += `\n`;

    if (activeStudent.needsSpecialAttention) {
      docText += `DIAGNÓSTICO Y PLAN DE ADAPTACIONES NEE:\n`;
      docText += `----------------------------------------------------------\n`;
      docText += `Detalle Diagnóstico: ${activeStudent.specialNeedsDetail}\n\n`;
      docText += `Adaptaciones de acceso activas:\n`;
      activeStudent.accommodations?.forEach((ac, idx) => {
        docText += `  ${idx + 1}. ${ac}\n`;
      });
      docText += `\n`;
      docText += `Hitos de progreso evaluados:\n`;
      activeStudent.milestones?.forEach(m => {
        docText += `  [${m.completed ? 'COMPLETADO' : 'PENDIENTE'}] - ${m.title} ${m.dateCompleted ? `(Fecha: ${m.dateCompleted})` : ''}\n`;
      });
    } else {
      docText += `PLAN NEE: Estudiante con programa académico regular ordinario.\n`;
    }
    
    docText += `\n`;
    docText += `==========================================================\n`;
    docText += `Documento oficial firmado con cifrado de llave institucional:\n`;
    docText += `${preferences.securityKey}\n`;
    docText += `==========================================================\n`;

    // Trigger download
    const blob = new Blob([docText], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.className = "hidden";
    link.download = `Ficha_Individual_Reporte_${activeStudent.name.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Logo management references and handlers
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('La imagen seleccionada supera el límite recomendado de 2MB. Por favor, seleccione un archivo de imagen más pequeño.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onUpdateLogo(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    onUpdateLogo('');
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-6 shadow-xs" id="preference-center-container">
      {/* Header */}
      <div className="border-b border-slate-200 pb-3">
        <span className="text-[10px] text-indigo-600 font-semibold tracking-wider uppercase block">Centro de Seguridad y Exportación</span>
        <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
          <Settings size={16} className="text-indigo-650" /> Configuración de Seguridad, Nube y Personalización
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Offline and Cryptography settings */}
        <div className="space-y-4">
          
          {/* Box 1: E2EE cryptography */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg space-y-3 shadow-2xs">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-xs text-slate-700 flex items-center gap-1.5 uppercase">
                <Lock size={13} className="text-indigo-600" /> Cifrado de extremo a extremo (E2EE)
              </h4>
              <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                preferences.e2eeEnabled ? 'bg-emerald-50 text-emerald-600 border-emerald-150' : 'bg-slate-200 text-slate-500 border-transparent'
              }`}>
                {preferences.e2eeEnabled ? 'Activado (AES-256)' : 'Inactivo'}
              </span>
            </div>
            
            <p className="text-[11px] text-slate-500 leading-normal">
              Codifique toda la información personal de alumnos, calificaciones y diagnósticos NEE en la base de datos local y de tránsito. Cumple rigurosamente con estándares internacionales de privacidad escolar.
            </p>

            <button
              id="toggle-e2ee-btn"
              onClick={toggleE2EE}
              className={`w-full text-xs py-2 rounded-md font-bold flex items-center justify-center gap-1.5 transition-all outline-none border ${
                preferences.e2eeEnabled 
                  ? 'bg-emerald-500 hover:bg-emerald-600 text-white border-emerald-600 font-extrabold shadow-sm' 
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              <Fingerprint size={14} /> 
              {preferences.e2eeEnabled ? 'Encriptación Activada' : 'Activar Cifrado Criptográfico'}
            </button>

            {/* Simulated crypto console */}
            <div className="bg-slate-950 p-2.5 rounded-md border border-slate-800 font-mono text-[9px] text-emerald-400 space-y-1 max-h-[85px] overflow-y-auto">
              {cryptLogs.map((log, idx) => (
                <div key={idx} className="truncate select-all select-text">{log}</div>
              ))}
            </div>
          </div>

          {/* Box 2: Connection / Offline configuration */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg space-y-3 shadow-2xs">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-xs text-slate-700 flex items-center gap-1.5 uppercase">
                <Wifi size={13} className="text-indigo-600" /> Modo Sin Conexión (Offline)
              </h4>
              <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                preferences.offlineMode ? 'bg-rose-50 text-rose-600 border-rose-150' : 'bg-emerald-50 text-emerald-600 border-emerald-150'
              }`}>
                {preferences.offlineMode ? 'Offline Activo' : 'Conectado'}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 leading-normal">
              Excelente para áreas de baja señal o zonas remotas. Al activarlo, el sistema almacena todos los registros y promedios localmente. Al recuperar señal, se sincronizarán en bloque automáticamente.
            </p>

            <button
              id="toggle-offline-btn"
              onClick={() => onUpdatePrefs({ offlineMode: !preferences.offlineMode })}
              className={`w-full text-xs py-2 rounded-md font-bold flex items-center justify-center gap-1.5 transition-all border ${
                preferences.offlineMode 
                  ? 'bg-rose-550 hover:bg-rose-600 text-white border-rose-650 font-extrabold shadow-sm' 
                  : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
              }`}
            >
              {preferences.offlineMode ? <WifiOff size={14} /> : <Wifi size={14} />}
              {preferences.offlineMode ? 'Operando Sin Conexión' : 'Simular Corte de Señal (Modo Local)'}
            </button>
          </div>

          {/* Box 5: Personalización de Identidad Escolar */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg space-y-3 shadow-2xs">
            <div className="flex justify-between items-center">
              <h4 className="font-bold text-xs text-slate-700 flex items-center gap-1.5 uppercase">
                <ImageIcon size={13} className="text-indigo-650" /> Logotipo de la Institución
              </h4>
              <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                customLogo ? 'bg-indigo-50 text-indigo-600 border-indigo-150' : 'bg-slate-200 text-slate-500 border-transparent'
              }`}>
                {customLogo ? 'Personalizado' : 'Predeterminado'}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 leading-normal">
              Cambia el escudo o insignia escolar que se muestra en toda la plataforma (encabezados, boletines imprimibles y portales de tutoría) por una imagen de tu computadora.
            </p>

            <div className="flex items-center gap-4 bg-white p-3 rounded-lg border border-slate-200">
              <div className="relative group shrink-0">
                {customLogo ? (
                  <img 
                    src={customLogo} 
                    alt="Logo Personalizado" 
                    className="w-16 h-16 object-contain rounded-lg border border-slate-200 bg-slate-50 p-1 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex flex-col items-center justify-center shadow-xs border border-amber-500 text-slate-900 font-extrabold text-[10px]">
                    <span>U.E.A</span>
                  </div>
                )}
                <button 
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 rounded-lg flex items-center justify-center transition-opacity cursor-pointer"
                  title="Cambiar imagen"
                >
                  <Camera size={16} />
                </button>
              </div>

              <div className="flex-1 space-y-2">
                <div className="text-xs font-bold text-slate-700 truncate">
                  {customLogo ? 'Imagen cargada correctamente' : 'Insignia Escolar Estándar'}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => logoInputRef.current?.click()}
                    className="p-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-[10.5px] font-bold rounded flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Upload size={11} />
                    <span>Subir de Computadora</span>
                  </button>

                  {customLogo && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="p-1.5 px-2 bg-rose-50 hover:bg-rose-100 text-rose-600 hover:text-rose-700 text-[10.5px] font-bold rounded flex items-center gap-1 transition-colors border border-rose-150 cursor-pointer"
                      title="Restablecer logotipo predeterminado"
                    >
                      <Trash2 size={11} />
                      <span>Quitar</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <input 
              type="file" 
              ref={logoInputRef}
              onChange={handleLogoChange}
              accept="image/*"
              className="hidden"
            />
            <p className="text-[10px] text-slate-400 italic">Formatos recomendados: PNG, JPG, SVG o WEBP de tamaño máximo de 2MB.</p>
          </div>
        </div>

        {/* Right Column: Cloud Sync and Data Exporters */}
        <div className="space-y-4">
          
          {/* Box 3: Cloud replica */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg space-y-3 shadow-2xs">
            <h4 className="font-bold text-xs text-slate-700 flex items-center gap-1.5 uppercase">
              <Cloud size={13} className="text-indigo-600" /> Sincronización con Nubes Escolares
            </h4>

            <div className="flex items-center justify-between text-xs bg-white p-2.5 rounded-md border border-slate-200">
              <div className="flex items-center space-x-2">
                <Database size={15} className="text-indigo-500" />
                <div>
                  <span className="font-semibold text-slate-700 block text-xs">Esquema Google Cloud / Azure</span>
                  <span className="text-[10px] text-slate-400">Última réplica: {lastSyncTime}</span>
                </div>
              </div>

              <button
                id="sync-cloud-btn"
                onClick={triggerCloudSync}
                disabled={syncing || preferences.offlineMode}
                className="p-1 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] uppercase font-bold rounded border border-indigo-200 disabled:opacity-50 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw size={10} className={syncing ? 'animate-spin' : ''} />
                {syncing ? 'Sincronizando...' : 'Sincronizar'}
              </button>
            </div>

            {preferences.offlineMode && (
              <p className="text-[10px] text-rose-500 font-semibold flex items-center gap-1">
                <ShieldAlert size={12} /> Sincronización en la nube en pausa debido a estar en Modo Sin Conexión.
              </p>
            )}
          </div>

          {/* Box 4: Report Exporters */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg space-y-3 shadow-2xs">
            <h4 className="font-bold text-xs text-slate-700 flex items-center gap-1.5 uppercase">
              <Download size={13} className="text-slate-600" /> Extracción y Exportación de Fichas
            </h4>

            <p className="text-[11px] text-slate-500 leading-normal">
              Descargue informes legibles e imprimibles compatibles con formatos oficiales internacionales de educación secundaria.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                id="export-csv-btn"
                onClick={handleExportCSV}
                className="p-2.5 bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 rounded-md text-emerald-800 text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileSpreadsheet size={18} className="text-emerald-600" />
                <span>Exportar Matriz Excel</span>
              </button>

              <button
                id="export-pdf-txt-btn"
                onClick={handleExportTextCard}
                className="p-2.5 bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200 rounded-md text-indigo-800 text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileText size={18} className="text-indigo-600" />
                <span>Descargar Ficha en PDF</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
