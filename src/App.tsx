import { useState, useEffect } from "react";
import { ClinicalRecord } from "./types";
import { INITIAL_CLINICAL_RECORDS } from "./mockData";
import DashboardStats from "./components/DashboardStats";
import AIDigitizer from "./components/AIDigitizer";
import PatientList from "./components/PatientList";
import PatientDetails from "./components/PatientDetails";
import ClinicalRecordForm from "./components/ClinicalRecordForm";
import { initAuth, googleSignIn, logout } from "./lib/driveAuth";
import {
  Activity,
  Sparkles,
  ClipboardList,
  Flame,
  ShieldAlert,
  UserCheck,
  TrendingUp,
  Inbox,
  Moon,
  Sun,
  Globe,
  Bell,
  Check,
  Laptop,
  Cloud
} from "lucide-react";

export default function App() {
  const [records, setRecords] = useState<ClinicalRecord[]>([]);
  const [selectedRecordId, setSelectedRecordId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formInitialData, setFormInitialData] = useState<Partial<ClinicalRecord> | null>(null);
  const [activeMenu, setActiveMenu] = useState<"optica" | "finanzas" | "taller">("optica");

  // Google Drive Auth States
  const [driveUser, setDriveUser] = useState<any>(null);
  const [driveAccessToken, setDriveAccessToken] = useState<string | null>(null);

  // Load Google Auth session on mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setDriveUser(user);
        setDriveAccessToken(token);
      },
      () => {
        setDriveUser(null);
        setDriveAccessToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleConnectDrive = async (): Promise<string | null> => {
    try {
      const result = await googleSignIn();
      if (result) {
        setDriveUser(result.user);
        setDriveAccessToken(result.accessToken);
        return result.accessToken;
      }
      return null;
    } catch (error) {
      console.error("No se pudo conectar a Google Drive:", error);
      return null;
    }
  };

  const handleDisconnectDrive = async () => {
    try {
      await logout();
      setDriveUser(null);
      setDriveAccessToken(null);
    } catch (error) {
      console.error("Error al desconectar:", error);
    }
  };

  // Load from local storage, or fallback to mock records
  useEffect(() => {
    const saved = localStorage.getItem("doctorpad_records");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setRecords(parsed);
        if (parsed.length > 0) {
          setSelectedRecordId(parsed[0].id);
        }
      } catch (e) {
        setRecords(INITIAL_CLINICAL_RECORDS);
        setSelectedRecordId(INITIAL_CLINICAL_RECORDS[0].id);
      }
    } else {
      setRecords(INITIAL_CLINICAL_RECORDS);
      setSelectedRecordId(INITIAL_CLINICAL_RECORDS[0].id);
    }
  }, []);

  // Save to local storage when state change
  const saveRecordsToStorage = (updatedRecords: ClinicalRecord[]) => {
    setRecords(updatedRecords);
    localStorage.setItem("doctorpad_records", JSON.stringify(updatedRecords));
  };

  const handleSelectRecord = (record: ClinicalRecord) => {
    setSelectedRecordId(record.id);
    setIsEditing(false);
  };

  const handleNewRecordClick = () => {
    setFormInitialData(null);
    setIsEditing(true);
  };

  const handleSaveRecord = (record: ClinicalRecord) => {
    const exists = records.some((r) => r.id === record.id);
    let updated: ClinicalRecord[];
    if (exists) {
      updated = records.map((r) => (r.id === record.id ? record : r));
    } else {
      updated = [record, ...records];
    }
    saveRecordsToStorage(updated);
    setSelectedRecordId(record.id);
    setIsEditing(false);
  };

  const handleDeleteRecord = (id: string) => {
    const updated = records.filter((r) => r.id !== id);
    saveRecordsToStorage(updated);
    if (selectedRecordId === id) {
      setSelectedRecordId(updated.length > 0 ? updated[0].id : null);
    }
  };

  const handleEditRecord = (record: ClinicalRecord) => {
    setFormInitialData(record);
    setIsEditing(true);
  };

  const handleAIExtracted = (extractedDetails: any) => {
    // Normalize extracted data if parameters are at root level instead of inside metrics
    const normalized: any = { ...extractedDetails };
    if (!normalized.metrics) {
      normalized.metrics = {};
    }
    
    const sections = ["lensometria", "agudezaVisual", "refraccion", "rxFinal"];
    sections.forEach((section) => {
      if (extractedDetails[section] && !normalized.metrics[section]) {
        normalized.metrics[section] = extractedDetails[section];
        delete normalized[section]; // clean up
      }
    });

    // Populate form with extracted details and switch into editing mode
    setFormInitialData(normalized);
    setIsEditing(true);
  };

  const selectedRecord = records.find((r) => r.id === selectedRecordId);

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 font-sans flex flex-col md:flex-row antialiased">
      {/* LEFT NAVIGATION PANEL BAR (Inspired by doctorpad.com sidebar style) */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 md:min-h-screen flex flex-col shrink-0 border-r border-slate-800">
        <div className="p-6 border-b border-slate-800">
          {/* Logo Partner Branding */}
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 bg-teal-500 rounded-lg flex items-center justify-center text-teal-950 font-bold">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-1">
                DoctorPad <span className="text-[9px] bg-teal-600 text-white rounded-sm px-1 py-0.2 font-mono">ZOE</span>
              </h1>
              <p className="text-[10px] text-slate-400">Control de Historias Clínicas</p>
            </div>
          </div>
        </div>

        {/* Doctor Persona Info based on Username 'chancusigfrancisco2@gmail.com' */}
        <div className="p-4 mx-4 my-3 bg-slate-800/50 rounded-xl border border-slate-800 flex items-center gap-3">
          <div className="h-9 w-9 bg-teal-600/20 border border-teal-500/30 rounded-lg flex items-center justify-center font-bold text-teal-400 text-xs">
            FC
          </div>
          <div className="min-w-0">
            <h6 className="text-xs font-bold text-white truncate">Dr. F. Chancusig</h6>
            <p className="text-[10px] text-teal-400 font-medium">Clínica Optometría</p>
          </div>
        </div>

        {/* Google Drive Integration Status Panel */}
        <div className="mx-4 mb-3 p-4 bg-slate-950/20 border border-slate-850 rounded-xl flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Cloud className="h-3 w-3 text-teal-400" />
              Google Drive
            </span>
            {driveUser ? (
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            ) : (
              <span className="h-2 w-2 rounded-full bg-slate-605"></span>
            )}
          </div>

          {driveUser ? (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                {driveUser.photoURL ? (
                  <img
                    src={driveUser.photoURL}
                    alt={driveUser.displayName}
                    className="h-7 w-7 rounded-full border border-teal-500/20"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="h-7 w-7 rounded-full bg-teal-500/15 border border-teal-500/25 flex items-center justify-center font-bold text-teal-300 text-[10px]">
                    {driveUser.displayName?.substring(0, 1) || "U"}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-white truncate">{driveUser.displayName || "Usuario Google"}</p>
                  <p className="text-[9px] text-emerald-400 font-semibold">Conectado con éxito</p>
                </div>
              </div>
              <button
                onClick={handleDisconnectDrive}
                className="w-full py-1 text-center text-[10px] font-bold text-rose-300 hover:text-rose-200 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg transition-all cursor-pointer"
              >
                Desvincular
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-[10px] text-slate-400 leading-normal">
                Respalda tus historias clínicas automáticamente en la nube.
              </p>
              <button
                onClick={handleConnectDrive}
                className="w-full py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-[10px] rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Cloud className="h-3.5 w-3.5" />
                Vincular Cuenta
              </button>
            </div>
          )}
        </div>

        {/* Navigation Categories */}
        <nav className="flex-1 px-4 space-y-1.5 py-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 px-3 mb-2">Módulos</p>
          <button
            onClick={() => setActiveMenu("optica")}
            className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold text-left transition-all flex items-center justify-between cursor-pointer ${
              activeMenu === "optica"
                ? "bg-teal-600/10 text-teal-400 border border-teal-500/10"
                : "hover:bg-slate-800/40 text-slate-400 hover:text-slate-200"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <ClipboardList className="h-4 w-4" />
              Historias Clínicas
            </span>
            <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-full font-bold">
              {records.length}
            </span>
          </button>

          <button
            onClick={() => setActiveMenu("finanzas")}
            className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold text-left transition-all flex items-center justify-between cursor-pointer ${
              activeMenu === "finanzas"
                ? "bg-teal-600/10 text-teal-400 border border-teal-500/10"
                : "hover:bg-slate-800/40 text-slate-400 hover:text-slate-200"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <TrendingUp className="h-4 w-4" />
              Financiamiento Óptico
            </span>
            <span className="text-[9px] bg-emerald-500 text-slate-900 px-1.5 py-0.5 rounded-full font-mono font-bold">
              ${records.reduce((acc, r) => acc + (parseFloat(r.total) || 0), 0)}
            </span>
          </button>

          <button
            onClick={() => setActiveMenu("taller")}
            className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold text-left transition-all flex items-center justify-between cursor-pointer ${
              activeMenu === "taller"
                ? "bg-teal-600/10 text-teal-400 border border-teal-500/10"
                : "hover:bg-slate-800/40 text-slate-400 hover:text-slate-200"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Flame className="h-4 w-4" />
              Taller de Gafas
            </span>
            <span className="text-[9px] bg-amber-500/20 text-amber-500 px-1.5 py-0.5 rounded-full font-bold">
              {records.filter((r) => r.estado === "Pendiente por Lentes").length}
            </span>
          </button>
        </nav>

        {/* App Footer Inside Sidebar */}
        <div className="p-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <Globe className="h-3.5 w-3.5 text-slate-400" />
            <span>v2.1 Stable</span>
          </div>
          <Laptop className="h-4 w-4" />
        </div>
      </aside>

      {/* RIGHT MAIN WORKSPACE PAGE AREA */}
      <main className="flex-1 flex flex-col p-6 md:p-10 space-y-8 overflow-y-auto">
        {/* Dynamic header row with greeting & search stats */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-rose-100/10 pb-6">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900">Bienvenido, Dr. Francisco Chancusig</h2>
            <p className="text-xs text-slate-500 mt-1">Hoy es {new Date().toLocaleDateString("es-ES", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}.</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-slate-100 border border-slate-200 rounded-xl relative cursor-pointer hover:bg-slate-200 transition-colors">
              <Bell className="h-4 w-4 text-slate-500" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-teal-500"></span>
            </span>

            <div className="flex items-center gap-2 text-xs bg-emerald-50 text-emerald-800 font-bold border border-emerald-100 px-3 py-2 rounded-xl">
              <UserCheck className="h-4 w-4 text-emerald-600" />
              <span>Conexión Protegida TLS 1.3</span>
            </div>
          </div>
        </header>

        {/* Dashboard statistics panel row */}
        <DashboardStats records={records} />

        {/* MODULE CONTENT */}
        {activeMenu === "optica" && (
          <div className="space-y-8">
            {/* AI Digitizer Dropzone widget always visible at optometry screen root */}
            <AIDigitizer onDataExtracted={handleAIExtracted} />

            {/* Split patient list directory + detail workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-4 h-full">
                <PatientList
                  records={records}
                  onSelectRecord={handleSelectRecord}
                  selectedRecordId={selectedRecordId || undefined}
                  onNewRecordClick={handleNewRecordClick}
                />
              </div>

              {/* Patient details presentation or Form Editor container */}
              <div className="lg:col-span-8">
                {isEditing ? (
                  <ClinicalRecordForm
                    initialData={formInitialData || undefined}
                    onSave={handleSaveRecord}
                    onCancel={() => setIsEditing(false)}
                  />
                ) : selectedRecord ? (
                  <PatientDetails
                    record={selectedRecord}
                    onClose={() => setSelectedRecordId(null)}
                    onEdit={handleEditRecord}
                    onDelete={handleDeleteRecord}
                    accessToken={driveAccessToken}
                    onConnectDrive={handleConnectDrive}
                    onUpdateRecord={handleSaveRecord}
                  />
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center shadow-xs flex flex-col items-center justify-center h-full min-h-[400px]">
                    <Inbox className="h-16 w-16 text-slate-300 mb-4 stroke-1" />
                    <h4 className="text-base font-bold text-slate-800">Ningún Paciente Seleccionado</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm leading-relaxed">
                      Por favor, selecciona una historia del panel izquierdo para visualizar su diagnóstico detallado, refracción ó Rx Final, o inicia una nueva consulta presionando el botón "Nueva Historia".
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeMenu === "finanzas" && (
          <div className="bg-white rounded-xl border border-slate-100 p-8 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Control de Financiamiento de Óptica Zoe</h3>
              <p className="text-xs text-slate-400 mt-1">Siguiente calendario de pagos, créditos, y saldo corriente del taller óptico.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 text-xs font-bold uppercase border-b border-slate-100">
                    <th className="p-4">Paciente</th>
                    <th className="p-4">Armazón</th>
                    <th className="p-4">Convenio</th>
                    <th className="p-4">Monto Total</th>
                    <th className="p-4">Crédito</th>
                    <th className="p-4">Plazo</th>
                    <th className="p-4">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {records.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50">
                      <td className="p-4 font-semibold text-slate-800">{r.nombre} {r.apellido}</td>
                      <td className="p-4 text-slate-600">{r.armazon || "N/A"}</td>
                      <td className="p-4 text-xs font-medium text-slate-500">{r.convenio || "Ninguno"}</td>
                      <td className="p-4 font-bold text-slate-800">${r.total || "0.00"}</td>
                      <td className="p-4 font-bold text-amber-600">
                        {r.credito && parseFloat(r.credito) > 0 ? `$${r.credito}` : "Contado"}
                      </td>
                      <td className="p-4 text-slate-500">{r.meses && parseFloat(r.meses) > 0 ? `${r.meses} Meses` : "Inmediato"}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full h-fit border ${
                          r.estado === "Completado"
                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                            : r.estado === "En Revisión"
                            ? "bg-indigo-50 text-indigo-600 border-indigo-100"
                            : "bg-amber-50 text-amber-600 border-amber-100"
                        }`}>
                          {r.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeMenu === "taller" && (
          <div className="bg-white rounded-xl border border-slate-100 p-8 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Hojas de Trabajo para Taller de Lentes (Óptica Zoe)</h3>
              <p className="text-xs text-slate-400 mt-1">Prescripciones asignadas a laboratorio que requieren corte de lunas y montaje en armazón.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {records
                .filter((r) => r.estado === "Pendiente por Lentes")
                .map((r) => (
                  <div key={r.id} className="border border-amber-100 bg-amber-500/[0.01] rounded-xl p-5 space-y-4 shadow-xs">
                    <div className="flex justify-between items-center border-b border-amber-100 pb-2">
                      <h5 className="font-bold text-slate-800">{r.nombre} {r.apellido}</h5>
                      <span className="text-[10px] bg-amber-500/20 text-amber-700 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">Laboratorio</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                      <div>
                        <p className="text-slate-400 mb-1">Luna O.D. (Derecho)</p>
                        <p className="text-slate-700">ESF: <strong className="text-slate-900">{r.metrics.rxFinal.od.ESF || "N"}</strong></p>
                        <p className="text-slate-700">CYL: <strong className="text-slate-900">{r.metrics.rxFinal.od.CYL || "0.00"}</strong></p>
                        <p className="text-slate-700">EJE: <strong className="text-slate-900">{r.metrics.rxFinal.od.EJE || "0°"}</strong></p>
                        <p className="text-slate-700">DP: <strong className="text-slate-900">{r.metrics.rxFinal.od.DP || "--"}</strong></p>
                      </div>

                      <div>
                        <p className="text-slate-400 mb-1">Luna O.I. (Izquierdo)</p>
                        <p className="text-slate-700">ESF: <strong className="text-slate-900">{r.metrics.rxFinal.oi.ESF || "N"}</strong></p>
                        <p className="text-slate-700">CYL: <strong className="text-slate-900">{r.metrics.rxFinal.oi.CYL || "0.00"}</strong></p>
                        <p className="text-slate-700">EJE: <strong className="text-slate-900">{r.metrics.rxFinal.oi.EJE || "0°"}</strong></p>
                        <p className="text-slate-700">DP: <strong className="text-slate-900">{r.metrics.rxFinal.oi.DP || "--"}</strong></p>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-xs font-semibold text-slate-600">
                      Montar en: <span className="text-indigo-600 font-bold">{r.armazon || "Acetato Premium"}</span>
                    </div>

                    <button
                      onClick={() => {
                        const updated = records.map((rec) => {
                          if (rec.id === r.id) {
                            return { ...rec, estado: "Completado" as const };
                          }
                          return rec;
                        });
                        saveRecordsToStorage(updated);
                      }}
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      Marcar como Lente Listo y Entregado
                    </button>
                  </div>
                ))}

              {records.filter((r) => r.estado === "Pendiente por Lentes").length === 0 && (
                <div className="col-span-2 text-center py-12 border border-dashed border-slate-200 rounded-xl">
                  <Check className="h-10 w-10 text-emerald-500 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-500">Taller libre de tareas</p>
                  <p className="text-xs text-slate-400 mt-1">No hay lunas pendientes por cortar ni armazones en laboratorio.</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
