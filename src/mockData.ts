import { ClinicalRecord } from "./types";

export const INITIAL_CLINICAL_RECORDS: ClinicalRecord[] = [
  {
    id: "rec-001",
    fecha: "2026-06-12",
    nombre: "Dayana",
    apellido: "Guerrero",
    cedula: "1724589334",
    edad: "14 años",
    celular: "0984152731",
    profesion: "Estudiante",
    empresa: "Colegio Femenino Arturo",
    ag: "Ninguna",
    ao: "TR",
    ucv: "lano",
    ul: "SI",
    ucl: true,
    motor: "O.S.M.",
    ishihara: "Normal",
    metrics: {
      lensometria: {
        od: { ESF: "", CYL: "", EJE: "", AVL: "", AVC: "" },
        oi: { ESF: "", CYL: "", EJE: "", AVL: "", AVC: "" }
      },
      agudezaVisual: {
        od: { VL: "20/30", PH: "3", VP: "", DP: "" },
        oi: { VL: "20/30", PH: "1-1", VP: "", DP: "" }
      },
      refraccion: {
        od: { ESF: "N", CYL: "-0.75", EJE: "165°", AV: "20/20" },
        oi: { ESF: "N", CYL: "-0.50", EJE: "15°", AV: "20/20" }
      },
      rxFinal: {
        od: { ESF: "N", CYL: "-0.75", EJE: "165°", DP: "30", Altura: "", ADD: "" },
        oi: { ESF: "N", CYL: "-0.50", EJE: "15°", DP: "31", Altura: "", ADD: "" }
      }
    },
    recomendacion: "Lentes antirreflejo con filtro de luz azul (Blue Defense) debido a constante uso de pantallas y estudio.",
    diagnostico: "Astigmatismo Miópico bajo en ambos ojos con agudeza corregida de 20/20.",
    convenio: "Óptica Zoe Escolar",
    armazon: "Acetato Flex Rosado",
    total: "85.00",
    credito: "45.00",
    meses: "3",
    estado: "Completado"
  },
  {
    id: "rec-002",
    fecha: "2026-06-10",
    nombre: "Carlos",
    apellido: "Mendoza",
    cedula: "1709241512",
    edad: "45 años",
    celular: "0993812744",
    profesion: "Ingeniero de Sistemas",
    empresa: "TechSoluciones S.A.",
    ag: "Miopía leve previa",
    ao: "Normal",
    ucv: "No refiere",
    ul: "NO",
    ucl: false,
    motor: "Normal",
    ishihara: "Normal",
    metrics: {
      lensometria: {
        od: { ESF: "-1.25", CYL: "", EJE: "", AVL: "20/50", AVC: "20/20" },
        oi: { ESF: "-1.00", CYL: "-0.50", EJE: "90°", AVL: "20/40", AVC: "20/20" }
      },
      agudezaVisual: {
        od: { VL: "20/50", PH: "20/20", VP: "0.75", DP: "32" },
        oi: { VL: "20/40", PH: "20/20", VP: "0.75", DP: "31" }
      },
      refraccion: {
        od: { ESF: "-1.50", CYL: "", EJE: "", AV: "20/20" },
        oi: { ESF: "-1.25", CYL: "-0.75", EJE: "95°", AV: "20/20" }
      },
      rxFinal: {
        od: { ESF: "-1.50", CYL: "", EJE: "", DP: "32", Altura: "18", ADD: "+1.25" },
        oi: { ESF: "-1.25", CYL: "-0.75", EJE: "95°", DP: "31", Altura: "18", ADD: "+1.25" }
      }
    },
    recomendacion: "Lentes multifocales progresivos con tratamiento antirreflejo premium para fatiga visual ocupacional.",
    diagnostico: "Miopía y Astigmatismo con Presbicia incipiente.",
    convenio: "Seguro Corporativo TechSol",
    armazon: "Titanio Al Aire Negro",
    total: "210.00",
    credito: "0",
    meses: "0",
    estado: "Pendiente por Lentes"
  },
  {
    id: "rec-003",
    fecha: "2026-06-05",
    nombre: "Martha",
    apellido: "Cevallos",
    cedula: "1812841571",
    edad: "62 años",
    celular: "0981155990",
    profesion: "Jubilada",
    empresa: "Ninguna",
    ag: "Presbicia avanzada",
    ao: "Normal",
    ucv: "Regular",
    ul: "SI",
    ucl: true,
    motor: "Normal",
    ishihara: "Normal",
    metrics: {
      lensometria: {
        od: { ESF: "+1.50", CYL: "-0.25", EJE: "45°", AVL: "", AVC: "" },
        oi: { ESF: "+1.25", CYL: "", EJE: "", AVL: "", AVC: "" }
      },
      agudezaVisual: {
        od: { VL: "20/40", PH: "20/30", VP: "1.50", DP: "29" },
        oi: { VL: "20/40", PH: "20/30", VP: "1.50", DP: "30" }
      },
      refraccion: {
        od: { ESF: "+1.75", CYL: "-0.50", EJE: "50°", AV: "20/25" },
        oi: { ESF: "+1.50", CYL: "-0.25", EJE: "120°", AV: "20/25" }
      },
      rxFinal: {
        od: { ESF: "+1.75", CYL: "-0.50", EJE: "50°", DP: "29.5", Altura: "", ADD: "+2.50" },
        oi: { ESF: "+1.50", CYL: "-0.25", EJE: "120°", DP: "30.5", Altura: "", ADD: "+2.50" }
      }
    },
    recomendacion: "Lentes ocupacionales de visión intermedia y de lectura con filtro UV400.",
    diagnostico: "Presbicia senil avanzada y Astigmatismo hipermetrópico leve.",
    convenio: "Ninguno",
    armazon: "Pasta Cateye Carey",
    total: "145.00",
    credito: "145.00",
    meses: "6",
    estado: "En Revisión"
  }
];
