/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ShieldAlert, CheckSquare, Square, Plus, Trash2, Award, ClipboardList, Target
} from 'lucide-react';
import { Student } from '../types';

interface NeeModuleProps {
  students: Student[];
  activeStudentId: string;
  onUpdateMilestone: (studentId: string, milestoneId: string, completed: boolean) => void;
  onAddAccommodation: (studentId: string, text: string) => void;
  onAddMilestone: (studentId: string, text: string) => void;
}

export default function NeeModule({
  students,
  activeStudentId,
  onUpdateMilestone,
  onAddAccommodation,
  onAddMilestone
}: NeeModuleProps) {
  const [newAccInput, setNewAccInput] = useState('');
  const [newMileInput, setNewMileInput] = useState('');

  const student = students.find(s => s.id === activeStudentId) || students[0];

  const handleAddAcc = () => {
    if (!student || !newAccInput.trim()) return;
    onAddAccommodation(student.id, newAccInput.trim());
    setNewAccInput('');
  };

  const handleAddMile = () => {
    if (!student || !newMileInput.trim()) return;
    onAddMilestone(student.id, newMileInput.trim());
    setNewMileInput('');
  };

  // Milestone Stats
  const milestones = student?.milestones || [];
  const completedCount = milestones.filter(m => m.completed).length;
  const totalCount = milestones.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  if (!student) {
    return (
      <div className="bg-white rounded-lg border border-slate-200 p-10 text-center space-y-4 shadow-xs" id="nee-module-container">
        <ClipboardList size={48} className="mx-auto text-slate-300 animate-pulse" />
        <h3 className="font-bold text-sm text-slate-700">No hay estudiantes cargados o seleccionados</h3>
        <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
          Para ver el módulo de Necesidades Educativas Especiales (NEE), asegúrese de tener alumnos registrados en el curso activo o inicie sesión como tutor de aula con permisos correspondientes.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-6 shadow-xs" id="nee-module-container">
      {/* Header info */}
      <div className="border-b border-slate-200 pb-3 flex justify-between items-center flex-wrap gap-2">
        <div>
          <span className="text-[10px] text-indigo-600 font-semibold tracking-wider uppercase block">Módulo de Seguimiento Especializado</span>
          <h3 className="font-bold text-sm text-slate-800 flex items-center gap-1.5">
            <ShieldAlert size={16} className="text-indigo-600" /> Necesidades Educativas Especiales (NEE)
          </h3>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400 font-medium">Estudiante seleccionado:</span>
          <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-150 px-2.5 py-1 rounded font-bold">
            {student.name}
          </span>
        </div>
      </div>

      {/* Main NEE Check or Status box */}
      {!student.needsSpecialAttention ? (
        <div className="text-center py-10 bg-slate-50 border border-dashed rounded-lg p-6 border-slate-300">
          <ClipboardList size={32} className="mx-auto text-slate-400 mb-2" />
          <h4 className="font-bold text-xs text-slate-600">Este Alumno No Requiere Adaptaciones NEE</h4>
          <p className="text-[11px] text-slate-400 mt-1 max-w-md mx-auto">
            Santiago o el alumno seleccionado cuenta con un programa académico regular estándar. Seleccione un alumno registrado con adaptaciones NEE (como Camila Ortiz o Sebastián Mendoza) para ver la bitácora técnica de apoyo pedagógico.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Left Column: Technical Diagnosis & Accommodations */}
          <div className="md:col-span-12 lg:col-span-5 space-y-5">
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg space-y-3">
              <h4 className="font-bold text-xs text-slate-700 flex items-center gap-1.5 uppercase tracking-wide">
                <ClipboardList size={13} className="text-indigo-600" /> Diagnóstico y Perfil Técnico
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed font-sans bg-white p-3 rounded-md border border-slate-200">
                {student.specialNeedsDetail}
              </p>
            </div>

            {/* Accommodations list edit */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg space-y-3">
              <h4 className="font-bold text-xs text-slate-700 flex items-center gap-1.5 uppercase tracking-wide">
                <Target size={13} className="text-indigo-600" /> Adaptaciones de Acceso
              </h4>

              <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
                {student.accommodations?.map((acc, idx) => (
                  <div key={idx} className="bg-white p-2.5 rounded-md border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
                    <span className="inline-block h-4 w-4 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-tight">{acc}</span>
                  </div>
                ))}
              </div>

              {/* Add Accommodation Input */}
              <div className="flex gap-1.5 pt-1">
                <input 
                   id="nee-acc-input"
                  type="text" 
                  placeholder="Nueva especificación de adaptación..."
                  value={newAccInput}
                  onChange={(e) => setNewAccInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddAcc()}
                  className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-550"
                />
                <button
                  id="nee-acc-add-btn"
                  onClick={handleAddAcc}
                  className="px-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md flex items-center justify-center transition-colors shadow-xs shrink-0"
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Pedagogic Milestones list & Progress metric */}
          <div className="md:col-span-12 lg:col-span-7 bg-slate-50 border border-slate-200 p-4 rounded-lg space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-2">
              <h4 className="font-bold text-xs text-slate-700 flex items-center gap-1.5 uppercase tracking-wide">
                <Award size={13} className="text-indigo-600" /> Hitos de Crecimiento Pedagógico
              </h4>

              <div className="flex items-center space-x-2">
                <span className="text-[10px] font-bold text-indigo-750 font-mono bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded">
                  {progressPercent}% Progreso
                </span>
              </div>
            </div>

            {/* Simulated Progress bar */}
            <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden border border-slate-300/40">
              <div 
                className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>

            {/* List of interactive milestones */}
            <div className="space-y-2 max-h-[240px] overflow-y-auto">
              {milestones.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">
                  Sin hitos de progreso registrados. Agregue uno abajo.
                </div>
              ) : (
                milestones.map(mile => (
                  <button
                    key={mile.id}
                    id={`milestone-toggle-${mile.id}`}
                    type="button"
                    onClick={() => onUpdateMilestone(student.id, mile.id, !mile.completed)}
                    className={`w-full text-left p-2.5 rounded-md border transition-all flex items-center justify-between group ${
                      mile.completed 
                        ? 'bg-emerald-50/45 border-emerald-200 text-slate-500' 
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {mile.completed ? (
                        <CheckSquare size={15} className="text-emerald-500 shrink-0" />
                      ) : (
                        <Square size={15} className="text-slate-400 shrink-0 group-hover:text-slate-600" />
                      )}
                      <span className={`text-xs truncate leading-tight ${mile.completed ? 'line-through text-slate-400' : ''}`}>
                        {mile.title}
                      </span>
                    </div>

                    {mile.completed && (
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 rounded-sm font-mono shrink-0">
                        Listo {mile.dateCompleted}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>

            {/* Add Milestone Input */}
            <div className="space-y-1 bg-white p-3 border border-slate-200 rounded-md">
              <label className="text-[10px] text-slate-400 uppercase font-semibold">Agregar nueva meta formativa</label>
              <div className="flex gap-1.5">
                <input 
                  id="nee-milestone-input"
                  type="text" 
                  placeholder="ej. Completar taller adaptado de cálculo de fracciones ordinarias..."
                  value={newMileInput}
                  onChange={(e) => setNewMileInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddMile()}
                  className="w-full text-xs p-1.5 bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-550"
                />
                <button
                  id="nee-milestone-add-btn"
                  onClick={handleAddMile}
                  className="px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-md flex items-center justify-center transition-colors shadow-xs shrink-0"
                >
                  Registrar Hito
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
