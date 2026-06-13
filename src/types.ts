export interface EyeMetricsRow {
  ESF?: string;
  CYL?: string;
  EJE?: string;
  AVL?: string;
  AVC?: string;
  VL?: string;
  PH?: string;
  VP?: string;
  DP?: string;
  Altura?: string;
  ADD?: string;
  AV?: string;
}

export interface OptometryMetrics {
  lensometria: {
    od: EyeMetricsRow;
    oi: EyeMetricsRow;
  };
  agudezaVisual: {
    od: EyeMetricsRow;
    oi: EyeMetricsRow;
  };
  refraccion: {
    od: EyeMetricsRow;
    oi: EyeMetricsRow;
  };
  rxFinal: {
    od: EyeMetricsRow;
    oi: EyeMetricsRow;
  };
}

export interface ClinicalRecord {
  id: string;
  fecha: string;
  nombre: string;
  apellido: string;
  cedula: string;
  edad: string;
  celular: string;
  profesion: string;
  empresa: string;
  ag: string;
  ao: string;
  ucv: string;
  ul: "SI" | "NO" | "";
  ucl: boolean;
  motor: string;
  ishihara: string;
  metrics: OptometryMetrics;
  recomendacion: string;
  diagnostico: string;
  convenio: string;
  armazon: string;
  total: string;
  credito: string;
  meses: string;
  estado: "Completado" | "Pendiente por Lentes" | "En Revisión";
}
