/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Send, Sparkles, AlertCircle, Loader, CheckCircle2, ChevronRight, 
  Mail, MessageSquare, Copy, ClipboardCheck, WifiOff
} from 'lucide-react';
import { Student } from '../types';

interface ReportIAProps {
  student: Student;
  onTriggerEmailPush: (type: 'atraso' | 'falta' | 'calificacion' | 'nee', title: string, body: string, email: string) => void;
  offlineMode?: boolean;
}

export default function ReportIA({
  student,
  onTriggerEmailPush,
  offlineMode
}: ReportIAProps) {
  const [commsType, setCommsType] = useState<'atraso' | 'falta' | 'calificacion' | 'nee'>('atraso');
  const [additionalDetails, setAdditionalDetails] = useState('');
  
  // Gemini generation states
  const [loading, setLoading] = useState(false);
  const [draftResult, setDraftResult] = useState('');
  const [copied, setCopied] = useState(false);
  const [sentLog, setSentLog] = useState<string | null>(null);

  const handleAutocompleteMetrics = () => {
    switch (commsType) {
      case 'atraso':
        return { subject: 'Ingreso Mañana', minutesLate: 15, date: 'Hoy' };
      case 'falta':
        return { date: 'Hoy', urgency: 'Inmediata' };
      case 'calificacion':
        return { subject: 'Matemáticas y Literatura', average: 6.8 };
      case 'nee':
        return { milestone: 'Lectura Comprensiva', compliance: 'Logrado' };
    }
  };

  const handleGenerateWithAI = async () => {
    setLoading(true);
    setDraftResult('');
    setSentLog(null);

    if (offlineMode) {
      // Offline local template engine to maintain complete functional continuity
      setTimeout(() => {
        const fallbacks: Record<string, string> = {
          atraso: `Estimado(a) ${student.parentName},\n\nLe escribimos de manera respetuosa de parte de la Unidad Académica de la U.E. Atahualpa para informarle que su representado(a), ${student.name}, ha registrado un atraso el día de hoy, ingresando tarde a la primera hora de clase.\n\nLe solicitamos cordialmente conversar con el estudiante para coordinar medidas que aseguren su llegada puntual y no interrumpir su rendimiento pedagógico temprano. El diario escolar físico debe ser firmado mañana.\n\nAtentamente,\nDocente Tutor / Coordinación Académica\nEduGestión Pro (Redactor Local Offline)`,
          falta: `Estimado(a) ${student.parentName},\n\nLe notificamos con carácter de urgencia de parte de la Coordinación Docente que su representado(a), ${student.name}, ha registrado una inasistencia injustificada el día de hoy.\n\nPor favor comuníquese de manera oportuna con la secretaría o el tutor del paralelo para justificar la inasistencia física.\n\nAtentamente,\nCoordinación de Gestión Estudiantil y Equipo Docente (Redactor Local Offline)`,
          calificacion: `Estimado(a) ${student.parentName},\n\nLe compartimos una alerta de rendimiento para su representado(a), ${student.name}. Se ha registrado una calificación que requiere atención y refuerzo académico inmediato en las materias asignadas.\n\nRecomendamos revisar la matriz trimestral de calificaciones para programar tutorías complementarias con el docente de área.\n\nAtentamente,\nCoordinación de Gestión Estudiantil y Equipo Docente (Redactor Local Offline)`,
          nee: `Estimado(a) ${student.parentName},\n\nEs un agrado para el departamento psicopedagógico DECE compartirle los avances positivos en el Plan NEE de su representado(a), ${student.name}.\n\nEl estudiante ha completado con éxito un hito adaptado clave en el área académica correspondiente. Seguimos comprometidos con el plan de adaptaciones curriculares.\n\nAtentamente,\nCoordinación de Gestión Estudiantil y Equipo Docente (Redactor Local Offline)`
        };
        const text = fallbacks[commsType] || `Estimado(a) ${student.parentName},\n\nLe enviamos este reporte escolar personalizado para ${student.name}. Consolidamos el avance académico en cada materia. Por favor revise el portal escolar.\n\nAtentamente,\nU.E. Académica (Redactor Local Offline)`;
        setDraftResult(text);
        setLoading(false);
      }, 750);
      return;
    }

    try {
      const metrics = handleAutocompleteMetrics();
      const response = await fetch('/api/generate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student,
          type: commsType,
          metrics,
          additionalDetails: additionalDetails.trim()
        }),
      });

      const data = await response.json();
      if (data.draft) {
        setDraftResult(data.draft);
      } else {
        setDraftResult("No se pudo estructurar el borrador del reporte académico en este momento.");
      }
    } catch (err) {
      console.error(err);
      setDraftResult("Error de comunicación de red con el motor de IA escolar.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyDraft = () => {
    if (!draftResult) return;
    navigator.clipboard.writeText(draftResult);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendSimulatedNotification = () => {
    if (!draftResult) return;
    
    // Construct automated titles
    const titles = {
      atraso: '⚠️ Alerta: Atraso Escolar Registrado',
      falta: '🚫 Alerta: Inasistencia Registrada',
      calificacion: '📊 Reporte Académico Trimestral',
      nee: '💫 Avances y Logros Pedagógicos NEE'
    };

    onTriggerEmailPush(
      commsType,
      titles[commsType],
      draftResult,
      student.parentEmail
    );

    setSentLog(`Notificación push enviada con éxito al correo del representante: ${student.parentEmail}. Una alerta sonora y visual se ha sincronizado en su pantalla móvil.`);
    
    // Auto reset draft
    setTimeout(() => {
      setSentLog(null);
    }, 6000);
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-5 shadow-xs" id="report-ia-container">
      {/* Header section */}
      <div className="border-b border-slate-205 pb-3 flex justify-between items-center flex-wrap gap-2">
        <div>
          <span className="text-[10px] text-indigo-600 font-semibold tracking-wider uppercase block">IA Redactor Escolar Autómata</span>
          <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
            <Sparkles size={16} className="text-indigo-600 animate-pulse" /> Generación de Reportes con Inteligencia Artificial
          </h3>
        </div>

        <div className="text-right">
          {offlineMode ? (
            <span className="text-[10px] text-rose-600 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full font-bold flex items-center gap-1 select-none">
              <WifiOff size={11} className="text-rose-500 animate-pulse" /> Redactor Local (Offline)
            </span>
          ) : (
            <span className="text-[10px] text-indigo-650 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full font-bold flex items-center gap-1 select-none">
              ● Redactor Inteligente (Online)
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Left Form: Choice selectors */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg space-y-4 shadow-2xs">
            
            {/* Communication reason toggle */}
            <div>
              <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1.5">Motivo de Notificación</label>
              <div className="space-y-1.5">
                {[
                  { value: 'atraso', label: 'Alerta de Atraso (Incidentes)', desc: 'Santiago o el alumno registra lates escolares.' },
                  { value: 'falta', label: 'Ausencia o Falta Inasistida', desc: 'No se presentó al bloque de clases.' },
                  { value: 'calificacion', label: 'Bajo Rendimiento o Calificación', desc: 'Alertar sobre notas escolares críticas.' },
                  { value: 'nee', label: 'Reporte de Progreso NEE Especial', desc: 'Avances adaptativos del plan de apoyo.' }
                ].map(op => (
                  <button
                    key={op.value}
                    id={`comms-toggle-${op.value}`}
                    type="button"
                    onClick={() => {
                      setCommsType(op.value as any);
                      setDraftResult('');
                    }}
                    className={`w-full text-left p-2.5 rounded-md border transition-all ${
                      commsType === op.value 
                        ? 'bg-indigo-600 border-indigo-700 text-white shadow-sm' 
                        : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200/80'
                    }`}
                  >
                    <span className="font-bold text-xs block leading-tight">{op.label}</span>
                    <span className={`text-[9px] block mt-0.5 ${commsType === op.value ? 'text-slate-300' : 'text-slate-400'}`}>
                      {op.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom additional insights input */}
            <div>
              <label className="block text-[10px] text-slate-400 font-bold uppercase mb-1">Notas del Docente (Opcional)</label>
              <textarea
                id="ia-additional-details"
                placeholder="ej. Conversó cordialmente con el alumno, se solicita que firme el diario escolar físico de mañana..."
                value={additionalDetails}
                onChange={(e) => setAdditionalDetails(e.target.value)}
                className="w-full text-xs p-2 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none h-14"
              />
            </div>

            {/* AI Call Trigger button */}
            <button
              id="ia-generate-btn"
              type="button"
              disabled={loading}
              onClick={handleGenerateWithAI}
              className="w-full text-xs py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-extrabold rounded-md transition-all flex items-center justify-center gap-1.5 shadow-sm"
            >
              {loading ? (
                <>
                  <Loader size={13} className="animate-spin" /> Redactando Borrador...
                </>
              ) : (
                <>
                  <Sparkles size={13} /> Autoredactar con IA
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Preview Box: Live output */}
        <div className="lg:col-span-3 flex flex-col justify-between bg-slate-50 rounded-lg border border-slate-200 p-4 min-h-[300px]">
          
          <div className="flex-1 space-y-3 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="font-bold text-xs text-slate-700 uppercase flex items-center gap-1">
                <Mail size={13} className="text-slate-500" /> Vista Previa del Mensaje para Padres
              </span>
              <span className="text-[9px] font-semibold text-slate-400">Canal: Email Alterno + Push</span>
            </div>

            {loading ? (
              <div className="flex-1 flex flex-col items-center justify-center py-10 space-y-2">
                <Loader size={24} className="animate-spin text-indigo-500" />
                <p className="text-xs text-slate-500">Unidad de IA analizando los datos escolares del alumno...</p>
              </div>
            ) : draftResult ? (
              <div className="flex-1 bg-white p-3.5 rounded-md border border-slate-200 text-xs text-slate-650 leading-relaxed font-sans select-all select-text whitespace-pre-wrap max-h-[290px] overflow-y-auto">
                {draftResult}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-white border border-dashed border-slate-250 rounded-md">
                <MessageSquare size={24} className="text-slate-300 mb-1" />
                <p className="text-xs font-semibold text-slate-500">Sin borrador activo</p>
                <p className="text-[10px] text-zinc-400 mt-0.5">Seleccione el motivo escolar y pulse "Autoredactar con IA" para disparar la redacción guiada por el modelo.</p>
              </div>
            )}
          </div>

          {/* Action Footer */}
          {draftResult && !loading && (
            <div className="pt-3 border-t border-slate-200 mt-3 flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center space-x-1.5">
                <button
                  id="ia-copy-btn"
                  onClick={handleCopyDraft}
                  className="text-[10px] font-bold px-2.5 py-1.5 bg-white text-slate-700 border hover:bg-slate-50 rounded-md transition-colors flex items-center gap-1 shadow-xs"
                >
                  {copied ? (
                    <>
                      <ClipboardCheck size={12} className="text-emerald-600" /> ¡Copiado!
                    </>
                  ) : (
                    <>
                      <Copy size={12} /> Copiar al portapapeles
                    </>
                  )}
                </button>
              </div>

              <button
                id="ia-dispatch-btn"
                onClick={handleSendSimulatedNotification}
                className="text-[10px] font-extrabold px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md transition-all flex items-center gap-1.5 shadow-xs uppercase tracking-wider"
              >
                <Send size={11} /> Enviar Alerta y Sincronizar Móvil
              </button>
            </div>
          )}

          {/* Toast Alerts feedback logs */}
          {sentLog && (
            <div className="mt-3 p-2.5 bg-emerald-50 border border-emerald-100 rounded-lg text-[10px] text-emerald-800 flex items-start gap-1.5 animate-bounce">
              <CheckCircle2 size={13} className="text-emerald-500 shrink-0 mt-0.5" />
              <span>{sentLog}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
