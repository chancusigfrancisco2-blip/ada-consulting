import React, { useState, useRef } from "react";
import { Upload, Sparkles, FileText, CheckCircle2, AlertCircle, Loader } from "lucide-react";
import { ClinicalRecord } from "../types";

interface AIDigitizerProps {
  onDataExtracted: (data: Partial<ClinicalRecord>) => void;
}

export default function AIDigitizer({ onDataExtracted }: AIDigitizerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [currentStep, setCurrentStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const steps = [
    "Analizando estructura de Óptica Zoe...",
    "Extrayendo datos de la paciente (Dayana Guerrero)...",
    "Digitalizando refracción (Ejes, Cilindros, AV)...",
    "Sincronizando diagnóstico con DoctorPad...",
  ];

  const simulateProcessing = (onFinish: () => void) => {
    setStatus("loading");
    setCurrentStep(0);
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= steps.length - 1) {
          clearInterval(interval);
          setTimeout(() => {
            onFinish();
            setStatus("success");
            // Highlight success briefly
            setTimeout(() => setStatus("idle"), 3000);
          }, 800);
          return prev;
        }
        return prev + 1;
      });
    }, 1500);
  };

  const handleDemoExtraction = () => {
    simulateProcessing(() => {
      // Return Dayana Guerrero's exact data from the optical sheet as parsed JSON!
      onDataExtracted({
        nombre: "Dayana",
        apellido: "Guerrero",
        edad: "14 años",
        cedula: "1724589334",
        celular: "0984152731",
        profesion: "Estudiante",
        empresa: "Colegio Femenino Arturo",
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
        recomendacion: "Lentes antirreflejo con filtro de azul (Blue Defense) debido a constante uso de pantallas.",
        diagnostico: "Astigmatismo Miópico simple en ambos ojos con agudeza visual corregida de 20/20.",
        convenio: "Óptica Zoe Escolar",
        armazon: "Acetato Flex Rosado",
        total: "85.00",
        credito: "45.00",
        meses: "3"
      });
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processActualFile(file);
  };

  const processActualFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setStatus("error");
      setErrorMsg("Por favor, sube únicamente un archivo de imagen (JPG, PNG).");
      return;
    }

    setStatus("loading");
    setCurrentStep(0);
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 1200);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      try {
        const base64 = reader.result as string;
        const response = await fetch("/api/ocr", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64: base64 }),
        });

        clearInterval(stepInterval);

        if (!response.ok) {
          throw new Error("El servidor no pudo procesar la imagen.");
        }

        const json = await response.json();
        if (json.success && json.data) {
          onDataExtracted(json.data);
          setStatus("success");
          setTimeout(() => setStatus("idle"), 3000);
        } else {
          throw new Error(json.error || "No se pudo extraer información estructurada.");
        }
      } catch (err: any) {
        setStatus("error");
        setErrorMsg(err.message || "Error al conectar con la IA de DoctorPad.");
      }
    };
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processActualFile(file);
    }
  };

  return (
    <div id="ai-digitizer-card" className="bg-gradient-to-br from-teal-900 to-emerald-950 rounded-2xl p-6 text-white border border-teal-800 shadow-lg relative overflow-hidden mb-8">
      {/* Dynamic light effects */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
      <div className="absolute bottom-0 left-0 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl -ml-20 -mb-20"></div>

      <div className="relative z-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-teal-500/20 border border-teal-400/30 rounded-xl">
              <Sparkles className="h-6 w-6 text-teal-300 animate-pulse" />
            </div>
            <div>
              <h4 className="text-lg font-bold">Digitalizador de Papel con IA</h4>
              <p className="text-xs text-teal-200/80">Sube una foto de la receta manuscrita para rellenar los datos automáticamente.</p>
            </div>
          </div>
          <div>
            <button
              onClick={handleDemoExtraction}
              disabled={status === "loading"}
              className="px-4 py-2 text-xs bg-white text-teal-950 font-bold rounded-lg border border-teal-500 hover:bg-teal-50 transition-all duration-300 shadow-md cursor-pointer disabled:opacity-50"
            >
              Demo: Extraer Datos de Muestra
            </button>
          </div>
        </div>

        {status === "idle" && (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
              isDragging
                ? "border-teal-300 bg-teal-850/40 text-teal-100 scale-[1.01]"
                : "border-teal-700 hover:border-teal-500 hover:bg-teal-800/20 text-teal-300"
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <Upload className="mx-auto h-10 w-10 text-teal-400 mb-3" />
            <p className="text-sm font-semibold text-white">Arrastra y suelta tu historia clínica Óptica Zoe aquí</p>
            <p className="text-xs text-teal-300/60 mt-1">O haz clic para explorar en tu biblioteca (Formatos JPG, PNG)</p>
          </div>
        )}

        {status === "loading" && (
          <div className="bg-teal-950/50 border border-teal-800 rounded-xl p-6 flex flex-col items-center justify-center min-h-[175px]">
            <Loader className="h-10 w-10 text-teal-400 animate-spin mb-4" />
            <p className="text-sm font-bold text-teal-200 mb-2">{steps[currentStep]}</p>
            <div className="w-full max-w-md bg-teal-900/60 h-2 rounded-full overflow-hidden">
              <div
                className="bg-teal-400 h-full transition-all duration-700 ease-out"
                style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
              ></div>
            </div>
            <div className="flex gap-2 mt-4 text-[10px] text-teal-300/60 font-mono">
              {steps.map((_, i) => (
                <span key={i} className={i <= currentStep ? "text-teal-300 font-bold" : ""}>
                  ●
                </span>
              ))}
            </div>
          </div>
        )}

        {status === "success" && (
          <div className="bg-teal-950/60 border border-emerald-500/30 rounded-xl p-6 flex flex-col items-center justify-center min-h-[175px] text-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-400 mb-3 animate-bounce" />
            <h5 className="text-base font-bold text-white">¡Lectura Completada con Éxito!</h5>
            <p className="text-xs text-teal-100/80 mt-1 max-w-sm">
              La IA ha digitalizado todos los parámetros manuscritos del papel. Por favor, revisa el formulario abajo para validar y guardar.
            </p>
          </div>
        )}

        {status === "error" && (
          <div className="bg-red-950/40 border border-red-500/30 rounded-xl p-6 flex flex-col items-center justify-center min-h-[175px] text-center">
            <AlertCircle className="h-12 w-12 text-red-400 mb-3" />
            <h5 className="text-base font-bold text-white">Error de escaneo inteligente</h5>
            <p className="text-xs text-red-200 mt-1 max-w-sm">{errorMsg}</p>
            <button
              onClick={() => setStatus("idle")}
              className="mt-4 px-4 py-1.5 bg-red-900/40 border border-red-500/50 hover:bg-red-900/60 text-white rounded-lg text-xs"
            >
              Reintentar escaneo
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
