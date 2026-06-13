import { ClinicalRecord } from "../types";

// Generate clean, readable formatted text file representation of the record
export function generateClinicalRecordReportText(record: ClinicalRecord): string {
  const divider = "=======================================================================";
  const subDivider = "-----------------------------------------------------------------------";

  return `${divider}
              HISTORIA CLÍNICA OFTALMOLÓGICA - ÓPTICA ZOE
${divider}

[DATOS DEL PACIENTE]
Fecha de Consulta : ${record.fecha}
ID de Registro    : ${record.id}
Nombre Completo   : ${record.nombre} ${record.apellido}
Cédula de Ident.  : ${record.cedula || "N/A"}
Edad              : ${record.edad || "N/A"}
Celular           : ${record.celular || "N/A"}
Profesión         : ${record.profesion || "N/A"}
Empresa/Colegio   : ${record.empresa || "Familiar"}

${subDivider}
[ANTECEDENTES Y EXAMEN CLÍNICO]
Antecedentes Generales (AG): ${record.ag || "Ninguno"}
Antecedentes Oculares  (AO): ${record.ao || "Normal"}
Uso de Lentes Corr.    (UL): ${record.ul || "NO"}
Lentes de Contacto    (UCL): ${record.ucl ? "SÍ, USA" : "NO USA"}
Prueba Motor Ocular        : ${record.motor || "O.S.M."}
Prueba Ishihara (Color)    : ${record.ishihara || "Normal (24 Placas)"}
Último Examen Visual (UCV) : ${record.ucv || "Ninguno"}

${subDivider}
[PARÁMETROS DE OPTOMETRÍA Y REFRACCIÓN]

1. AGUDEZA VISUAL (AV)
   Ojo | VL         | PH         | VP         
   ----+------------+------------+------------
   OD  | ${record.metrics.agudezaVisual.od.VL || "--"}     | ${record.metrics.agudezaVisual.od.PH || "--"}     | ${record.metrics.agudezaVisual.od.VP || "--"}     
   OI  | ${record.metrics.agudezaVisual.oi.VL || "--"}     | ${record.metrics.agudezaVisual.oi.PH || "--"}     | ${record.metrics.agudezaVisual.oi.VP || "--"}     

2. REFRACCIÓN (SUBJETIVA)
   Ojo | ESF        | CYL        | EJE        | AV Corregida
   ----+------------+------------+------------+-------------
   OD  | ${record.metrics.refraccion.od.ESF || "--"}     | ${record.metrics.refraccion.od.CYL || "--"}     | ${record.metrics.refraccion.od.EJE || "--"}     | ${record.metrics.refraccion.od.AV || "--"}
   OI  | ${record.metrics.refraccion.oi.ESF || "--"}     | ${record.metrics.refraccion.oi.CYL || "--"}     | ${record.metrics.refraccion.oi.EJE || "--"}     | ${record.metrics.refraccion.oi.AV || "--"}

3. LENSOMETRÍA (GAFAS ANTERIORES)
   Ojo | ESF        | CYL        | EJE        | AVL   | AVC  
   ----+------------+------------+------------+-------+-------
   OD  | ${record.metrics.lensometria.od.ESF || "--"}     | ${record.metrics.lensometria.od.CYL || "--"}     | ${record.metrics.lensometria.od.EJE || "--"}     | ${record.metrics.lensometria.od.AVL || "--"} | ${record.metrics.lensometria.od.AVC || "--"}
   OI  | ${record.metrics.lensometria.oi.ESF || "--"}     | ${record.metrics.lensometria.oi.CYL || "--"}     | ${record.metrics.lensometria.oi.EJE || "--"}     | ${record.metrics.lensometria.oi.AVL || "--"} | ${record.metrics.lensometria.oi.AVC || "--"}

4. FÓRMULA PRESCRITA (Rx FINAL) - DEFINITIVA
   Ojo | ESF        | CYL        | EJE        | DP    | ADD   
   ----+------------+------------+------------+-------+-------
   OD  | ${record.metrics.rxFinal.od.ESF || "N"}     | ${record.metrics.rxFinal.od.CYL || "0.00"}     | ${record.metrics.rxFinal.od.EJE || "0°"}     | ${record.metrics.rxFinal.od.DP || "--"} | ${record.metrics.rxFinal.od.ADD || "--"}
   OI  | ${record.metrics.rxFinal.oi.ESF || "N"}     | ${record.metrics.rxFinal.oi.CYL || "0.00"}     | ${record.metrics.rxFinal.oi.EJE || "0°"}     | ${record.metrics.rxFinal.oi.DP || "--"} | ${record.metrics.rxFinal.oi.ADD || "--"}

${subDivider}
[OBSERVACIONES MÉDICAS Y DIAGNÓSTICO]
Diagnóstico Clínico : ${record.diagnostico || "No registrado."}
Recomendaciones     : ${record.recomendacion || "Uso permanente de lentes."}

${subDivider}
[FINANCIAMIENTO Y TALLER]
Armazón Elegido     : ${record.armazon || "No requiere frame nuevo"}
Convenio Clínico    : ${record.convenio || "Ninguno"}
Crédito Concedido   : ${record.credito && parseFloat(record.credito) > 0 ? `$${record.credito} (a ${record.meses || "3"} meses)` : "Sin crédito (Contado)"}
Monto Transaccional : $${record.total || "0.00"}
Estado actual       : ${record.estado}

${divider}
  Óptica Zoe - Control de Historias Clínicas - DoctorPad Sistema Integrado
${divider}
`;
}

