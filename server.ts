import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Helper to sanitize base64 strings
function parseBase64Image(dataUrl: string) {
  const matches = dataUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
  if (matches && matches.length === 3) {
    return {
      mimeType: matches[1],
      data: matches[2],
    };
  }
  // Fallback to assume it's just raw base64 or custom format
  return {
    mimeType: "image/jpeg",
    data: dataUrl.replace(/^data:image\/\w+;base64,/, ""),
  };
}

let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required to read clinical sheets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API endpoint to analyze handwritten clinical sheet
app.post("/api/ocr", async (req, res): Promise<any> => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "No image provided (imageBase64 is required)" });
    }

    const { mimeType, data } = parseBase64Image(imageBase64);
    const ai = getGeminiClient();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: data,
          },
        },
        "Analiza detalladamente esta imagen de una historia clínica oftalmológica u optométrica. Extrae los datos manuscritos que se muestran correspondientes al formato. Si hay casilleros vacíos o no legibles, deja el valor como cadena vacía. Si un casillero está marcado con un check o una equis (por ejemplo, UL / UCL), interpreta la marcas correctamente. Por favor responde única y estrictamente en el formato JSON especificado.",
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            apellido: { type: Type.STRING, description: "Apellido del paciente manuscrito (ej. Guerrero)" },
            nombre: { type: Type.STRING, description: "Nombre del paciente manuscrito (ej. Dayana)" },
            cedula: { type: Type.STRING, description: "Número de cédula manuscrito si se encuentra" },
            edad: { type: Type.STRING, description: "Edad en años manuscrita (ej. 14 años)" },
            celular: { type: Type.STRING, description: "Celular manuscrito si hay" },
            profesion: { type: Type.STRING, description: "Profesión manuscrita si hay" },
            empresa: { type: Type.STRING, description: "Empresa manuscrita si hay" },
            fecha: { type: Type.STRING, description: "Fecha de consulta manuscrita si hay" },
            ag: { type: Type.STRING },
            ao: { type: Type.STRING },
            ucv: { type: Type.STRING },
            ul: { type: Type.STRING, description: "SI o NO basado en la marca en 'UL (SI o NO)'" },
            ucl: { type: Type.BOOLEAN, description: "true o false basado en si tiene check o marca en UCL" },
            motor: { type: Type.STRING },
            ishihara: { type: Type.STRING },
            metrics: {
              type: Type.OBJECT,
              properties: {
                lensometria: {
                  type: Type.OBJECT,
                  properties: {
                    od: {
                      type: Type.OBJECT,
                      properties: {
                        ESF: { type: Type.STRING },
                        CYL: { type: Type.STRING },
                        EJE: { type: Type.STRING },
                        AVL: { type: Type.STRING },
                        AVC: { type: Type.STRING }
                      }
                    },
                    oi: {
                      type: Type.OBJECT,
                      properties: {
                        ESF: { type: Type.STRING },
                        CYL: { type: Type.STRING },
                        EJE: { type: Type.STRING },
                        AVL: { type: Type.STRING },
                        AVC: { type: Type.STRING }
                      }
                    }
                  }
                },
                agudezaVisual: {
                  type: Type.OBJECT,
                  properties: {
                    od: {
                      type: Type.OBJECT,
                      properties: {
                        VL: { type: Type.STRING, description: "Por ejemplo '20/30'" },
                        PH: { type: Type.STRING, description: "Por ejemplo '3' o '20'" },
                        VP: { type: Type.STRING },
                        DP: { type: Type.STRING }
                      }
                    },
                    oi: {
                      type: Type.OBJECT,
                      properties: {
                        VL: { type: Type.STRING, description: "Por ejemplo '20/30' o '20/40'" },
                        PH: { type: Type.STRING, description: "Por ejemplo '1-1' o '9'" },
                        VP: { type: Type.STRING },
                        DP: { type: Type.STRING }
                      }
                    }
                  }
                },
                refraccion: {
                  type: Type.OBJECT,
                  properties: {
                    od: {
                      type: Type.OBJECT,
                      properties: {
                        ESF: { type: Type.STRING },
                        CYL: { type: Type.STRING },
                        EJE: { type: Type.STRING },
                        AV: { type: Type.STRING }
                      }
                    },
                    oi: {
                      type: Type.OBJECT,
                      properties: {
                        ESF: { type: Type.STRING },
                        CYL: { type: Type.STRING },
                        EJE: { type: Type.STRING },
                        AV: { type: Type.STRING }
                      }
                    }
                  }
                },
                rxFinal: {
                  type: Type.OBJECT,
                  properties: {
                    od: {
                      type: Type.OBJECT,
                      properties: {
                        ESF: { type: Type.STRING },
                        CYL: { type: Type.STRING },
                        EJE: { type: Type.STRING },
                        DP: { type: Type.STRING },
                        Altura: { type: Type.STRING },
                        ADD: { type: Type.STRING }
                      }
                    },
                    oi: {
                      type: Type.OBJECT,
                      properties: {
                        ESF: { type: Type.STRING },
                        CYL: { type: Type.STRING },
                        EJE: { type: Type.STRING },
                        DP: { type: Type.STRING },
                        Altura: { type: Type.STRING },
                        ADD: { type: Type.STRING }
                      }
                    }
                  }
                }
              }
            },
            recomendacion: { type: Type.STRING },
            diagnostico: { type: Type.STRING },
            convenio: { type: Type.STRING },
            armazon: { type: Type.STRING },
            total: { type: Type.STRING },
            credito: { type: Type.STRING },
            meses: { type: Type.STRING }
          },
          required: ["apellido", "nombre"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error("Error processing clinical record image:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// Vite/Static asset integration
async function setupViteAndStatic() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Express in development mode with Vite HMR integration...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Setting up Express in production mode serving static files...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server is successfully running at http://0.0.0.0:${PORT}`);
  });
}

setupViteAndStatic();
