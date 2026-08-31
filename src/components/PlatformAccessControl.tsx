/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calendar, Clock, Lock, Unlock, ShieldCheck, AlertTriangle, 
  CheckCircle2, Settings, Key, Info, X, Save,
  Power, Landmark
} from 'lucide-react';
import { PlatformAccessConfig } from '../types';
import { getPlatformAccessStatus } from '../data';

interface PlatformAccessControlProps {
  config: PlatformAccessConfig;
  onUpdateConfig: (newConfig: PlatformAccessConfig) => void;
  isCreator: boolean;
  loggedTeacherName: string | null;
  onCreatorLogin: (course: string, teacherName: string) => void;
}

export function PlatformAccessBanner({
  config,
  onUpdateConfig,
  isCreator,
  loggedTeacherName,
  onCreatorLogin
}: PlatformAccessControlProps) {
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [showUnlockCreatorModal, setShowUnlockCreatorModal] = useState(false);
  const [masterPasswordInput, setMasterPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const statusInfo = getPlatformAccessStatus(config, isCreator);
  const isAccessible = statusInfo.isAccessible;

  const handleUnlockCreatorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (masterPasswordInput.trim() === 'Andy220667#12') {
      onCreatorLogin('10mo Año de Básica - Paralelo A', 'MSc. Andrés R. Carvajal P.');
      setShowUnlockCreatorModal(false);
      setMasterPasswordInput('');
      setPasswordError('');
      setShowConfigModal(true);
    } else {
      setPasswordError('Clave de seguridad del Creador incorrecta. Verifique la credencial máster.');
    }
  };

  const handleOpenConfig = () => {
    if (isCreator) {
      setShowConfigModal(true);
    } else {
      setMasterPasswordInput('');
      setPasswordError('');
      setShowUnlockCreatorModal(true);
    }
  };

  return (
    <div className="w-full space-y-3" id="platform-access-notice-block">
      {/* Main Official Announcement Card */}
      <div className={`rounded-2xl border transition-all shadow-md overflow-hidden ${
        isAccessible 
          ? 'bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-indigo-500/30' 
          : 'bg-gradient-to-r from-rose-950 via-slate-900 to-rose-950 text-white border-rose-500/40 shadow-rose-950/30'
      }`}>
        {/* Top Status Header Ribbon */}
        <div className={`px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs border-b ${
          isAccessible 
            ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300' 
            : 'bg-rose-950/80 border-rose-500/40 text-rose-200'
        }`}>
          <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[11px]">
            {isAccessible ? (
              <>
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <Unlock size={14} className="text-emerald-400 shrink-0" />
                <span>🟢 {statusInfo.statusLabel}</span>
              </>
            ) : (
              <>
                <span className="flex h-2.5 w-2.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
                </span>
                <Lock size={14} className="text-rose-400 shrink-0" />
                <span>🔴 {statusInfo.statusLabel}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-300 bg-white/10 px-2 py-0.5 rounded-full font-mono">
              Disposición: Administrador
            </span>
            <button
              id="btn-config-access-creator"
              onClick={handleOpenConfig}
              className="p-1 px-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
              title="Configurar fechas de apertura y cierre (Exclusivo Creador)"
            >
              <Settings size={12} />
              <span>{isCreator ? 'Gestionar Apertura' : 'Configurar Fechas (Creador)'}</span>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
            {/* Title & Official Notice */}
            <div className="space-y-2 flex-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-[10.5px] font-extrabold uppercase tracking-wide">
                <Landmark size={12} />
                <span>Aviso Oficial Previo al Ingreso</span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white tracking-tight leading-snug">
                {config.announcementTitle || 'COMUNICADO INSTITUCIONAL DE APERTURA Y CIERRE'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans font-medium">
                {isAccessible ? (config.announcementBody || 'Estimada Comunidad Educativa: El acceso para el registro y edición de calificaciones se encuentra regulado bajo el cronograma oficial.') : (config.closedReason || 'La plataforma se encuentra temporalmente CERRADA para el ingreso general. El acceso estará habilitado exclusivamente dentro de las fechas programadas o cuando el Administrador otorgue la debida apertura oficial')}
              </p>
            </div>

            {/* Official Date Windows Badge */}
            <div className="shrink-0 bg-white/5 backdrop-blur-xs border border-white/15 rounded-xl p-3.5 sm:p-4 space-y-3 min-w-[280px]">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 border-b border-white/10 pb-1.5">
                <Calendar size={13} className="text-amber-400" />
                <span>Cronograma Fijado por el Administrador</span>
              </div>

              {/* Start Date */}
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 bg-emerald-500/20 text-emerald-300 rounded-lg shrink-0 mt-0.5">
                  <Clock size={14} />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Fecha y Hora de Apertura:</span>
                  <span className="text-xs font-mono font-black text-emerald-300">
                    {statusInfo.startDateFormatted}
                  </span>
                </div>
              </div>

              {/* End Date */}
              <div className="flex items-start gap-2.5">
                <div className="p-1.5 bg-rose-500/20 text-rose-300 rounded-lg shrink-0 mt-0.5">
                  <Lock size={14} />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Fecha y Hora de Cierre:</span>
                  <span className="text-xs font-mono font-black text-rose-300">
                    {statusInfo.endDateFormatted}
                  </span>
                </div>
              </div>

              {/* Mode indicator */}
              <div className="pt-1 text-[10px] text-slate-300 flex items-center justify-between border-t border-white/10">
                <span className="text-slate-400">Modalidad de Apertura:</span>
                <span className="font-bold text-amber-300">
                  {config.mode === 'scheduled' ? 'Por Rango de Fechas' : 'Apertura Manual Directa'}
                </span>
              </div>
            </div>
          </div>

          {/* Access Warning when Closed */}
          {!isAccessible && (
            <div className="p-3.5 bg-rose-950/80 border border-rose-500/50 rounded-xl flex items-start gap-3 text-rose-100 text-xs">
              <AlertTriangle size={18} className="text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <strong className="font-extrabold text-rose-200 block text-xs uppercase tracking-wide">
                  ⚠️ ACCESO GENERAL BLOQUEADO TEMPORALMENTE
                </strong>
                <p className="text-[11.5px] leading-relaxed text-rose-200">
                  Por disposición institucional, el ingreso a la plataforma, calificaciones y módulos está deshabilitado en esta fecha. <strong>Únicamente se permitirá el ingreso cuando el Administrador permita la apertura</strong> o cuando se alcance la fecha oficial configurada.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Creator Unlock Modal */}
      {showUnlockCreatorModal && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white text-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-50 text-indigo-700 rounded-xl">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">Acceso Exclusivo de Creador</h3>
                  <p className="text-[10.5px] text-slate-500 font-semibold">MSc. Andrés R. Carvajal P.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowUnlockCreatorModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Para aperturar la plataforma, modificar las fechas de apertura/cierre o gestionar comunicados oficiales, ingrese la clave de seguridad del Creador:
            </p>

            <form onSubmit={handleUnlockCreatorSubmit} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Clave de Seguridad Máster:</label>
                <div className="relative">
                  <input
                    type="password"
                    value={masterPasswordInput}
                    onChange={(e) => {
                      setMasterPasswordInput(e.target.value);
                      setPasswordError('');
                    }}
                    placeholder="Digite clave de Creador..."
                    className="w-full p-2.5 pl-9 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                    autoFocus
                  />
                  <Key size={15} className="absolute left-3 top-3 text-slate-400" />
                </div>
                {passwordError && (
                  <p className="text-[11px] text-rose-600 font-medium mt-1 flex items-center gap-1">
                    <AlertTriangle size={12} /> {passwordError}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUnlockCreatorModal(false)}
                  className="p-2 px-3 text-xs text-slate-600 hover:bg-slate-100 rounded-xl font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="p-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-md cursor-pointer"
                >
                  <Unlock size={14} />
                  <span>Verificar y Configurar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Creator Platform Access Configuration Modal */}
      {showConfigModal && (
        <CreatorAccessSettingsModal
          config={config}
          onUpdateConfig={(newConf) => {
            onUpdateConfig(newConf);
            setShowConfigModal(false);
          }}
          onClose={() => setShowConfigModal(false)}
        />
      )}
    </div>
  );
}

interface CreatorAccessSettingsModalProps {
  config: PlatformAccessConfig;
  onUpdateConfig: (newConfig: PlatformAccessConfig) => void;
  onClose: () => void;
}

export function CreatorAccessSettingsModal({
  config,
  onUpdateConfig,
  onClose
}: CreatorAccessSettingsModalProps) {
  const [isOpen, setIsOpen] = useState(config.isOpen);
  const [mode, setMode] = useState<'scheduled' | 'manual'>(config.mode);
  const [startDate, setStartDate] = useState(config.startDate || '2026-08-01T07:00');
  const [endDate, setEndDate] = useState(config.endDate || '2026-11-30T23:59');
  const [announcementTitle, setAnnouncementTitle] = useState(config.announcementTitle || '');
  const [announcementBody, setAnnouncementBody] = useState(config.announcementBody || '');
  const [closedReason, setClosedReason] = useState(config.closedReason || '');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: PlatformAccessConfig = {
      ...config,
      isOpen,
      mode,
      startDate,
      endDate,
      announcementTitle: announcementTitle.trim() || 'AVISO OFICIAL DE APERTURA Y CIERRE',
      announcementBody: announcementBody.trim(),
      closedReason: closedReason.trim(),
      lastUpdated: new Date().toISOString()
    };

    onUpdateConfig(updated);
    setSaveSuccess(true);
    setTimeout(() => {
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn overflow-y-auto">
      <div className="bg-white text-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-5 my-8">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
              <Settings size={22} />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Panel de Control de Apertura y Cierre
              </h3>
              <p className="text-xs text-indigo-700 font-bold">
                Configuración Exclusiva del Creador: {config.creatorName}
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {saveSuccess && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 font-bold animate-bounce">
            <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
            <span>¡Configuración de apertura y fechas guardada exitosamente!</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4 text-xs">
          
          {/* Main Direct Open/Close Switch */}
          <div className="p-4 bg-slate-50 border border-slate-250 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-extrabold text-sm text-slate-900 block">
                  Estado General de la Plataforma
                </span>
                <span className="text-[11px] text-slate-500">
                  Habilita o suspende el acceso general a todos los usuarios del sistema.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className={`p-2 px-4 rounded-xl font-extrabold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-xs ${
                  isOpen 
                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                    : 'bg-rose-600 hover:bg-rose-700 text-white'
                }`}
              >
                <Power size={15} />
                <span>{isOpen ? '🟢 APERTURADA' : '🔴 CERRADA'}</span>
              </button>
            </div>
          </div>

          {/* Mode Selection: Scheduled or Manual */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700 text-[11px]">Modalidad de Control de Acceso:</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setMode('scheduled')}
                className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  mode === 'scheduled'
                    ? 'bg-indigo-50/80 border-indigo-400 text-indigo-950 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Calendar size={16} className={mode === 'scheduled' ? 'text-indigo-600 shrink-0 mt-0.5' : 'text-slate-400 shrink-0 mt-0.5'} />
                <div>
                  <span className="block text-xs font-bold">Por Rango de Fechas Oficiales</span>
                  <span className="text-[10px] text-slate-500 font-normal">
                    La plataforma abre automáticamente en la fecha inicial y cierra en la fecha final.
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode('manual')}
                className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                  mode === 'manual'
                    ? 'bg-indigo-50/80 border-indigo-400 text-indigo-950 font-bold'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Power size={16} className={mode === 'manual' ? 'text-indigo-600 shrink-0 mt-0.5' : 'text-slate-400 shrink-0 mt-0.5'} />
                <div>
                  <span className="block text-xs font-bold">Apertura Manual Directa</span>
                  <span className="text-[10px] text-slate-500 font-normal">
                    El Creador otorga o retira el acceso directamente con el botón de encendido.
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Dates Configuration (Start Date & End Date) */}
          <div className="p-3.5 bg-indigo-50/50 border border-indigo-150 rounded-xl space-y-3">
            <div className="text-[11px] font-extrabold text-indigo-900 flex items-center gap-1.5">
              <Clock size={14} className="text-indigo-600" />
              <span>Fechas Oficiales de Apertura y Cierre</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10.5px] font-bold text-slate-700 block mb-1">
                  📅 Fecha y Hora de Apertura (Inicio):
                </label>
                <input
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full p-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  required
                />
              </div>

              <div>
                <label className="text-[10.5px] font-bold text-slate-700 block mb-1">
                  🔒 Fecha y Hora de Cierre (Límite):
                </label>
                <input
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full p-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  required
                />
              </div>
            </div>
          </div>

          {/* Announcement Customization */}
          <div className="space-y-3">
            <div>
              <label className="text-[10.5px] font-bold text-slate-700 block mb-1">
                Título del Comunicado Oficial del Creador:
              </label>
              <input
                type="text"
                value={announcementTitle}
                onChange={(e) => setAnnouncementTitle(e.target.value)}
                placeholder="Ej. AVISO OFICIAL: CRONOGRAMA DE APERTURA Y CIERRE DE LA PLATAFORMA"
                className="w-full p-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-800"
              />
            </div>

            <div>
              <label className="text-[10.5px] font-bold text-slate-700 block mb-1">
                Mensaje Oficial de Apertura (Visible para toda la comunidad):
              </label>
              <textarea
                value={announcementBody}
                onChange={(e) => setAnnouncementBody(e.target.value)}
                rows={2}
                placeholder="Mensaje sobre el periodo de asentamiento de notas, matrículas..."
                className="w-full p-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-[10.5px] font-bold text-slate-700 block mb-1">
                Mensaje Explicativo cuando la Plataforma esté CERRADA:
              </label>
              <textarea
                value={closedReason}
                onChange={(e) => setClosedReason(e.target.value)}
                rows={2}
                placeholder="Motivo o instrucción cuando el sistema no permite el ingreso..."
                className="w-full p-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-rose-900"
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-between border-t border-slate-100 pt-3.5">
            <span className="text-[10px] text-slate-400">
              Implementación de la Plataforma y Administrador: <strong className="text-indigo-900">{config.creatorName || 'MSc. Andrés R. Carvajal P.'}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="p-2 px-3 text-xs text-slate-600 hover:bg-slate-100 rounded-xl font-bold cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="submit"
                className="p-2 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Save size={14} />
                <span>Guardar Disposición del Creador</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

interface AccessBlockedNoticeModalProps {
  config: PlatformAccessConfig;
  onClose: () => void;
  onCreatorLoginSuccess: (course: string, name: string) => void;
  onOpenSettings: () => void;
}

export function AccessBlockedNoticeModal({
  config,
  onClose,
  onCreatorLoginSuccess,
  onOpenSettings
}: AccessBlockedNoticeModalProps) {
  const [masterPassword, setMasterPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const statusInfo = getPlatformAccessStatus(config, false);

  const handleMasterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (masterPassword.trim() === 'Andy220667#12') {
      onCreatorLoginSuccess('10mo Año de Básica - Paralelo A', 'MSc. Andrés R. Carvajal P.');
      onClose();
    } else {
      setErrorMsg('Clave máster de Creador incorrecta.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white text-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-rose-200 space-y-4">
        
        {/* Header Ribbon */}
        <div className="flex items-center justify-between border-b border-rose-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-rose-100 text-rose-700 rounded-xl">
              <Lock size={22} />
            </div>
            <div>
              <h3 className="font-black text-base text-rose-900 leading-tight">
                Ingreso No Permitido
              </h3>
              <p className="text-[11px] text-rose-600 font-bold">
                Plataforma Cerrada según Cronograma Oficial
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Notice description */}
        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-2 text-xs text-rose-900">
          <div className="font-black uppercase tracking-wide flex items-center gap-1.5 text-rose-800">
            <AlertTriangle size={15} />
            <span>Disposición Oficial del Creador</span>
          </div>
          <p className="leading-relaxed font-medium">
            {statusInfo.reason}
          </p>
        </div>

        {/* Schedule dates info */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 text-xs">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block border-b border-slate-200 pb-1">
            Cronograma Establecido:
          </span>
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-medium">Fecha de Apertura:</span>
            <span className="font-mono font-bold text-emerald-700">{statusInfo.startDateFormatted}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-600 font-medium">Fecha de Cierre:</span>
            <span className="font-mono font-bold text-rose-700">{statusInfo.endDateFormatted}</span>
          </div>
        </div>

        {/* Creator authorization form */}
        <div className="border-t border-slate-100 pt-3 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
              <Key size={13} className="text-amber-500" />
              <span>¿Es usted el Creador (MSc. Andrés R. Carvajal P.)?</span>
            </span>
          </div>

          <form onSubmit={handleMasterSubmit} className="space-y-2">
            <div className="flex gap-2">
              <input
                type="password"
                value={masterPassword}
                onChange={(e) => {
                  setMasterPassword(e.target.value);
                  setErrorMsg('');
                }}
                placeholder="Ingrese clave máster de Creador..."
                className="flex-1 p-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
              />
              <button
                type="submit"
                className="p-2 px-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-xs cursor-pointer"
              >
                <Unlock size={13} />
                <span>Acceder</span>
              </button>
            </div>
            {errorMsg && (
              <p className="text-[10.5px] text-rose-600 font-bold">{errorMsg}</p>
            )}
          </form>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 pt-3">
          <span className="text-[10px] text-slate-400">
            Unidad Educativa "Atahualpa"
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-2 px-4 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl cursor-pointer"
          >
            Entendido
          </button>
        </div>

      </div>
    </div>
  );
}

