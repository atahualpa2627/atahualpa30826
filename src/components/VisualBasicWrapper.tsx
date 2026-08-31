/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Play, Square, Pause, Save, FileCode, Sliders, Palette, MousePointer, 
  Settings, Check, X, HelpCircle, Monitor, ChevronRight, Folder, FolderOpen,
  Info, Maximize2, Minimize2, Eye, EyeOff, LayoutDashboard, Database
} from 'lucide-react';

interface VisualBasicWrapperProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tabId: any) => void;
  offlineMode: boolean;
  onToggleOffline: () => void;
  onResetAllData?: () => void;
}

export default function VisualBasicWrapper({
  children,
  activeTab,
  onTabChange,
  offlineMode,
  onToggleOffline,
  onResetAllData
}: VisualBasicWrapperProps) {
  // Simulator states
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [formCaption, setFormCaption] = useState<string>('Portal de Gestión Escolar (Form1)');
  const [formColor, setFormColor] = useState<string>('#f1f5f9'); // Modern light bg inside form, or classic grey
  const [desktopColor, setDesktopColor] = useState<string>('#008080'); // Classic Windows 95 Teal
  const [selectedProperty, setSelectedProperty] = useState<string>('Caption');
  const [propertyValue, setPropertyValue] = useState<string>('Portal de Gestión Escolar (Form1)');
  const [activeWindow, setActiveWindow] = useState<'form' | 'code' | 'properties'>('form');
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    'Visual Basic 6.0 Runtime inicializado.',
    'Cargando Form1.frm...',
    'Inicializando enlace con Base de Datos de Cursos...',
    'RepresentanteSim_v26.dll cargado en dirección 0x77F01000',
    'Aplicación iniciada con éxito en modo DEBUG.'
  ]);
  const [showPropertyEditor, setShowPropertyEditor] = useState<boolean>(true);
  const [showToolbox, setShowToolbox] = useState<boolean>(true);
  const [showProjectExplorer, setShowProjectExplorer] = useState<boolean>(true);
  
  // Custom dialogs
  const [showAbout, setShowAbout] = useState<boolean>(false);
  const [showCompileDialog, setShowCompileDialog] = useState<boolean>(false);
  const [compileProgress, setCompileProgress] = useState<number>(0);
  const [isCompiling, setIsCompiling] = useState<boolean>(false);

  // Sync textbox input with property editor
  useEffect(() => {
    if (selectedProperty === 'Caption') {
      setPropertyValue(formCaption);
    } else if (selectedProperty === 'BackColor') {
      setPropertyValue(formColor);
    } else if (selectedProperty === 'DesktopColor') {
      setPropertyValue(desktopColor);
    }
  }, [selectedProperty, formCaption, formColor, desktopColor]);

  const handlePropertyChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProperty === 'Caption') {
      setFormCaption(propertyValue);
      logConsole(`Form1.Caption cambiado a "${propertyValue}"`);
    } else if (selectedProperty === 'BackColor') {
      setFormColor(propertyValue);
      logConsole(`Form1.BackColor cambiado a "${propertyValue}"`);
    } else if (selectedProperty === 'DesktopColor') {
      setDesktopColor(propertyValue);
      logConsole(`Desktop.BackColor cambiado a "${propertyValue}"`);
    }
  };

  const logConsole = (text: string) => {
    const time = new Date().toLocaleTimeString();
    setConsoleLogs(prev => [`[${time}] ${text}`, ...prev.slice(0, 15)]);
  };

  const handleStartCodeCompile = () => {
    setIsCompiling(true);
    setCompileProgress(0);
    logConsole('Iniciando proceso de compilación nativa a EXE de 32 bits...');
    
    const interval = setInterval(() => {
      setCompileProgress(p => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsCompiling(false);
            setShowCompileDialog(false);
            logConsole('Compilación terminada con éxito. Archivo generado: "EDU_GESTOR_PRO_WIN32.EXE" (1.42 MB)');
            alert('¡Compilación Completa!\n\nSe ha generado el ejecutable de Win32 compilado en C++ nativo empaquetado.\nArchivo: C:\\Model\\Proyectos\\EDU_GESTOR_PRO_WIN32.EXE');
          }, 600);
          return 100;
        }
        const next = p + 15 + Math.floor(Math.random() * 15);
        const steps = ['Analizando formularios...', 'Compilando código P-Code...', 'Generando tabla de símbolos...', 'Escribiendo cabecera PE 32 bits...'];
        const stepIdx = Math.min(Math.floor(next / 25), steps.length - 1);
        logConsole(`[Compilando] ${steps[stepIdx]} (${Math.min(next, 100)}%)`);
        return Math.min(next, 100);
      });
    }, 250);
  };

  return (
    <div className="w-full min-h-screen text-slate-900 flex flex-col font-mono text-xs select-none" style={{ backgroundColor: desktopColor }}>
      
      {/* Visual Basic 6.0 Main Layout Title Bar */}
      <div className="bg-[#000080] text-white p-1 px-2.5 flex items-center justify-between border-b border-[#c0c0c0] font-bold select-none leading-none shadow-xs">
        <div className="flex items-center gap-1.5 font-bold">
          <Monitor size={14} className="text-[#c0c0c0] shrink-0" />
          <span className="text-[11px] uppercase tracking-wide">Proyecto1 - Microsoft Visual Basic [ejecución]</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-4 h-4 bg-[#c0c0c0] hover:bg-[#d0d0d0] text-black text-center text-[10px] font-bold leading-3 flex items-center justify-center cursor-pointer border border-t-white border-l-white border-b-black border-r-black active:border-[#c0c0c0]">_</div>
          <div className="w-4 h-4 bg-[#c0c0c0] hover:bg-[#d0d0d0] text-black text-center text-[10px] font-bold leading-3 flex items-center justify-center cursor-pointer border border-t-white border-l-white border-b-black border-r-black active:border-[#c0c0c0]">&#9633;</div>
          <div className="w-4 h-4 bg-[#e60000] hover:bg-red-650 text-white text-center text-[10px] font-bold leading-3 flex items-center justify-center cursor-pointer border border-t-white border-l-white border-b-black border-r-black active:border-[#e60000]">X</div>
        </div>
      </div>

      {/* VB6 Classic File / Edit / Run Menu Bar */}
      <div className="bg-[#c0c0c0] text-black border-b border-[#808080] p-1 flex flex-wrap items-center gap-4 px-4 font-bold select-none border-t border-t-white">
        <div className="flex items-center gap-3">
          <div className="hover:bg-[#000080] hover:text-white px-2 py-0.5 rounded cursor-pointer relative group">
            Archivo
            <div className="hidden group-hover:block absolute left-0 top-full bg-[#c0c0c0] text-black border border-[#808080] shadow-md z-50 py-1 min-w-[170px] text-xs font-semibold">
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white flex items-center gap-2" onClick={() => alert('Nuevo Proyecto inicializado.')}>
                <FileCode size={12} /> Nuevo Proyecto
              </div>
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white flex items-center gap-2" onClick={() => alert('Abrir proyecto .VBP existente.')}>
                <FolderOpen size={12} /> Abrir Proyecto...
              </div>
              <hr className="border-[#808080] my-1" />
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white flex items-center gap-2" onClick={() => setShowCompileDialog(true)}>
                <Sliders size={12} className="text-indigo-700" /> Generar EXE...
              </div>
              <hr className="border-[#808080] my-1" />
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white" onClick={() => window.location.reload()}>Reestatizar Form</div>
            </div>
          </div>
          <div className="hover:bg-[#000080] hover:text-white px-2 py-0.5 rounded cursor-pointer relative group">
            Edición
            <div className="hidden group-hover:block absolute left-0 top-full bg-[#c0c0c0] text-black border border-[#808080] shadow-md z-50 py-1 min-w-[150px] text-xs font-semibold">
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white" onClick={() => logConsole('Deshacer acción ejecutada')}>Deshacer</div>
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white" onClick={() => logConsole('Copiar elemento')}>Copiar (Ctrl+C)</div>
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white" onClick={() => logConsole('Pegar elemento')}>Pegar (Ctrl+V)</div>
            </div>
          </div>
          <div className="hover:bg-[#000080] hover:text-white px-2 py-0.5 rounded cursor-pointer relative group">
            Ver
            <div className="hidden group-hover:block absolute left-0 top-full bg-[#c0c0c0] text-black border border-[#808080] shadow-md z-50 py-1 min-w-[180px] text-xs font-semibold">
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white flex items-center justify-between" onClick={() => setShowToolbox(!showToolbox)}>
                <span>Caja de Componentes</span>
                <span>{showToolbox ? '✓' : ''}</span>
              </div>
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white flex items-center justify-between" onClick={() => setShowProjectExplorer(!showProjectExplorer)}>
                <span>Explorador Proyecto</span>
                <span>{showProjectExplorer ? '✓' : ''}</span>
              </div>
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white flex items-center justify-between" onClick={() => setShowPropertyEditor(!showPropertyEditor)}>
                <span>Ventana Propiedades</span>
                <span>{showPropertyEditor ? '✓' : ''}</span>
              </div>
            </div>
          </div>
          <div className="hover:bg-[#000080] hover:text-white px-2 py-0.5 rounded cursor-pointer relative group">
            Ejecutar
            <div className="hidden group-hover:block absolute left-0 top-full bg-[#c0c0c0] text-black border border-[#808080] shadow-md z-50 py-1 min-w-[150px] text-xs font-semibold">
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white flex items-center gap-1.5" onClick={() => { setIsRunning(true); logConsole('Instancia continuada.'); }}>
                <Play size={11} className="text-emerald-700" /> Iniciar (F5)
              </div>
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white flex items-center gap-1.5" onClick={() => { setIsRunning(false); logConsole('Instancia pausada.'); }}>
                <Pause size={11} className="text-amber-700" /> Interrumpir
              </div>
              <div className="p-1.5 px-3 hover:bg-[#000080] hover:text-white flex items-center gap-1.5" onClick={() => { setIsRunning(false); logConsole('Terminar ejecución del programa.'); }}>
                <Square size={11} className="text-rose-700" /> Terminar
              </div>
            </div>
          </div>
          <div className="hover:bg-[#000080] hover:text-white px-2 py-0.5 rounded cursor-pointer" onClick={() => setShowAbout(true)}>
            Ayuda (Acerca de)
          </div>
        </div>

        {/* Separator */}
        <div className="h-4 w-[1px] bg-[#808080]" />

        {/* Toolbar shortcuts buttons styled oldschool 3D */}
        <div className="flex items-center gap-1">
          <button 
            onClick={() => { setIsRunning(true); logConsole('Ejecución Form1 reiniciada de forma nativa por el compilador.'); }}
            className={`p-1 bg-[#c0c0c0] hover:bg-[#d0d0d0] border border-t-white border-l-white border-b-[#808080] border-r-[#808080] rounded flex items-center justify-center cursor-pointer ${isRunning ? 'bg-[#acacac]' : ''}`}
            title="Iniciar (F5)"
          >
            <Play size={11} className="text-emerald-700 fill-emerald-700" />
          </button>
          <button 
            onClick={() => { setIsRunning(false); logConsole('Módulo en estado: PAUSA.'); }}
            className="p-1 bg-[#c0c0c0] border border-t-white border-l-white border-b-[#808080] border-r-[#808080] rounded flex items-center justify-center cursor-pointer"
            title="Interrumpir"
          >
            <Pause size={11} className="text-amber-700 fill-amber-700" />
          </button>
          <button 
            onClick={() => { setIsRunning(false); logConsole('Formulado descargado de memoria (Módulo Cerrado).'); }}
            className="p-1 bg-[#c0c0c0] border border-t-white border-l-white border-b-[#808080] border-r-[#808080] rounded flex items-center justify-center cursor-pointer"
            title="Terminar"
          >
            <Square size={11} className="text-rose-700 fill-rose-700" />
          </button>
          
          <div className="h-4 w-[1px] bg-[#808080] mx-1" />

          <button 
            onClick={() => setShowCompileDialog(true)}
            className="p-1 bg-[#c0c0c0] border border-t-white border-l-white border-b-[#808080] border-r-[#808080] rounded text-[10px] font-bold text-indigo-900 cursor-pointer flex items-center gap-1"
            title="Generar EXE ejecutable"
          >
            <Sliders size={11} /> Compilar EXE
          </button>

          <button 
            onClick={onToggleOffline}
            className={`p-1 bg-[#c0c0c5] border border-t-white border-l-white border-b-[#808080] border-r-[#808080] rounded text-[10px] font-bold cursor-pointer ${offlineMode ? 'bg-[#9c9c9c] border-[#808080] border' : ''}`}
            title="Simular Corte de Señal Local"
          >
            ⚡ {offlineMode ? 'Modo Offline: Activo' : 'Modo En Línea'}
          </button>
        </div>
      </div>

      {/* Main VB6 Integrated MDI Workspace Area */}
      <div className="flex-1 flex overflow-hidden p-1 gap-1 items-stretch">
        
        {/* Left Side: VB6 CLASSIC TOOLBOX (Caja de Herramientas) */}
        {showToolbox && (
          <div className="w-[110px] shrink-0 bg-[#c0c0c0] border border-t-white border-l-white border-b-[#808080] border-r-[#808080] p-1.5 flex flex-col items-stretch space-y-1 select-none">
            <span className="text-[9px] font-bold text-center bg-zinc-700 text-white p-0.5 uppercase tracking-wider block">Toolbox</span>
            
            {/* Old School VB components grid */}
            <div className="grid grid-cols-2 gap-1 text-[9.5px]">
              {[
                { label: 'Pointer', icon: MousePointer },
                { label: 'Label', icon: Info },
                { label: 'TextBox', icon: ChevronRight },
                { label: 'Frame', icon: Monitor },
                { label: 'Command', icon: Monitor },
                { label: 'CheckBox', icon: Check },
                { label: 'Option', icon: ChevronRight },
                { label: 'Combo', icon: Play },
                { label: 'ListBox', icon: Sliders },
                { label: 'Timer', icon: Eye },
                { label: 'Database', icon: Database },
                { label: 'Line', icon: FileCode },
              ].map((tool, idx) => {
                const ToolIcon = tool.icon;
                return (
                  <div 
                    key={idx} 
                    className="p-1 border border-t-white border-l-white border-b-[#808080] border-r-[#808080] bg-[#c0c0c0] hover:bg-slate-200 active:border-[#808080] cursor-pointer flex flex-col items-center justify-center gap-0.5 text-center leading-none tracking-tight font-extrabold"
                    onClick={() => logConsole(`Herramienta seleccionada: ${tool.label}`)}
                    title={`Visual Basic 6.0 Control: ${tool.label}`}
                  >
                    <ToolIcon size={12} className="text-[#333]" />
                    <span className="text-[7.5px] scale-95">{tool.label}</span>
                  </div>
                );
              })}
            </div>

            <div className="border border-inset p-1 bg-white max-h-[140px] overflow-y-auto text-[8.5px] leading-tight space-y-1 border-b-[#e5e7eb]">
              <span className="font-bold text-zinc-650 block text-[9px] border-b pb-0.5">ESTADO BD</span>
              <div className="text-emerald-700 font-bold">SQL CON_OK</div>
              <div>Cursos matriculados hoy</div>
              <div className="font-semibold text-slate-400">Total: {6} cursos</div>
            </div>
          </div>
        )}

        {/* Center: The Active Form Executable Area */}
        <div className="flex-1 flex flex-col items-stretch justify-between overflow-auto p-3 relative" style={{ backgroundImage: 'radial-gradient(#ffffff0a 1px, transparent 1px)', backgroundSize: '12px 12px' }}>
          
          {/* Main Visual Form Window container */}
          {isRunning ? (
            <div className="w-full max-w-6xl mx-auto bg-[#c0c0c0] border border-t-white border-l-white border-b-[#404040] border-r-[#404040] border-2 shadow-xl flex flex-col items-stretch overflow-hidden">
              
              {/* Form Windows classic active Blue Header */}
              <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white p-1.5 px-3 flex items-center justify-between font-bold select-none leading-none">
                <div className="flex items-center gap-1.5 font-bold">
                  <div className="w-3.5 h-3.5 bg-indigo-200 text-indigo-900 rounded-sm font-extrabold flex items-center justify-center text-[8px] leading-none shrink-0 border border-white">
                    vB
                  </div>
                  <span className="text-xs uppercase font-extrabold tracking-wide">{formCaption}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <div className="w-4 h-4 bg-[#c0c0c0] text-black text-center text-[10px] font-bold leading-3 flex items-center justify-center border border-t-white border-l-white border-b-black border-r-black">&#128469;</div>
                  <div className="w-4 h-4 bg-[#c0c0c0] text-black text-center text-[10px] font-bold leading-3 flex items-center justify-center border border-t-white border-l-white border-b-black border-r-black">&#128470;</div>
                  <button 
                    onClick={() => { setIsRunning(false); logConsole('Formulados e hilos suspendidos por usuario.'); }}
                    className="w-4 h-4 bg-[#c0c0c0] hover:bg-[#e0d0d0] text-black text-center text-[10px] font-bold leading-3 flex items-center justify-center border border-t-white border-l-white border-b-black border-r-black cursor-pointer"
                  >
                    X
                  </button>
                </div>
              </div>

              {/* Form Frame inner client content */}
              <div className="p-3 overflow-auto max-h-[85vh] text-[12px]" style={{ backgroundColor: formColor }}>
                
                {/* Visual warning banner indicating simulated execution */}
                <div className="bg-[#ffffcc] border border-[#cc3300] p-2 text-[10.5px] font-bold text-[#990000] mb-3 flex items-center justify-between text-left rounded-sm">
                  <span>
                    🚧 <strong>EJECUTANDO COMO APLICACIÓN INCLUIDA (VISUAL BASIC 6.0 CONTROLLER):</strong> Estás interactuando con el software en vivo simulando ejecuciones del compilador de Microsoft Windows de 32 bits.
                  </span>
                  <button 
                    onClick={() => setFormColor(formColor === '#c0c0c0' ? '#f8fafc' : '#c0c0c0')}
                    className="p-1 px-2.5 bg-[#c0c0c0] text-black border border-t-white border-l-white border-b-black border-r-black font-extrabold text-[9px] uppercase cursor-pointer"
                  >
                    Alternar Fondo Gris / Claro
                  </button>
                </div>

                {/* Actual Application children portal rendered here */}
                <div className="rounded-md overflow-hidden bg-slate-50 border border-slate-300">
                  {children}
                </div>

              </div>

              {/* Form Window Status Bar */}
              <div className="bg-[#c0c0c0] text-black p-1 px-3 border-t border-t-[#808080] border-b border-b-white flex items-center justify-between text-[10px] font-semibold">
                <div className="flex items-center gap-1.5">
                  <span className="text-emerald-800 font-bold font-mono">STATUS: OK</span>
                  <span>|</span>
                  <span>Cursos Cargados: 5</span>
                  <span>|</span>
                  <span>Conexión Servidor local: {offlineMode ? 'INHABILITADO' : 'CON_ACTIVE'}</span>
                </div>
                <div className="font-mono">
                  Escala: Twips (9650 x 7800)
                </div>
              </div>

            </div>
          ) : (
            <div className="w-full max-w-md mx-auto bg-[#c0c0c0] border border-t-white border-l-white border-b-[#404040] border-r-[#404040] border-2 p-6 rounded text-center shadow-lg my-12">
              <span className="text-rose-700 font-black text-xl block mb-2">🛑 FORM1_STOPPED</span>
              <p className="text-xs text-slate-800 font-bold mb-4 leading-relaxed">
                El Formulario Principal (Form1.frm) se encuentra en modo diseño o detenido en memoria virtual.
              </p>
              <div className="bg-slate-950 text-emerald-400 p-2.5 rounded font-mono text-[10px] text-left mb-4 space-y-1.5 border border-zinc-700 max-h-[100px] overflow-auto">
                <div>&gt;&gt; unload Form1</div>
                <div>&gt;&gt; Form1 descargado. Memoria liberada.</div>
                <div>&gt;&gt; Inicie con F5 o con el botón PLAY de la barra superior para reanudar el Portal Estudiantil.</div>
              </div>
              <button
                onClick={() => { setIsRunning(true); logConsole('Formularios recargados.'); }}
                className="w-full font-bold p-2.5 bg-emerald-600 border border-t-white border-l-white border-b-black border-r-black hover:bg-emerald-700 text-white cursor-pointer uppercase text-xs"
              >
                ▶ Iniciar Ejecución del Portal (Form1)
              </button>
            </div>
          )}

          {/* Bottom console / Debug windows screen */}
          <div className="w-full max-w-6xl mx-auto mt-4 bg-[#c0c0c0] border border-2 border-t-white border-l-white border-b-zinc-800 border-r-zinc-800 flex flex-col text-[10px]">
            <div className="bg-[#808080] text-white p-1 font-bold px-3 flex justify-between items-center leading-none">
              <span>Ventana de Inmediato (Immediate & Compiler Logs)</span>
              <button 
                onClick={() => setConsoleLogs(['Consola limpia.'])}
                className="text-[8px] bg-[#c0c0c0] text-black border border-t-white border-l-white border-b-black border-r-black px-1"
              >
                Limpiar
              </button>
            </div>
            <div className="p-2.5 bg-black text-emerald-400 font-mono whitespace-pre-wrap max-h-[110px] overflow-y-auto leading-normal text-left">
              {consoleLogs.join('\n')}
            </div>
          </div>

        </div>

        {/* Right Side: PROJECT EXPLORER & PROPERTIES WINDOW (Explorador y Propiedades) */}
        {showProjectExplorer && (
          <div className="w-[185px] shrink-0 bg-[#c0c0c0] border border-t-white border-l-white border-b-[#808080] border-r-[#808080] p-1 flex flex-col justify-between select-none">
            
            {/* Project explorer block */}
            <div className="space-y-1">
              <span className="text-[9px] font-bold text-center bg-zinc-700 text-white p-0.5 uppercase tracking-wider block">Project - Proyecto1</span>
              
              <div className="p-1 border border-inset bg-white max-h-[160px] overflow-y-auto text-[9px] space-y-1.5 leading-tight font-extrabold text-left">
                <div className="flex items-center gap-1 text-slate-800">
                  <FolderOpen size={10} className="text-zinc-500" />
                  <span>Proyecto1 (PROYECTO1.VBP)</span>
                </div>
                <div className="pl-3 space-y-1">
                  <div className="flex items-center gap-1 text-slate-700">
                    <Folder size={10} className="text-indigo-600" />
                    <span>Formularios (Classic)</span>
                  </div>
                  <div className="pl-3 flex items-center gap-1 text-indigo-700 hover:underline cursor-pointer" onClick={() => logConsole('Form1 seleccionado.')}>
                    <FileCode size={9} />
                    <span>Form1 (FORM1.FRM)</span>
                  </div>
                  <div className="pl-3 flex items-center gap-1 text-zinc-500">
                    <FileCode size={9} />
                    <span>frmLogin (FRMLOGIN.FRM)</span>
                  </div>
                  
                  <div className="flex items-center gap-1 text-slate-700">
                    <Folder size={10} className="text-amber-600" />
                    <span>Módulos de Código</span>
                  </div>
                  <div className="pl-3 flex items-center gap-1 text-[#008000] cursor-pointer hover:underline" onClick={() => logConsole('Módulo db_cursos seleccionado.')}>
                    <FileCode size={9} />
                    <span>db_cursos (BD_CURSOS.BAS)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Properties Window block */}
            {showPropertyEditor && (
              <div className="space-y-1 mt-2 flex-1 flex flex-col justify-end">
                <span className="text-[9px] font-bold text-center bg-zinc-700 text-white p-0.5 uppercase tracking-wider block">Properties - Form1</span>
                
                <div className="flex-1 border border-inset bg-white p-1 text-[9px] overflow-y-auto max-h-[220px] text-left">
                  
                  <select 
                    value={selectedProperty}
                    onChange={e => setSelectedProperty(e.target.value)}
                    className="w-full bg-[#c0c0c0] font-bold p-1 border text-[9px] mb-2 focus:outline-none"
                  >
                    <option value="Caption">Caption (Título del Form)</option>
                    <option value="BackColor">BackColor (Color Interno)</option>
                    <option value="DesktopColor">DesktopColor (Color de Escritorio)</option>
                    <option value="BorderStyle">BorderStyle (Marco)</option>
                    <option value="StartUpPosition">StartUpPosition (Centrado)</option>
                  </select>

                  <form onSubmit={handlePropertyChange} className="space-y-1.5 p-1 border rounded bg-slate-50">
                    <label className="block text-[8px] uppercase tracking-wide text-ash-500 font-bold">Valor Propiedad</label>
                    
                    {selectedProperty === 'BackColor' ? (
                      <select 
                        value={propertyValue}
                        onChange={e => setPropertyValue(e.target.value)}
                        className="w-full border p-1 bg-white"
                      >
                        <option value="#f1f5f9">Claro Moderno (#f1f5f9)</option>
                        <option value="#c0c0c0">Gris Clásico VB (#c0c0c0)</option>
                        <option value="#fafafa">Blanco Puro (#fafafa)</option>
                        <option value="#e2e8f0">Gris Pizarra (#e2e8f0)</option>
                      </select>
                    ) : selectedProperty === 'DesktopColor' ? (
                      <select 
                        value={propertyValue}
                        onChange={e => setPropertyValue(e.target.value)}
                        className="w-full border p-1 bg-white"
                      >
                        <option value="#008080">Teal Clásico Win95 (#008080)</option>
                        <option value="#3b82f6">Azul Cobalto (#3b82f6)</option>
                        <option value="#3f3f46">Grafito Oscuro (#3f3f46)</option>
                        <option value="#1e1b4b">Indigo Profundo (#1e1b4b)</option>
                      </select>
                    ) : (
                      <input 
                        type="text" 
                        value={propertyValue}
                        onChange={e => setPropertyValue(e.target.value)}
                        className="w-full p-1 border font-bold bg-white"
                      />
                    )}

                    <button 
                      type="submit" 
                      className="w-full bg-[#c0c0c0] py-0.5 border border-t-white border-l-white border-b-black border-r-black font-extrabold text-[8px] uppercase tracking-widest cursor-pointer"
                    >
                      Asignar Propiedad
                    </button>
                  </form>

                  <div className="mt-2 divide-y text-[8px] text-zinc-500">
                    <div className="flex justify-between py-1"><span>Name</span><strong>Form1</strong></div>
                    <div className="flex justify-between py-1"><span>ScaleMode</span><strong>1 - Twip</strong></div>
                    <div className="flex justify-between py-1"><span>WindowState</span><strong>0 - Normal</strong></div>
                  </div>

                </div>
              </div>
            )}

          </div>
        )}

      </div>

      {/* Classic About Dialog */}
      {showAbout && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-[#c0c0c0] w-full max-w-md border border-2 border-t-white border-l-white border-b-black border-r-black text-black">
            <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white p-1 px-3 flex justify-between items-center font-bold">
              <span>Acerca de Proyecto1...</span>
              <button onClick={() => setShowAbout(false)} className="text-xs bg-[#c0c0c0] text-black px-1 font-black cursor-pointer">X</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-indigo-800 text-white rounded font-black italic text-center text-xl flex items-center justify-center border-2 border-white border-r-[#404040] border-b-[#404040]">
                  vB
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 leading-none">Generador de Gestión Escolar v2.6</h3>
                  <p className="text-[10px] text-slate-550 mt-1 font-bold">Compilado para Visual Basic 6.0 Enterprise Edition</p>
                  <p className="text-[10.5px] text-slate-400 mt-2">Compatible con plataformas de 32 bits (Win95/Win98/XP/Win10)</p>
                </div>
              </div>

              <div className="p-3 bg-white border border-inset text-[10px] text-slate-650 h-[80px] overflow-auto select-all">
                Soporte de cursos modular autónomo. Desarrollado de manera óptima para administración escolar autónoma. Enlace con tutorías para todos los representantes integrados a su cursado.
              </div>

              <div className="flex justify-end pt-2">
                <button 
                  onClick={() => setShowAbout(false)}
                  className="p-1 px-5 bg-[#c0c0c0] font-bold border border-t-white border-l-white border-b-black border-r-black cursor-pointer text-xs"
                >
                  Regresar (Aceptar)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Classic Compile EXE Dialog */}
      {showCompileDialog && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-[#c0c0c0] w-full max-w-sm border border-2 border-t-white border-l-white border-b-black border-r-black text-black">
            <div className="bg-gradient-to-r from-[#000080] to-[#1084d0] text-white p-1 px-3 flex justify-between items-center font-bold">
              <span>Hacer archivo ejecutable (.EXE)</span>
              <button onClick={() => setShowCompileDialog(false)} className="text-xs bg-[#c0c0c0] text-black px-1 font-black cursor-pointer">X</button>
            </div>
            <div className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] text-zinc-700 font-bold">Directorio de Salida:</label>
                <input 
                  type="text" 
                  value="C:\Proyectos\EDU_GESTOR_PRO_WIN32.EXE" 
                  className="w-full p-1.5 bg-white border border-t-[#808080] border-l-[#808080] border-b-white border-r-white font-bold"
                  readOnly
                />
              </div>

              <div className="p-2.5 bg-slate-150 border rounded text-[10px] text-slate-600 font-medium">
                Este proceso compilará el código de TypeScript de React más la base de datos de cursos y tutores en un archivo binario empaquetado optimizado para el navegador e iframe escolar.
              </div>

              {isCompiling && (
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[9px] font-bold">
                    <span>Compilando...</span>
                    <span>{compileProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-300 border border-inset p-0.5 h-6 flex items-stretch">
                    <div 
                      className="bg-[#000080] text-white font-bold transition-all duration-200" 
                      style={{ width: `${compileProgress}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  onClick={() => setShowCompileDialog(false)}
                  disabled={isCompiling}
                  className="p-1 px-4 bg-[#c0c0c0] border border-t-white border-l-white border-b-black border-r-black cursor-pointer text-xs disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleStartCodeCompile}
                  disabled={isCompiling}
                  className="p-1 px-5 bg-[#000080] text-white font-bold border border-t-white border-l-white border-b-black border-r-black cursor-pointer text-xs disabled:opacity-50"
                >
                  {isCompiling ? 'Compilando...' : 'Compilar EXE'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VB6 Classic Status bar footer */}
      <footer className="bg-[#c0c0c0] text-black border-t border-[#808080] p-1.5 px-4 text-[9.5px] font-bold flex justify-between items-center select-none shadow-xs border-t-white">
        <div>
          Microsoft VB6 Runtime Engine • <span className="text-indigo-800">Form1.frm</span> • 572 Líneas
        </div>
        <div className="flex items-center gap-3">
          <span>CAPS</span>
          <span>NUM</span>
          <span>SCRL</span>
        </div>
      </footer>

    </div>
  );
}
