import { ClinicalRecord } from "../types";
import { Users, FileText, Glasses, TrendingUp } from "lucide-react";

interface DashboardStatsProps {
  records: ClinicalRecord[];
}

export default function DashboardStats({ records }: DashboardStatsProps) {
  const totalPatients = records.length;
  const pendingLenses = records.filter((r) => r.estado === "Pendiente por Lentes").length;
  const completingRecords = records.filter((r) => r.estado === "Completado").length;

  const totalRevenue = records.reduce((acc, r) => acc + (parseFloat(r.total) || 0), 0);

  return (
    <div id="stats-container" className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {/* Total Patients */}
      <div id="stat-card-patients" className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs hover:shadow-md transition-all duration-300 group">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Pacientes Registrados</p>
            <h3 className="text-3xl font-bold font-sans text-slate-850 mt-2">{totalPatients}</h3>
          </div>
          <div className="p-3 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition-colors duration-300">
            <Users className="h-6 w-6 text-emerald-600" />
          </div>
        </div>
        <div className="mt-4 flex items-center text-xs text-slate-500">
          <span className="text-emerald-500 font-bold mr-1">↑ 100%</span>
          <span>Sincronizado Localmente</span>
        </div>
      </div>

      {/* Active Records */}
      <div id="stat-card-records" className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs hover:shadow-md transition-all duration-300 group">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Historias Clínicas</p>
            <h3 className="text-3xl font-bold font-sans text-slate-850 mt-2">{records.length}</h3>
          </div>
          <div className="p-3 bg-teal-50 rounded-xl group-hover:bg-teal-100 transition-colors duration-300">
            <FileText className="h-6 w-6 text-teal-600" />
          </div>
        </div>
        <div className="mt-4 flex items-center text-xs text-slate-500">
          <span className="text-teal-500 font-bold mr-1">Activo</span>
          <span>Búsqueda instantánea habilitada</span>
        </div>
      </div>

      {/* Pending Delivery */}
      <div id="stat-card-pending" className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs hover:shadow-md transition-all duration-300 group">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Lentes Pendientes</p>
            <h3 className="text-3xl font-bold font-sans text-slate-850 mt-2">{pendingLenses}</h3>
          </div>
          <div className="p-3 bg-indigo-50 rounded-xl group-hover:bg-indigo-100 transition-colors duration-300">
            <Glasses className="h-6 w-6 text-indigo-600" />
          </div>
        </div>
        <div className="mt-4 flex items-center text-xs text-slate-500">
          <span className="text-amber-500 font-medium mr-1">{pendingLenses > 0 ? "Requiere acción" : "Al día"}</span>
          <span>En taller óptico</span>
        </div>
      </div>

      {/* Revenue Tracker */}
      <div id="stat-card-revenue" className="bg-white rounded-2xl p-6 border border-slate-100 shadow-xs hover:shadow-md transition-all duration-300 group">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Facturación Óptica</p>
            <h3 className="text-3xl font-bold font-sans text-slate-850 mt-2">${totalRevenue.toFixed(2)}</h3>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-cyan-100 transition-colors duration-300">
            <TrendingUp className="h-6 w-6 text-cyan-600" />
          </div>
        </div>
        <div className="mt-4 flex items-center text-xs text-slate-500">
          <span className="text-emerald-500 font-bold mr-1">Recursos</span>
          <span>Suma total de convenios</span>
        </div>
      </div>
    </div>
  );
}
