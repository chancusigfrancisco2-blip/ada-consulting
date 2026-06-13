import { useState } from "react";
import { ClinicalRecord } from "../types";
import { Search, User2, Eye, Calendar, Sparkles, Filter, ShieldCheck, ChevronRight } from "lucide-react";

interface PatientListProps {
  records: ClinicalRecord[];
  onSelectRecord: (record: ClinicalRecord) => void;
  selectedRecordId?: string;
  onNewRecordClick: () => void;
}

export default function PatientList({ records, onSelectRecord, selectedRecordId, onNewRecordClick }: PatientListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<"Todos" | "Completado" | "Pendiente por Lentes" | "En Revisión">("Todos");

  const filteredRecords = records.filter((r) => {
    const matchesSearch =
      r.nombre.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.apellido.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.cedula.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter = selectedFilter === "Todos" || r.estado === selectedFilter;

    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: ClinicalRecord["estado"]) => {
    switch (status) {
      case "Completado":
        return <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">Completado</span>;
      case "Pendiente por Lentes":
        return <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-50 text-amber-700 border border-amber-100">Pendiente Lente</span>;
      case "En Revisión":
        return <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">En Revisión</span>;
      default:
        return null;
    }
  };

  return (
    <div id="patient-directory" className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full min-h-[500px]">
      {/* Title & Filters */}
      <div className="p-6 border-b border-rose-50/50 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h4 className="text-lg font-bold text-slate-800">Directorio de Pacientes</h4>
            <p className="text-xs text-slate-400 mt-0.5">Historias Clínicas Óptica Zoe</p>
          </div>
          <button
            onClick={onNewRecordClick}
            className="px-3.5 py-2 text-xs bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            + Nueva Historia
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, apellido o cédula..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-slate-700 text-sm bg-slate-50 border border-slate-100 hover:border-slate-200 focus:outline-hidden focus:bg-white focus:ring-2 focus:ring-teal-500/10 focus:border-teal-400/80 rounded-xl transition-all"
          />
        </div>

        {/* Filters pills */}
        <div className="flex flex-wrap gap-1.5">
          {(["Todos", "Completado", "Pendiente por Lentes", "En Revisión"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setSelectedFilter(filter)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                selectedFilter === filter
                  ? "bg-slate-900 border-slate-950 text-white shadow-xs"
                  : "bg-slate-50 hover:bg-slate-100 border-slate-100 text-slate-500 hover:text-slate-800"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Patient rows list */}
      <div className="divide-y divide-slate-100 overflow-y-auto max-h-[550px]" id="patient-rows-container">
        {filteredRecords.length > 0 ? (
          filteredRecords.map((r) => {
            const isSelected = r.id === selectedRecordId;
            return (
              <div
                key={r.id}
                id={`patient-row-${r.id}`}
                onClick={() => onSelectRecord(r)}
                className={`p-5 flex items-center justify-between cursor-pointer transition-all ${
                  isSelected
                    ? "bg-teal-50/40 border-l-4 border-teal-600 pl-4"
                    : "hover:bg-slate-50 border-l-4 border-transparent pl-4"
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center font-bold text-sm ${
                    isSelected ? "bg-teal-600 text-white" : "bg-slate-50 text-slate-600 border border-slate-100"
                  }`}>
                    {r.nombre.substring(0, 1)}{r.apellido.substring(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <h5 className="text-sm font-bold text-slate-800 truncate">{r.nombre} {r.apellido}</h5>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] text-slate-400 font-mono">Cédula: {r.cedula || "N/A"}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-[10px] text-slate-400">{r.edad}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  {getStatusBadge(r.estado)}
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-slate-400" />
                    {r.fecha}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="p-8 text-center" id="empty-state">
            <User2 className="mx-auto h-12 w-12 text-slate-300 mb-2" />
            <p className="text-sm font-bold text-slate-500">No se encontraron pacientes</p>
            <p className="text-xs text-slate-400 mt-1">Refina tu búsqueda o agrega una nueva historia.</p>
          </div>
        )}
      </div>
    </div>
  );
}