// Find or Create the designated Folder "Óptica Zoe - Historias Clínicas"
async function getOrCreateFolder(accessToken: string): Promise<string> {
  const folderName = "Óptica Zoe - Historias Clínicas";
  
  // 1. Search for folder
  const query = encodeURIComponent(`name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
  const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=files(id)`;
  
  try {
    const searchRes = await fetch(searchUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!searchRes.ok) {
      throw new Error(`Error en búsqueda de carpeta en Drive: ${searchRes.statusText}`);
    }

    const searchData = await searchRes.json();
    if (searchData.files && searchData.files.length > 0) {
      return searchData.files[0].id;
    }

    // 2. Create the folder since it didn't exist
    const createUrl = "https://www.googleapis.com/drive/v3/files";
    const createRes = await fetch(createUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: folderName,
        mimeType: "application/vnd.google-apps.folder",
      }),
    });

    if (!createRes.ok) {
      throw new Error(`Error al crear carpeta en Drive: ${createRes.statusText}`);
    }

    const createData = await createRes.json();
    return createData.id;
  } catch (error) {
    console.error("Error en getOrCreateFolder:", error);
    throw error;
  }
}

// Upload/Update clinical history file on Google Drive
export async function uploadRecordToDrive(record: ClinicalRecord, accessToken: string): Promise<string> {
  try {
    // 1. Get or create target directory
    const folderId = await getOrCreateFolder(accessToken);
    
    const fileName = `${record.nombre}_${record.apellido}_historia_clinica_${record.fecha.replace(/\//g, "-")}.txt`;
    const reportText = generateClinicalRecordReportText(record);

    // Check if file already exists in folder or update
    const fileQuery = encodeURIComponent(`name='${fileName}' and '${folderId}' in parents and trashed=false`);
    const fileSearchUrl = `https://www.googleapis.com/drive/v3/files?q=${fileQuery}&fields=files(id)`;
    
    const fileSearchRes = await fetch(fileSearchUrl, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    
    let existingFileId: string | null = null;
    if (fileSearchRes.ok) {
      const fileSearchData = await fileSearchRes.json();
      if (fileSearchData.files && fileSearchData.files.length > 0) {
        existingFileId = fileSearchData.files[0].id;
      }
    }

    const boundary = "zoe_optical_history_boundary";
    const delimiter = `\r\n--${boundary}\r\n`;
    const close_delim = `\r\n--${boundary}--`;

    if (existingFileId) {
      // 2a. Update both file metadata and content using multipart upload
      const metadata = {
        name: fileName,
        mimeType: "text/plain",
      };

      const multipartRequestBody =
        delimiter +
        "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
        JSON.stringify(metadata) +
        delimiter +
        "Content-Type: text/plain; charset=UTF-8\r\n\r\n" +
        reportText +
        close_delim;

      // Updating in Google Drive uses PATCH with uploadType=multipart
      const res = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=multipart`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": `multipart/related; boundary=${boundary}`,
        },
        body: multipartRequestBody,
      });

      if (!res.ok) {
        throw new Error(`Error de actualización en Drive: ${res.statusText}`);
      }

      const data = await res.json();
      return data.id || existingFileId;
    } else {
      // 2b. Create new file with parents specified
      const metadata = {
        name: fileName,
        mimeType: "text/plain",
        parents: [folderId],
      };

      const multipartRequestBody =
        delimiter +
        "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
        JSON.stringify(metadata) +
        delimiter +
        "Content-Type: text/plain; charset=UTF-8\r\n\r\n" +
        reportText +
        close_delim;

      const res = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": `multipart/related; boundary=${boundary}`,
        },
        body: multipartRequestBody,
      });

      if (!res.ok) {
        throw new Error(`Error de creación en Drive: ${res.statusText}`);
      }

      const data = await res.json();
      return data.id;
    }
  } catch (error) {
    console.error("Error uploading clinical record to Google Drive:", error);
    throw error;
  }
}
