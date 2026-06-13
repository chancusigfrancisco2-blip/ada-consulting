import React, { useState, useEffect } from "react";
import { ClinicalRecord, OptometryMetrics } from "../types";
import { Save, Plus, ArrowLeft, RefreshCw, Sparkles, Check } from "lucide-react";

interface ClinicalRecordFormProps {
  initialData?: Partial<ClinicalRecord>;
  onSave: (record: ClinicalRecord) => void;
  onCancel: () => void;
}

const defaultFormData: ClinicalRecord = {
  id: "",
  fecha: new Date().toISOString().split("T")[0],
  nombre: "",
  apellido: "",
  cedula: "",
  edad: "",
  celular: "",
  profesion: "",
  empresa: "",
  ag: "",
  ao: "",
  ucv: "",
  ul: "",
  ucl: false,
  motor: "",
  ishihara: "",
  metrics: {
    lensometria: {
      od: { ESF: "", CYL: "", EJE: "", AVL: "", AVC: "" },
      oi: { ESF: "", CYL: "", EJE: "", AVL: "", AVC: "" }
    },
    agudezaVisual: {
      od: { VL: "", PH: "", VP: "", DP: "" },
      oi: { VL: "", PH: "", VP: "", DP: "" }
    },
    refraccion: {
      od: { ESF: "", CYL: "", EJE: "", AV: "" },
      oi: { ESF: "", CYL: "", EJE: "", AV: "" }
    },
    rxFinal: {
      od: { ESF: "", CYL: "", EJE: "", DP: "", Altura: "", ADD: "" },
      oi: { ESF: "", CYL: "", EJE: "", DP: "", Altura: "", ADD: "" }
    }
  },
  recomendacion: "",
  diagnostico: "",
  convenio: "",
  armazon: "",
  total: "",
  credito: "",
  meses: "",
  estado: "Completado"
};

