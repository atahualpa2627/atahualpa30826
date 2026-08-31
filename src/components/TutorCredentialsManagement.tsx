/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Key, Shield, ShieldCheck, Eye, EyeOff, Save, Trash2, 
  Plus, Search, RefreshCw, CheckCircle, XCircle, Info, Lock,
  Sparkles, Copy, Printer, Wand2, Check
} from 'lucide-react';
import { TeacherCredential } from '../types';
import { generateAutoPasscode, autoAssignAllCredentials } from '../utils/credentials';

interface TutorCredentialsManagementProps {
  credentials: TeacherCredential[];
  onUpdateCredentials: (updatedList: TeacherCredential[]) => void;
  onResetToDefaults: () => void;
  loggedTeacherName: string | null;
}

export default function TutorCredentialsManagement({
  credentials,
  onUpdateCredentials,
  onResetToDefaults,
  loggedTeacherName
}: TutorCredentialsManagementProps) {
  
  const isAuthorized = loggedTeacherName && (
    loggedTeacherName.toLowerCase().includes('andrés carvajal') || 
    loggedTeacherName.toLowerCase().includes('andres carvajal')
  );

  if (!isAuthorized) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 py-12 text-center font-sans max-w-xl mx-auto my-12 animate-fadeIn">
        <div className="mx-auto w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mb-4 border border-rose-100 shadow-xs">
          <Lock size={28} />
        </div>
        <h3 className="text-base font-extrabold text-slate-850 tracking-tight">Acceso Restringido - Base de Claves</h3>
        <p className="text-slate-600 text-xs mt-2 max-w-md mx-auto leading-relaxed">
          Esta sección de la base de datos de claves contiene información institucional altamente confidencial de los docentes. 
          Solamente el Rector y Administrador General, <strong>MSc. Andrés R. Carvajal P.</strong>, tiene la firma autorizada y el derecho de acceso para ver, auditar o modificar estas credenciales.
        </p>
        <div className="mt-8 border-t border-slate-100 pt-4">
          <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">
            EduGestión Pro • Unidad Educativa Fiscal "Atahualpa"
          </div>
        </div>
      </div>
    );
  }

  // Local States
  const [searchTerm, setSearchTerm] = useState('');
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  
  // Form State for new/edited credential
  const [formCourse, setFormCourse] = useState('');
  const [formTutor, setFormTutor] = useState('');
  const [formPasscode, setFormPasscode] = useState('');
  
  // Feedback toast
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  const triggerToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleAutoAssignAll = () => {
    const updated = autoAssignAllCredentials(credentials);
    onUpdateCredentials(updated);
    triggerToast('¡Claves de acceso asignadas automáticamente a todos los docentes tutores!');
  };

  const handleCopyRoster = () => {
    let text = "UNIDAD EDUCATIVA FISCAL ATAHUALPA\nNÓMINA OFICIAL DE CLAVES DE ACCESO DOCENTE 2026\n\n";
    credentials.forEach(c => {
      text += `• CURSO: ${c.courseName}\n  TUTOR: ${c.tutorName}\n  CLAVE: ${c.passcode}\n-----------------------------------\n`;
    });
    navigator.clipboard.writeText(text);
    triggerToast('¡Nómina de claves copiada al portapapeles!');
  };

  const handlePrintRoster = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const rows = credentials.map(c => `
      <tr>
        <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">${c.courseName}</td>
        <td style="padding: 10px; border: 1px solid #ddd;">${c.tutorName}</td>
        <td style="padding: 10px; border: 1px solid #ddd; font-family: monospace; font-weight: bold; color: #1e1b4b;">${c.passcode}</td>
      </tr>
    `).join('');
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Nómina de Claves Docentes - U.E. Atahualpa</title>
          <style>
            body { font-family: system-ui, sans-serif; margin: 30px; color: #333; }
            h1 { font-size: 20px; color: #1e1b4b; margin-bottom: 4px; }
            p { font-size: 12px; color: #666; margin-top: 0; }
            table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 20px; }
            th { background: #f1f5f9; padding: 10px; border: 1px solid #ddd; text-align: left; text-transform: uppercase; font-size: 11px; }
          </style>
        </head>
        <body>
          <h1>UNIDAD EDUCATIVA FISCAL "ATAHUALPA"</h1>
          <p>Nómina Institucional de Claves Asignadas a Docentes Tutores • Fecha: ${new Date().toLocaleDateString()}</p>
          <table>
            <thead>
              <tr>
                <th>Curso / Aula</th>
                <th>Docente Tutor</th>
                <th>Clave de Acceso Asignada</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
            </tbody>
          </table>
          <div style="margin-top: 60px; display: flex; justify-content: space-around; text-align: center; font-size: 12px;">
            <div>
              <div style="border-top: 1px solid #333; width: 200px; margin-bottom: 5px;"></div>
              <strong>MSc. Andrés R. Carvajal P.</strong><br>Rector / Administrador General
            </div>
            <div>
              <div style="border-top: 1px solid #333; width: 200px; margin-bottom: 5px;"></div>
              <strong>Coordinación Académica</strong><br>U.E. Fiscal Atahualpa
            </div>
          </div>
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleGeneratePasscodeForForm = () => {
    if (!formCourse.trim() && !formTutor.trim()) {
      triggerToast('Ingrese primero el curso o nombre del docente para generar su clave.', 'error');
      return;
    }
    const autoPass = generateAutoPasscode(formCourse || 'General', formTutor || 'Docente');
    setFormPasscode(autoPass);
    triggerToast(`Clave autogenerada: ${autoPass}`);
  };

  const togglePasswordVisibility = (course: string) => {
    setVisiblePasswords(prev => ({
      ...prev,
      [course]: !prev[course]
    }));
  };

  // Add or Edit Submission
  const handleSaveCredential = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formCourse.trim() || !formTutor.trim() || !formPasscode.trim()) {
      triggerToast('Complete todos los campos de la credencial.', 'error');
      return;
    }

    const cleanCourse = formCourse.trim();
    const cleanTutor = formTutor.trim();
    const cleanPass = formPasscode.trim();

    let updatedList = [...credentials];

    if (editingIndex !== null) {
      // Edit existing
      updatedList[editingIndex] = {
        courseName: cleanCourse,
        tutorName: cleanTutor,
        passcode: cleanPass,
        updatedAt: new Date().toISOString()
      };
      triggerToast(`Credencial del aula "${cleanCourse}" modificada con éxito.`);
      setEditingIndex(null);
    } else {
      // Check for duplication
      if (credentials.some(c => c.courseName.toLowerCase() === cleanCourse.toLowerCase())) {
        triggerToast(`El curso "${cleanCourse}" ya cuenta con una clave registrada. Puede editarla abajo.`, 'error');
        return;
      }
      
      updatedList.push({
        courseName: cleanCourse,
        tutorName: cleanTutor,
        passcode: cleanPass,
        updatedAt: new Date().toISOString()
      });
      triggerToast(`Nueva credencial para "${cleanCourse}" registrada exitosamente.`);
    }

    onUpdateCredentials(updatedList);
    
    // Reset Form
    setFormCourse('');
    setFormTutor('');
    setFormPasscode('');
  };

  const startEdit = (index: number, cred: TeacherCredential) => {
    setEditingIndex(index);
    setFormCourse(cred.courseName);
    setFormTutor(cred.tutorName);
    setFormPasscode(cred.passcode);
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setFormCourse('');
    setFormTutor('');
    setFormPasscode('');
  };

  const handleDelete = (index: number, courseName: string) => {
    if (confirm(`¿Está seguro de eliminar la clave de acceso para el aula "${courseName}"? El tutor ya no podrá ingresar.`)) {
      const updatedList = credentials.filter((_, i) => i !== index);
      onUpdateCredentials(updatedList);
      triggerToast(`Clave de acceso de "${courseName}" eliminada.`);
    }
  };

  const filteredCredentials = credentials.filter(c => 
    c.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.tutorName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden text-left font-sans" id="credentials-database-management">
      
      {/* Toast Feedback */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-lg border text-xs font-bold flex items-center gap-2 animate-bounce ${
          toast.type === 'success' ? 'bg-emerald-50 border-emerald-250 text-emerald-800' : 'bg-rose-50 border-rose-250 text-rose-800'
        }`}>
          {toast.type === 'success' ? <CheckCircle size={16} className="text-emerald-600" /> : <XCircle size={16} className="text-rose-600" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Header Panel */}
      <div className="p-5 bg-slate-900 text-white border-b border-slate-850">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-amber-500 text-slate-950 font-black text-[9.5px] uppercase px-2 py-0.5 rounded shadow-xs flex items-center gap-1">
                <Shield size={11} /> Auditoría General de Seguridad
              </span>
              <span className="text-slate-400 font-mono text-[10px]">Acceso Reservado: Andrés Carvajal</span>
            </div>
            <h2 className="text-lg font-extrabold tracking-tight flex items-center gap-1.5">
              Base de Datos de Claves de Acceso Docente
            </h2>
            <p className="text-xs text-slate-300">
              Gestione, registre, audite y asigne las claves institucionales que habilitan a los tutores a ingresar al portal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleAutoAssignAll}
              className="p-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/30 text-white font-extrabold text-[11px] rounded-lg transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              title="Asigna automáticamente claves institucionales personalizadas y únicas a cada uno de los docentes tutores"
            >
              <Sparkles size={13} className="text-amber-300 animate-pulse" />
              <span>⚡ Asignar Claves Automáticas</span>
            </button>

            <button
              onClick={handleCopyRoster}
              className="p-1.5 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              title="Copiar nómina completa de claves al portapapeles"
            >
              <Copy size={12} />
              <span>Copiar Nómina</span>
            </button>

            <button
              onClick={handlePrintRoster}
              className="p-1.5 px-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
              title="Imprimir hoja oficial de claves para docentes"
            >
              <Printer size={12} />
              <span>Imprimir Ficha</span>
            </button>

            <button
              onClick={() => {
                if (confirm('¿Restablecer todas las claves de acceso a los valores por defecto del sistema?')) {
                  onResetToDefaults();
                  triggerToast('Base de datos de claves restaurada a los valores de fábrica.');
                }
              }}
              className="p-1.5 px-2.5 bg-white/10 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white font-bold text-[11px] rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw size={12} />
              <span>Restablecer</span>
            </button>
          </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: ADD / EDIT CREDENTIAL FORM (4 Columns) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
            <h3 className="font-bold text-xs text-slate-800 flex items-center gap-1.5 mb-1">
              <Key size={14} className="text-indigo-600" /> 
              {editingIndex !== null ? 'Modificar Clave Registrada' : 'Registrar Nueva Clave de Curso'}
            </h3>
            <p className="text-[10.5px] text-slate-500 leading-normal">
              Al registrar o actualizar una clave, asigne un curso existente (o nuevo) junto con su respectivo docente tutor y su contraseña de ingreso.
            </p>
          </div>

          <form onSubmit={handleSaveCredential} className="space-y-3">
            
            <div className="space-y-1">
              <label className="block text-[10.5px] font-bold text-slate-600">Curso / Aula del Tutor *</label>
              <input 
                type="text"
                required
                placeholder="Ej. 10mo Año de Básica - Paralelo A"
                value={formCourse}
                onChange={e => setFormCourse(e.target.value)}
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none font-medium text-slate-850"
              />
              <span className="text-[9.5px] text-slate-400 block pl-1">Debe coincidir con la nomenclatura del curso en el sistema.</span>
            </div>

            <div className="space-y-1">
              <label className="block text-[10.5px] font-bold text-slate-600">Docente Responsable (Tutor) *</label>
              <input 
                type="text"
                required
                placeholder="Ej. MSc. Andrés Carvajal"
                value={formTutor}
                onChange={e => setFormTutor(e.target.value)}
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none font-medium text-slate-850"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="block text-[10.5px] font-bold text-slate-600">Clave de Acceso Asignada *</label>
                <button
                  type="button"
                  onClick={handleGeneratePasscodeForForm}
                  className="text-[10px] font-extrabold text-indigo-700 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded border border-indigo-200 transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Wand2 size={11} />
                  <span>Auto-generar clave</span>
                </button>
              </div>
              <input 
                type="text"
                required
                placeholder="Ej. ATAHUALPA o clave autogenerada"
                value={formPasscode}
                onChange={e => setFormPasscode(e.target.value)}
                className="w-full p-2.5 text-xs bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none font-mono font-bold text-slate-850"
              />
              <span className="text-[9.5px] text-slate-400 block pl-1">El docente usará esta contraseña exacta para iniciar su sesión de curso.</span>
            </div>

            {/* Buttons */}
            <div className="pt-2 flex items-center justify-end gap-2.5">
              {editingIndex !== null && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="p-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs rounded-xl transition-all cursor-pointer"
                >
                  Cancelar
                </button>
              )}
              <button
                type="submit"
                className="p-2 px-5 bg-indigo-900 hover:bg-indigo-850 text-white font-bold text-xs rounded-xl transition-all shadow flex items-center gap-1.5 cursor-pointer"
              >
                <Save size={13} />
                <span>{editingIndex !== null ? 'Actualizar Credencial' : 'Registrar Credencial'}</span>
              </button>
            </div>

          </form>

          {/* Secure DB Alert Banner */}
          <div className="p-3.5 bg-amber-50/50 border border-amber-200 rounded-xl text-amber-900 text-[11px] leading-relaxed flex gap-2">
            <Lock size={15} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong>Seguridad Institucional Garantizada:</strong> Esta interfaz visualiza la base de datos de claves encriptadas localmente. Solamente visible para el usuario administrador verificado <strong>MSc. Andrés R. Carvajal P.</strong>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: CREDENTIALS AUDIT TABLE (7 Columns) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Search bar */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={15} />
              <input
                type="text"
                placeholder="Buscar por curso o docente tutor..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full p-2 pl-9 text-xs bg-slate-50 border border-slate-250 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap bg-slate-100 p-1.5 px-2.5 rounded-lg border border-slate-150">
              Total: {filteredCredentials.length}
            </span>
          </div>

          {/* Table Container */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase">
                  <th className="p-3 pl-4">Curso / Aula</th>
                  <th className="p-3">Docente Tutor</th>
                  <th className="p-3">Clave de Acceso</th>
                  <th className="p-3 text-center w-[100px]">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150">
                {filteredCredentials.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-400 italic">
                      No se encontraron registros de claves coincidentes.
                    </td>
                  </tr>
                ) : (
                  filteredCredentials.map((cred, idx) => {
                    const isVisible = visiblePasswords[cred.courseName];
                    const globalIndex = credentials.findIndex(c => c.courseName === cred.courseName);
                    
                    return (
                      <tr key={cred.courseName} className="hover:bg-slate-50/50">
                        <td className="p-3 pl-4">
                          <span className="font-extrabold text-slate-800 block">{cred.courseName}</span>
                          <span className="text-[9px] text-slate-400 font-mono mt-0.5 block">Modificado: {new Date(cred.updatedAt).toLocaleDateString()}</span>
                        </td>
                        <td className="p-3 font-medium text-slate-700">
                          {cred.tutorName}
                        </td>
                        <td className="p-3 font-mono">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-800 bg-slate-100 p-1 px-2 rounded text-[11px] border border-slate-150">
                              {isVisible ? cred.passcode : '••••••••'}
                            </span>
                            <button
                              type="button"
                              onClick={() => togglePasswordVisibility(cred.courseName)}
                              className="p-1 hover:bg-slate-150 rounded text-slate-500 hover:text-slate-800 transition-colors"
                              title={isVisible ? 'Ocultar Clave' : 'Visualizar Clave'}
                            >
                              {isVisible ? <EyeOff size={12} /> : <Eye size={12} />}
                            </button>
                          </div>
                        </td>
                        <td className="p-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => startEdit(globalIndex, cred)}
                              className="p-1 hover:bg-amber-50 text-amber-700 border border-transparent hover:border-amber-250 rounded transition-all cursor-pointer"
                              title="Modificar Credenciales"
                            >
                              <Key size={13} />
                            </button>
                            
                            {/* Prohibit deleting Andres' own course credentials for security */}
                            {cred.courseName.includes('10mo') ? (
                              <span className="p-1 text-slate-300 cursor-not-allowed" title="Clave maestra protegida">
                                <Trash2 size={13} />
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleDelete(globalIndex, cred.courseName)}
                                className="p-1 hover:bg-rose-50 text-rose-600 border border-transparent hover:border-rose-250 rounded transition-all cursor-pointer"
                                title="Eliminar Clave"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </div>

      </div>

    </div>
  );
}
