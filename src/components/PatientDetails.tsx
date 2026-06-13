import { useState, useEffect } from "react";
import { ClinicalRecord } from "../types";
import { uploadRecordToDrive } from "../lib/driveService";
import {
  X,
  Calendar,
  User,
  BookOpen,
  AlertCircle,
  Phone,
  Award,
  Smile,
  ShieldAlert,
  Glasses,
  CreditCard,
  ChevronRight,
  Edit2,
  Trash2,
  Cloud,
  Loader2,
  CheckCircle2,
  ExternalLink,
  Save
} from "lucide-react";

interface PatientDetailsProps {
  record: ClinicalRecord;
  onClose: () => void;
  onEdit: (record: ClinicalRecord) => void;
  onDelete: (id: string) => void;
  accessToken: string | null;
  onConnectDrive: () => Promise<string | null>;
  onUpdateRecord?: (record: ClinicalRecord) => void;
}

export default function PatientDetails({
  record,
  onClose,
  onEdit,
  onDelete,
  accessToken,
  onConnectDrive,
  onUpdateRecord
}: PatientDetailsProps) {
  // Drive saving states
  const [isSaving, setIsSaving] = useState(false);
  const [savedFileId, setSavedFileId] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);

  // Optometry metrics editing states
  const [isEditingMetrics, setIsEditingMetrics] = useState(false);
  const [editedMetrics, setEditedMetrics] = useState<ClinicalRecord["metrics"]>(record.metrics);

  // Sync editedMetrics when record changes
  useEffect(() => {
    setEditedMetrics(record.metrics);
    setIsEditingMetrics(false);
    setSavedFileId(null);
    setErrorStatus(null);
    setIsSaving(false);
  }, [record]);

  const handleEditedMetricChange = (
    section: "lensometria" | "agudezaVisual" | "refraccion" | "rxFinal",
    eye: "od" | "oi",
    field: string,
    value: string
  ) => {
    setEditedMetrics((prev) => {
      const updatedSection = { ...prev[section] };
      updatedSection[eye] = {
        ...updatedSection[eye],
        [field]: value
      };
      return {
        ...prev,
        [section]: updatedSection
      };
    });
  };

  const handleSaveMetrics = () => {
    if (onUpdateRecord) {
      const updatedRecord = {
        ...record,
        metrics: editedMetrics
      };
      onUpdateRecord(updatedRecord);
    }
    setIsEditingMetrics(false);
  };

  const handleSaveToDrive = async () => {
    setIsSaving(true);
    setErrorStatus(null);
    try {
      let token = accessToken;
      if (!token) {
        token = await onConnectDrive();
      }

      if (!token) {
        setIsSaving(false);
        return; // user didn't authorize
      }

      const fileId = await uploadRecordToDrive(record, token);
      setSavedFileId(fileId);
    } catch (err: any) {
      console.error(err);
      setErrorStatus(err?.message || "No se pudo guardar en Google Drive.");
    } finally {
      setIsSaving(false);
    }
  };
  // Style according to status
  const getStatusColor = (status: ClinicalRecord["estado"]) => {
    switch (status) {
      case "Completado":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Pendiente por Lentes":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "En Revisión":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      default:
        return "bg-slate-50 text-slate-700 border-slate-200";
    }
  };

  return (
    <div id={`details-${record.id}`} className="bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-350">
      {/* Header Band */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 text-white flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center font-bold text-lg text-teal-300">
            {record.nombre.substring(0, 1)}{record.apellido.substring(0, 1)}
          </div>
          <div>
            <h3 className="text-xl font-bold tracking-tight">{record.nombre} {record.apellido}</h3>
            <p className="text-xs text-slate-300 flex items-center gap-2 mt-0.5">
              <Calendar className="h-3.5 w-3.5 text-teal-400" />
              Consulta: {record.fecha}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {savedFileId ? (
            <a
              href={`https://drive.google.com/file/d/${savedFileId}/view`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all flex items-center gap-1.5 text-xs font-semibold shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-100" />
              Ver en Drive
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <button
              onClick={handleSaveToDrive}
              disabled={isSaving}
              className={`p-2 rounded-xl transition-all flex items-center gap-1.5 text-xs font-semibold cursor-pointer shadow-xs ${
                isSaving
                  ? "bg-slate-800 text-slate-500 border border-slate-750"
                  : accessToken
                  ? "bg-teal-600 hover:bg-teal-700 text-white border border-teal-500"
                  : "bg-slate-850 hover:bg-slate-800 text-slate-300 border border-slate-750"
              }`}
            >
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-teal-400" />
                  Guardando...
                </>
              ) : (
                <>
                  <Cloud className="h-4 w-4 text-teal-300" />
                  Guardar en Drive
                </>
              )}
            </button>
          )}

          <button
            onClick={() => onEdit(record)}
            className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
          >
            <Edit2 className="h-4 w-4" />
            Editar
          </button>
          <button
            onClick={() => {
              if (confirm(`¿Estás seguro de eliminar la historia clínica de ${record.nombre} ${record.apellido}?`)) {
                onDelete(record.id);
              }
            }}
            className="p-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
          >
            <Trash2 className="h-4 w-4" />
            Eliminar
          </button>
          <button
            onClick={onClose}
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-slate-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {errorStatus && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-700 flex items-center gap-2.5">
            <AlertCircle className="h-4 w-4 text-rose-500 shrink-0" />
            <span>{errorStatus}</span>
          </div>
        )}

        {/* Row 1: Quick info cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center gap-3">
            <User className="h-5 w-5 text-teal-600" />
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Cédula</p>
              <p className="text-sm font-semibold text-slate-700">{record.cedula || "N/A"}</p>
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center gap-3">
            <Smile className="h-5 w-5 text-teal-600" />
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Edad</p>
              <p className="text-sm font-semibold text-slate-700">{record.edad || "N/A"}</p>
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center gap-3">
            <Phone className="h-5 w-5 text-teal-600" />
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Celular</p>
              <p className="text-sm font-semibold text-slate-700">{record.celular || "N/A"}</p>
            </div>
          </div>
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 text-teal-600" />
              <div>
                <p className="text-[10px] uppercase font-bold text-slate-400">Ocupación</p>
                <p className="text-sm font-semibold text-slate-700 truncate max-w-[120px]">{record.profesion || "N/A"}</p>
              </div>
            </div>
            <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${getStatusColor(record.estado)}`}>
              {record.estado}
            </span>
          </div>
        </div>

        {/* Row 2: Clinical antecedents & tests */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-slate-100 rounded-xl p-5 bg-slate-50/20">
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-4 flex items-center gap-1.5">
              <Award className="h-4 w-4 text-teal-500" />
              Examen Clínico Ocular
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">AO (Antecedente Ocular):</span>
                <span className="font-bold text-slate-800">{record.ao || "Normal"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">UCV:</span>
                <span className="font-bold text-slate-800">{record.ucv || "Ninguno"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Empresa/Colegio:</span>
                <span className="font-bold text-slate-800 truncate max-w-[140px]">{record.empresa || "Familiar"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Usa Lentes (UL):</span>
                <span className="font-bold text-slate-800">{record.ul || "NO"}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2 col-span-2">
                <span className="text-slate-500">Lentes de Contacto (UCL):</span>
                <span className="font-bold text-slate-800">{record.ucl ? "SÍ, USA" : "NO USA"}</span>
              </div>
            </div>
          </div>

          <div className="border border-slate-100 rounded-xl p-5 bg-slate-50/20">
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-4 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-teal-500" />
              Diagnóstico de Motilidad Color
            </h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Prueba de Motor Ocular:</span>
                <span className="font-bold text-emerald-700">{record.motor || "O.S.M."}</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-500">Prueba Ishihara:</span>
                <span className="font-bold text-indigo-700">{record.ishihara || "Normal (24 Placas)"}</span>
              </div>
              <div className="flex justify-between pb-2">
                <span className="text-slate-500">Antecedentes Generales:</span>
                <span className="font-bold text-slate-600">{record.ag || "Ninguno"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: OPHTHALMIC PARAMETERS TABLE */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-150 pb-2">
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
              <Glasses className="h-5 w-5 text-indigo-500" />
              Tabla Comparativa de Parámetros de Optometría
            </h4>
            <div className="flex items-center gap-2">
              {isEditingMetrics && (
                <button
                  type="button"
                  onClick={() => {
                    setEditedMetrics(record.metrics);
                    setIsEditingMetrics(false);
                  }}
                  className="px-3 py-1 text-[11px] font-bold text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-all cursor-pointer"
                >
                  Cancelar
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (isEditingMetrics) {
                    handleSaveMetrics();
                  } else {
                    setEditedMetrics(record.metrics);
                    setIsEditingMetrics(true);
                  }
                }}
                className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                  isEditingMetrics
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-500"
                    : "bg-teal-600/10 hover:bg-teal-600/20 text-teal-600 border border-teal-500/20"
                }`}
              >
                {isEditingMetrics ? (
                  <>
                    <Save className="h-3.5 w-3.5" />
                    Guardar Cambios
                  </>
                ) : (
                  <>
                    <Edit2 className="h-3.5 w-3.5 text-teal-600" />
                    Editar Parámetros
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Agudeza Visual & Refracción */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* AGUDEZA VISUAL CARD */}
            <div className={`border rounded-xl overflow-hidden transition-all duration-300 ${isEditingMetrics ? "border-amber-400/40 ring-2 ring-amber-400/5 bg-amber-500/[0.01]" : "border-slate-100 bg-white"}`}>
              <div className="bg-amber-500/10 px-4 py-2.5 font-bold text-xs text-amber-800 uppercase">Agudeza Visual (AV)</div>
              <table className="w-full text-center text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold">
                    <th className="p-2 text-left">Ojo</th>
                    <th className="p-2">VL</th>
                    <th className="p-2">PH</th>
                    <th className="p-2">VP</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="p-2 font-bold text-slate-600 text-left">OD</td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.agudezaVisual?.od?.VL || ""}
                          onChange={(e) => handleEditedMetricChange("agudezaVisual", "od", "VL", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-amber-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.agudezaVisual?.od?.VL || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium bg-amber-500/5">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.agudezaVisual?.od?.PH || ""}
                          onChange={(e) => handleEditedMetricChange("agudezaVisual", "od", "PH", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-amber-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.agudezaVisual?.od?.PH || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.agudezaVisual?.od?.VP || ""}
                          onChange={(e) => handleEditedMetricChange("agudezaVisual", "od", "VP", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-amber-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.agudezaVisual?.od?.VP || "--"
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-slate-600 text-left">OI</td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.agudezaVisual?.oi?.VL || ""}
                          onChange={(e) => handleEditedMetricChange("agudezaVisual", "oi", "VL", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-amber-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.agudezaVisual?.oi?.VL || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium bg-amber-500/5">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.agudezaVisual?.oi?.PH || ""}
                          onChange={(e) => handleEditedMetricChange("agudezaVisual", "oi", "PH", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-amber-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.agudezaVisual?.oi?.PH || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.agudezaVisual?.oi?.VP || ""}
                          onChange={(e) => handleEditedMetricChange("agudezaVisual", "oi", "VP", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-amber-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.agudezaVisual?.oi?.VP || "--"
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* REFRACCION CARD */}
            <div className={`border rounded-xl overflow-hidden transition-all duration-300 ${isEditingMetrics ? "border-emerald-400/40 ring-2 ring-emerald-400/5 bg-emerald-500/[0.01]" : "border-slate-100 bg-white"}`}>
              <div className="bg-emerald-500/10 px-4 py-2.5 font-bold text-xs text-emerald-800 uppercase">Refracción (Subjetiva)</div>
              <table className="w-full text-center text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold">
                    <th className="p-2 text-left">Ojo</th>
                    <th className="p-2">ESF</th>
                    <th className="p-2">CYL</th>
                    <th className="p-2">EJE</th>
                    <th className="p-2">AV Corregida</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="p-2 font-bold text-slate-600 text-left">OD</td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.refraccion?.od?.ESF || ""}
                          onChange={(e) => handleEditedMetricChange("refraccion", "od", "ESF", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-emerald-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.refraccion?.od?.ESF || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.refraccion?.od?.CYL || ""}
                          onChange={(e) => handleEditedMetricChange("refraccion", "od", "CYL", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-emerald-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.refraccion?.od?.CYL || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.refraccion?.od?.EJE || ""}
                          onChange={(e) => handleEditedMetricChange("refraccion", "od", "EJE", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-emerald-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.refraccion?.od?.EJE || "--"
                      )}
                    </td>
                    <td className="p-2 font-bold text-emerald-600 bg-emerald-500/5">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.refraccion?.od?.AV || ""}
                          onChange={(e) => handleEditedMetricChange("refraccion", "od", "AV", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-bold bg-white border border-slate-300 focus:ring-1 focus:ring-emerald-500 text-emerald-600 bg-emerald-50 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.refraccion?.od?.AV || "--"
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-slate-600 text-left">OI</td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.refraccion?.oi?.ESF || ""}
                          onChange={(e) => handleEditedMetricChange("refraccion", "oi", "ESF", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-emerald-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.refraccion?.oi?.ESF || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.refraccion?.oi?.CYL || ""}
                          onChange={(e) => handleEditedMetricChange("refraccion", "oi", "CYL", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-emerald-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.refraccion?.oi?.CYL || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.refraccion?.oi?.EJE || ""}
                          onChange={(e) => handleEditedMetricChange("refraccion", "oi", "EJE", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-emerald-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.refraccion?.oi?.EJE || "--"
                      )}
                    </td>
                    <td className="p-2 font-bold text-emerald-600 bg-emerald-500/5">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.refraccion?.oi?.AV || ""}
                          onChange={(e) => handleEditedMetricChange("refraccion", "oi", "AV", e.target.value)}
                          className="w-full text-center px-1.5 py-1 text-xs font-bold bg-white border border-slate-300 focus:ring-1 focus:ring-emerald-500 text-emerald-600 bg-emerald-50 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.refraccion?.oi?.AV || "--"
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Rx Final & Lensometria */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* LENSOMETRIA CARD */}
            <div className={`border rounded-xl overflow-hidden transition-all duration-300 ${isEditingMetrics ? "border-indigo-400/40 ring-2 ring-indigo-400/5 bg-indigo-500/[0.01]" : "border-slate-100 bg-white"}`}>
              <div className="bg-indigo-500/10 px-4 py-2.5 font-bold text-xs text-indigo-800 uppercase">Lensometría (Gafas Anteriores)</div>
              <table className="w-full text-center text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold">
                    <th className="p-2 text-left">Ojo</th>
                    <th className="p-2">ESF</th>
                    <th className="p-2">CYL</th>
                    <th className="p-3">EJE</th>
                    <th className="p-2">AVL</th>
                    <th className="p-2">AVC</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="p-2 font-bold text-slate-600 text-left">OD</td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.lensometria?.od?.ESF || ""}
                          onChange={(e) => handleEditedMetricChange("lensometria", "od", "ESF", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-indigo-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.lensometria?.od?.ESF || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.lensometria?.od?.CYL || ""}
                          onChange={(e) => handleEditedMetricChange("lensometria", "od", "CYL", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-indigo-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.lensometria?.od?.CYL || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.lensometria?.od?.EJE || ""}
                          onChange={(e) => handleEditedMetricChange("lensometria", "od", "EJE", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-indigo-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.lensometria?.od?.EJE || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.lensometria?.od?.AVL || ""}
                          onChange={(e) => handleEditedMetricChange("lensometria", "od", "AVL", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-indigo-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.lensometria?.od?.AVL || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.lensometria?.od?.AVC || ""}
                          onChange={(e) => handleEditedMetricChange("lensometria", "od", "AVC", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-indigo-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.lensometria?.od?.AVC || "--"
                      )}
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2 font-bold text-slate-600 text-left">OI</td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.lensometria?.oi?.ESF || ""}
                          onChange={(e) => handleEditedMetricChange("lensometria", "oi", "ESF", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-indigo-500 text-slate-855 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.lensometria?.oi?.ESF || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.lensometria?.oi?.CYL || ""}
                          onChange={(e) => handleEditedMetricChange("lensometria", "oi", "CYL", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-indigo-500 text-slate-855 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.lensometria?.oi?.CYL || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.lensometria?.oi?.EJE || ""}
                          onChange={(e) => handleEditedMetricChange("lensometria", "oi", "EJE", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-indigo-500 text-slate-855 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.lensometria?.oi?.EJE || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.lensometria?.oi?.AVL || ""}
                          onChange={(e) => handleEditedMetricChange("lensometria", "oi", "AVL", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-indigo-500 text-slate-855 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.lensometria?.oi?.AVL || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.lensometria?.oi?.AVC || ""}
                          onChange={(e) => handleEditedMetricChange("lensometria", "oi", "AVC", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-indigo-500 text-slate-855 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.lensometria?.oi?.AVC || "--"
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* RX FINAL (FORMULA DEFINITIVA) */}
            <div className={`border rounded-xl overflow-hidden shadow-xs hover:border-rose-300 transition-colors ${isEditingMetrics ? "border-rose-400/40 ring-2 ring-rose-400/5 bg-rose-500/[0.01]" : "border-slate-100 bg-white"}`}>
              <div className="bg-rose-500/10 px-4 py-2.5 font-bold text-xs text-rose-800 uppercase flex items-center justify-between">
                <span>Fórmula Prescrita (Rx Final)</span>
                <span className="text-[10px] bg-rose-500 text-white rounded-full px-2 py-0.5">Definitiva</span>
              </div>
              <table className="w-full text-center text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-semibold">
                    <th className="p-2 text-left">Ojo</th>
                    <th className="p-2">ESF</th>
                    <th className="p-2">CYL</th>
                    <th className="p-2">EJE</th>
                    <th className="p-2">DP</th>
                    <th className="p-2">ADD</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-rose-100/50 bg-rose-500/[0.02]">
                    <td className="p-2 font-bold text-slate-600 text-left">OD</td>
                    <td className="p-2 font-bold text-rose-700 font-mono">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.rxFinal?.od?.ESF || ""}
                          onChange={(e) => handleEditedMetricChange("rxFinal", "od", "ESF", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-bold bg-white border border-slate-300 focus:ring-1 focus:ring-rose-500 text-rose-700 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.rxFinal?.od?.ESF || "N"
                      )}
                    </td>
                    <td className="p-2 font-bold text-rose-700 font-mono">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.rxFinal?.od?.CYL || ""}
                          onChange={(e) => handleEditedMetricChange("rxFinal", "od", "CYL", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-bold bg-white border border-slate-300 focus:ring-1 focus:ring-rose-500 text-rose-700 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.rxFinal?.od?.CYL || "0.00"
                      )}
                    </td>
                    <td className="p-2 font-bold text-rose-700 font-mono">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.rxFinal?.od?.EJE || ""}
                          onChange={(e) => handleEditedMetricChange("rxFinal", "od", "EJE", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-bold bg-white border border-slate-300 focus:ring-1 focus:ring-rose-500 text-rose-700 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.rxFinal?.od?.EJE || "0°"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.rxFinal?.od?.DP || ""}
                          onChange={(e) => handleEditedMetricChange("rxFinal", "od", "DP", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-rose-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.rxFinal?.od?.DP || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium text-slate-500">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.rxFinal?.od?.ADD || ""}
                          onChange={(e) => handleEditedMetricChange("rxFinal", "od", "ADD", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-rose-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.rxFinal?.od?.ADD || "--"
                      )}
                    </td>
                  </tr>
                  <tr className="bg-rose-500/[0.02]">
                    <td className="p-2 font-bold text-slate-600 text-left">OI</td>
                    <td className="p-2 font-bold text-rose-700 font-mono">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.rxFinal?.oi?.ESF || ""}
                          onChange={(e) => handleEditedMetricChange("rxFinal", "oi", "ESF", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-bold bg-white border border-slate-300 focus:ring-1 focus:ring-rose-500 text-rose-700 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.rxFinal?.oi?.ESF || "N"
                      )}
                    </td>
                    <td className="p-2 font-bold text-rose-700 font-mono">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.rxFinal?.oi?.CYL || ""}
                          onChange={(e) => handleEditedMetricChange("rxFinal", "oi", "CYL", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-bold bg-white border border-slate-300 focus:ring-1 focus:ring-rose-500 text-rose-700 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.rxFinal?.oi?.CYL || "0.00"
                      )}
                    </td>
                    <td className="p-2 font-bold text-rose-700 font-mono">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.rxFinal?.oi?.EJE || ""}
                          onChange={(e) => handleEditedMetricChange("rxFinal", "oi", "EJE", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-bold bg-white border border-slate-300 focus:ring-1 focus:ring-rose-500 text-rose-700 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.rxFinal?.oi?.EJE || "0°"
                      )}
                    </td>
                    <td className="p-2 font-medium">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.rxFinal?.oi?.DP || ""}
                          onChange={(e) => handleEditedMetricChange("rxFinal", "oi", "DP", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-rose-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.rxFinal?.oi?.DP || "--"
                      )}
                    </td>
                    <td className="p-2 font-medium text-slate-500">
                      {isEditingMetrics ? (
                        <input
                          type="text"
                          value={editedMetrics.rxFinal?.oi?.ADD || ""}
                          onChange={(e) => handleEditedMetricChange("rxFinal", "oi", "ADD", e.target.value)}
                          className="w-full text-center px-1 py-1 text-xs font-semibold bg-white border border-slate-300 focus:ring-1 focus:ring-rose-500 text-slate-850 rounded-md focus:outline-hidden"
                        />
                      ) : (
                        record.metrics.rxFinal?.oi?.ADD || "--"
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Row 4: Diagnostic Comments & Recommendation */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-slate-100 rounded-xl p-5 bg-teal-500/[0.01]">
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">Diagnóstico Clínico</h4>
            <p className="text-sm font-medium text-slate-700 leading-relaxed">
              {record.diagnostico || "No se ha registrado diagnóstico clínico para esta sesión."}
            </p>
          </div>

          <div className="border border-slate-100 rounded-xl p-5 bg-teal-500/[0.01]">
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">Recomendaciones del Optometrista</h4>
            <p className="text-sm font-medium text-slate-700 leading-relaxed">
              {record.recomendacion || "Uso de lentes permanente. Limpieza con spray especializado."}
            </p>
          </div>
        </div>

        {/* Row 5: Pricing, frames, billing */}
        <div className="border-t border-slate-150 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 bg-slate-50 p-5 rounded-xl border border-slate-100">
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Armazón de Elección</p>
              <p className="text-base font-bold text-slate-800 flex items-center gap-1.5 mt-1">
                <Glasses className="h-4.5 w-4.5 text-slate-500" />
                {record.armazon || "No requiere frame nuevo"}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Convenio Aplicado</p>
              <p className="text-base font-bold text-slate-700 mt-1">{record.convenio || "Ninguno"}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Crédito Concedido</p>
              <p className="text-base font-bold text-slate-700 mt-1">
                {record.credito && parseFloat(record.credito) > 0 ? (
                  <span className="text-amber-600 font-bold">&#36;{record.credito} (a {record.meses || "3"} Meses)</span>
                ) : (
                  <span className="text-slate-500">Sin Crédito (Contado)</span>
                )}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold text-slate-400">Monto Total de Transacción</p>
              <p className="text-2xl font-black text-slate-900 mt-0.5 flex items-center gap-1">
                <CreditCard className="h-5 w-5 text-emerald-600" />
                &#36;{record.total || "0.00"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