export default function ClinicalRecordForm({ initialData, onSave, onCancel }: ClinicalRecordFormProps) {
  const [formData, setFormData] = useState<ClinicalRecord>(defaultFormData);
  const [activeTab, setActiveTab] = useState<"personal" | "optometry" | "diagnosis">("personal");

  useEffect(() => {
    if (initialData) {
      // Deep merge metrics
      const mergedMetrics = {
        ...defaultFormData.metrics,
        ...(initialData.metrics || {})
      };

      setFormData((prev) => ({
        ...prev,
        ...initialData,
        metrics: mergedMetrics as OptometryMetrics
      }));
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: checked
    }));
  };

  const handleMetricChange = (
    section: keyof OptometryMetrics,
    eye: "od" | "oi",
    field: string,
    value: string
  ) => {
    setFormData((prev) => {
      const updatedSection = { ...prev.metrics[section] };
      updatedSection[eye] = {
        ...updatedSection[eye],
        [field]: value
      };

      return {
        ...prev,
        metrics: {
          ...prev.metrics,
          [section]: updatedSection
        }
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre || !formData.apellido) {
      alert("Por favor ingrese Nombre y Apellido del paciente.");
      return;
    }
    const finalData = {
      ...formData,
      id: formData.id || `rec-${Date.now()}`
    };
    onSave(finalData);
  };

  return (
    <form id="record-form" onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      {/* Form Header */}
      <div className="bg-slate-50 border-b border-rose-100/50 p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 hover:bg-slate-200/60 rounded-lg text-slate-500 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h3 className="text-xl font-bold text-slate-800">
              {formData.id ? "Editar Historia Clínica" : "Nueva Historia Clínica"}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Completa los resultados clínicos de la consulta.</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer font-semibold"
          >
            <Save className="h-4 w-4" />
            Guardar Registro
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-100 px-6 bg-slate-50/50">
        <button
          type="button"
          onClick={() => setActiveTab("personal")}
          className={`py-3.5 px-4 text-sm font-semibold transition-all relative border-b-2 cursor-pointer ${
            activeTab === "personal"
              ? "text-teal-600 border-teal-600"
              : "text-slate-500 border-transparent hover:text-slate-850"
          }`}
        >
          1. Datos de Afiliación (Ficha)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("optometry")}
          className={`py-3.5 px-4 text-sm font-semibold transition-all relative border-b-2 cursor-pointer ${
            activeTab === "optometry"
              ? "text-teal-600 border-teal-600"
              : "text-slate-500 border-transparent hover:text-slate-850"
          }`}
        >
          2. Agudeza Visual & Exámenes
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("diagnosis")}
          className={`py-3.5 px-4 text-sm font-semibold transition-all relative border-b-2 cursor-pointer ${
            activeTab === "diagnosis"
              ? "text-teal-600 border-teal-600"
              : "text-slate-500 border-transparent hover:text-slate-850"
          }`}
        >
          3. Diagnóstico & Cotización
        </button>
      </div>

      {/* Form Content */}
      <div className="p-8">
        {/* TAB 1: PERSONAL INFO */}
        {activeTab === "personal" && (
          <div className="space-y-6">
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-l-4 border-teal-500 pl-2">Información del Paciente</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Nombre *</label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Ej. Dayana"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Apellido *</label>
                <input
                  type="text"
                  name="apellido"
                  value={formData.apellido}
                  onChange={handleChange}
                  placeholder="Ej. Guerrero"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Cédula / ID</label>
                <input
                  type="text"
                  name="cedula"
                  value={formData.cedula}
                  onChange={handleChange}
                  placeholder="Ej. 1724589334"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Edad</label>
                <input
                  type="text"
                  name="edad"
                  value={formData.edad}
                  onChange={handleChange}
                  placeholder="Ej. 14 años"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Celular / Teléfono</label>
                <input
                  type="text"
                  name="celular"
                  value={formData.celular}
                  onChange={handleChange}
                  placeholder="Ej. 0984152731"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Fecha de Registro</label>
                <input
                  type="date"
                  name="fecha"
                  value={formData.fecha}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Profesión / Ocupación</label>
                <input
                  type="text"
                  name="profesion"
                  value={formData.profesion}
                  onChange={handleChange}
                  placeholder="Ej. Estudiante"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Empresa / Institución</label>
                <input
                  type="text"
                  name="empresa"
                  value={formData.empresa}
                  onChange={handleChange}
                  placeholder="Ej. Colegio Arturo"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Estado del Paciente</label>
                <select
                  name="estado"
                  value={formData.estado}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden bg-white"
                >
                  <option value="Completado">Completado</option>
                  <option value="Pendiente por Lentes">Pendiente por Lentes</option>
                  <option value="En Revisión">En Revisión</option>
                </select>
              </div>
            </div>

            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-l-4 border-teal-500 pl-2 pt-4">Antecedentes Generales y Clínicos</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">AO (Antecedente Ocular)</label>
                <input
                  type="text"
                  name="ao"
                  value={formData.ao}
                  onChange={handleChange}
                  placeholder="Ej. TR"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">UCV (Último Control Visual)</label>
                <input
                  type="text"
                  name="ucv"
                  value={formData.ucv}
                  onChange={handleChange}
                  placeholder="Ej. lano"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">UL (Uso Lentes)</label>
                <select
                  name="ul"
                  value={formData.ul}
                  onChange={handleChange}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden bg-white"
                >
                  <option value="">Seleccione</option>
                  <option value="SI">SI</option>
                  <option value="NO">NO</option>
                </select>
              </div>

              <div className="flex items-center pt-8">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    name="ucl"
                    checked={formData.ucl}
                    onChange={handleCheckboxChange}
                    className="h-5 w-5 text-teal-600 focus:ring-teal-500 border-slate-300 rounded-sm"
                  />
                  <span className="text-xs font-bold text-slate-600 uppercase">UCL (Usa Lentes Contacto)</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">AG (Antecedentes Generales)</label>
                <input
                  type="text"
                  name="ag"
                  value={formData.ag}
                  onChange={handleChange}
                  placeholder="Ej. Diabetes, Hipertensión o Ninguno"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Prueba de Motor</label>
                  <input
                    type="text"
                    name="motor"
                    value={formData.motor}
                    onChange={handleChange}
                    placeholder="Ej. O.S.M."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Prueba Ishihara</label>
                  <input
                    type="text"
                    name="ishihara"
                    value={formData.ishihara}
                    onChange={handleChange}
                    placeholder="Ej. Normal"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: OPTOMETRY METRICS */}
        {activeTab === "optometry" && (
          <div className="space-y-8">
            {/* LENSOMETRIA */}
            <div id="section-lensometria">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-l-4 border-indigo-500 pl-2 mb-4">Lensometría</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border border-slate-100 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
                      <th className="p-3 border-b border-slate-100">OJO</th>
                      <th className="p-3 border-b border-slate-100">ESFÉRICO (ESF)</th>
                      <th className="p-3 border-b border-slate-100">CILINDRO (CYL)</th>
                      <th className="p-3 border-b border-slate-100">EJE</th>
                      <th className="p-3 border-b border-slate-100">AVL</th>
                      <th className="p-3 border-b border-slate-100">AVC</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="p-3 font-semibold text-xs text-indigo-600 bg-indigo-50/20">O.D. (Derecho)</td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.lensometria.od.ESF}
                          onChange={(e) => handleMetricChange("lensometria", "od", "ESF", e.target.value)}
                          placeholder="-0.00"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.lensometria.od.CYL}
                          onChange={(e) => handleMetricChange("lensometria", "od", "CYL", e.target.value)}
                          placeholder="-0.00"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.lensometria.od.EJE}
                          onChange={(e) => handleMetricChange("lensometria", "od", "EJE", e.target.value)}
                          placeholder="0°"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.lensometria.od.AVL}
                          onChange={(e) => handleMetricChange("lensometria", "od", "AVL", e.target.value)}
                          placeholder="20/--"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.lensometria.od.AVC}
                          onChange={(e) => handleMetricChange("lensometria", "od", "AVC", e.target.value)}
                          placeholder="20/--"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="p-3 font-semibold text-xs text-indigo-600 bg-indigo-50/20">O.I. (Izquierdo)</td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.lensometria.oi.ESF}
                          onChange={(e) => handleMetricChange("lensometria", "oi", "ESF", e.target.value)}
                          placeholder="-0.00"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.lensometria.oi.CYL}
                          onChange={(e) => handleMetricChange("lensometria", "oi", "CYL", e.target.value)}
                          placeholder="-0.00"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.lensometria.oi.EJE}
                          onChange={(e) => handleMetricChange("lensometria", "oi", "EJE", e.target.value)}
                          placeholder="0°"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.lensometria.oi.AVL}
                          onChange={(e) => handleMetricChange("lensometria", "oi", "AVL", e.target.value)}
                          placeholder="20/--"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.lensometria.oi.AVC}
                          onChange={(e) => handleMetricChange("lensometria", "oi", "AVC", e.target.value)}
                          placeholder="20/--"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* AGUDEZA VISUAL + ADD */}
            <div id="section-agudeza-visual">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-l-4 border-amber-500 pl-2 mb-4">Agudeza Visual (AV) & ADD</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border border-slate-100 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
                      <th className="p-3 border-b border-slate-100">OJO</th>
                      <th className="p-3 border-b border-slate-100">V. LEJANA (VL)</th>
                      <th className="p-3 border-b border-slate-100 font-mono">PH (Pin Hole)</th>
                      <th className="p-3 border-b border-slate-100">V. PRÓXIMA (VP)</th>
                      <th className="p-3 border-b border-slate-100">DP (Distancia Pupilar)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="p-3 font-semibold text-xs text-amber-600 bg-amber-50/20">O.D. (Derecho)</td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.agudezaVisual.od.VL}
                          onChange={(e) => handleMetricChange("agudezaVisual", "od", "VL", e.target.value)}
                          placeholder="Ej. 20/30"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.agudezaVisual.od.PH}
                          onChange={(e) => handleMetricChange("agudezaVisual", "od", "PH", e.target.value)}
                          placeholder="Ej. 3"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.agudezaVisual.od.VP}
                          onChange={(e) => handleMetricChange("agudezaVisual", "od", "VP", e.target.value)}
                          placeholder="Ej. 20"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.agudezaVisual.od.DP}
                          onChange={(e) => handleMetricChange("agudezaVisual", "od", "DP", e.target.value)}
                          placeholder="Ej. 30"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="p-3 font-semibold text-xs text-amber-600 bg-amber-50/20">O.I. (Izquierdo)</td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.agudezaVisual.oi.VL}
                          onChange={(e) => handleMetricChange("agudezaVisual", "oi", "VL", e.target.value)}
                          placeholder="Ej. 20/30"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.agudezaVisual.oi.PH}
                          onChange={(e) => handleMetricChange("agudezaVisual", "oi", "PH", e.target.value)}
                          placeholder="Ej. 1-1"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.agudezaVisual.oi.VP}
                          onChange={(e) => handleMetricChange("agudezaVisual", "oi", "VP", e.target.value)}
                          placeholder="Ej. 9"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.agudezaVisual.oi.DP}
                          onChange={(e) => handleMetricChange("agudezaVisual", "oi", "DP", e.target.value)}
                          placeholder="Ej. 31"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* REFRACCION */}
            <div id="section-refraccion">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-l-4 border-emerald-500 pl-2 mb-4">Refracción (Examen Subjetivo)</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border border-slate-100 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
                      <th className="p-3 border-b border-slate-100">OJO</th>
                      <th className="p-3 border-b border-slate-100">ESFÉRICO (ESF)</th>
                      <th className="p-3 border-b border-slate-100">CILINDRO (CYL)</th>
                      <th className="p-3 border-b border-slate-100">EJE</th>
                      <th className="p-3 border-b border-slate-100">AV (Agudeza de Cierre)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="p-3 font-semibold text-xs text-emerald-600 bg-emerald-50/20">O.D. (Derecho)</td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.refraccion.od.ESF}
                          onChange={(e) => handleMetricChange("refraccion", "od", "ESF", e.target.value)}
                          placeholder="Ej. N"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.refraccion.od.CYL}
                          onChange={(e) => handleMetricChange("refraccion", "od", "CYL", e.target.value)}
                          placeholder="-0.75"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.refraccion.od.EJE}
                          onChange={(e) => handleMetricChange("refraccion", "od", "EJE", e.target.value)}
                          placeholder="165°"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.refraccion.od.AV}
                          onChange={(e) => handleMetricChange("refraccion", "od", "AV", e.target.value)}
                          placeholder="20/20"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="p-3 font-semibold text-xs text-emerald-600 bg-emerald-50/20">O.I. (Izquierdo)</td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.refraccion.oi.ESF}
                          onChange={(e) => handleMetricChange("refraccion", "oi", "ESF", e.target.value)}
                          placeholder="Ej. N"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.refraccion.oi.CYL}
                          onChange={(e) => handleMetricChange("refraccion", "oi", "CYL", e.target.value)}
                          placeholder="-0.50"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.refraccion.oi.EJE}
                          onChange={(e) => handleMetricChange("refraccion", "oi", "EJE", e.target.value)}
                          placeholder="15°"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.refraccion.oi.AV}
                          onChange={(e) => handleMetricChange("refraccion", "oi", "AV", e.target.value)}
                          placeholder="20/20"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* RX FINAL */}
            <div id="section-rx-final">
              <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-l-4 border-rose-500 pl-2 mb-4">Rx Final (Fórmula Definitiva para Gafas)</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse border border-slate-100 rounded-xl overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
                      <th className="p-3 border-b border-slate-100">OJO</th>
                      <th className="p-3 border-b border-slate-100">ESF</th>
                      <th className="p-3 border-b border-slate-100">CYL</th>
                      <th className="p-3 border-b border-slate-100">EJE</th>
                      <th className="p-3 border-b border-slate-100">DP (Distancia Pupilar)</th>
                      <th className="p-3 border-b border-slate-100">ALTURA</th>
                      <th className="p-3 border-b border-slate-100">ADD (Adición)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-100">
                      <td className="p-3 font-semibold text-xs text-rose-600 bg-rose-50/20">O.D. (Derecho)</td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.od.ESF}
                          onChange={(e) => handleMetricChange("rxFinal", "od", "ESF", e.target.value)}
                          placeholder="Ej. N"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.od.CYL}
                          onChange={(e) => handleMetricChange("rxFinal", "od", "CYL", e.target.value)}
                          placeholder="-0.75"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.od.EJE}
                          onChange={(e) => handleMetricChange("rxFinal", "od", "EJE", e.target.value)}
                          placeholder="165°"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.od.DP}
                          onChange={(e) => handleMetricChange("rxFinal", "od", "DP", e.target.value)}
                          placeholder="30"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.od.Altura}
                          onChange={(e) => handleMetricChange("rxFinal", "od", "Altura", e.target.value)}
                          placeholder="--"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.od.ADD}
                          onChange={(e) => handleMetricChange("rxFinal", "od", "ADD", e.target.value)}
                          placeholder="--"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                    </tr>
                    <tr className="border-b border-slate-100">
                      <td className="p-3 font-semibold text-xs text-rose-600 bg-rose-50/20">O.I. (Izquierdo)</td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.oi.ESF}
                          onChange={(e) => handleMetricChange("rxFinal", "oi", "ESF", e.target.value)}
                          placeholder="Ej. N"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.oi.CYL}
                          onChange={(e) => handleMetricChange("rxFinal", "oi", "CYL", e.target.value)}
                          placeholder="-0.50"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.oi.EJE}
                          onChange={(e) => handleMetricChange("rxFinal", "oi", "EJE", e.target.value)}
                          placeholder="15°"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.oi.DP}
                          onChange={(e) => handleMetricChange("rxFinal", "oi", "DP", e.target.value)}
                          placeholder="31"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.oi.Altura}
                          onChange={(e) => handleMetricChange("rxFinal", "oi", "Altura", e.target.value)}
                          placeholder="--"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                      <td className="p-2">
                        <input
                          type="text"
                          value={formData.metrics.rxFinal.oi.ADD}
                          onChange={(e) => handleMetricChange("rxFinal", "oi", "ADD", e.target.value)}
                          placeholder="--"
                          className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-lg text-center"
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DIAGNOSIS & BILLING */}
        {activeTab === "diagnosis" && (
          <div className="space-y-6">
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-l-4 border-teal-500 pl-2">Análisis de la Consulta</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Diagnóstico Clínico</label>
                <textarea
                  name="diagnostico"
                  value={formData.diagnostico}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Ej. Astigmatismo Miópico Bajo en ambos ojos con adaptación al lente perfecta..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                ></textarea>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Recomendaciones Ópticas</label>
                <textarea
                  name="recomendacion"
                  value={formData.recomendacion}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Ej. Protección filtro azul por uso de pantallas constante, limpieza del lente con microfibra..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                ></textarea>
              </div>
            </div>

            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-l-4 border-teal-500 pl-2 pt-4">Facturación y Óptica</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Armazón / Montura</label>
                <input
                  type="text"
                  name="armazon"
                  value={formData.armazon}
                  onChange={handleChange}
                  placeholder="Ej. Acetato Flex Rosado"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Convenio / Descuento</label>
                <input
                  type="text"
                  name="convenio"
                  value={formData.convenio}
                  onChange={handleChange}
                  placeholder="Ej. Óptica Zoe Escolar"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Costo Total ($)</label>
                <input
                  type="text"
                  name="total"
                  value={formData.total}
                  onChange={handleChange}
                  placeholder="Ej. 85.00"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-35">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Crédito ($)</label>
                  <input
                    type="text"
                    name="credito"
                    value={formData.credito}
                    onChange={handleChange}
                    placeholder="Ej. 45.00"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Meses Plazo</label>
                  <input
                    type="text"
                    name="meses"
                    value={formData.meses}
                    onChange={handleChange}
                    placeholder="3"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-teal-500/20 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Form Footer */}
      <div className="bg-slate-50 border-t border-slate-100 p-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 text-sm bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="px-6 py-2.5 text-sm bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all flex items-center gap-1.5 cursor-pointer font-bold shadow-md"
        >
          <Save className="h-4 w-4" />
          Guardar Historia
        </button>
      </div>
    </form>
  );
}
