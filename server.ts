/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazy initialization helper for Gemini
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API end-point for drafting automated email/reports with AI
  app.post("/api/generate-email", async (req, res) => {
    const { student, type, metrics, additionalDetails } = req.body;

    if (!student || !type) {
      return res.status(400).json({ error: "Faltan parámetros obligatorios: student y type." });
    }

    const client = getGeminiClient();

    const fallbackTemplates: Record<string, string> = {
      atraso: `Estimado(a) ${student.parentName},\n\nLe escribimos de manera respetuosa de parte de la Unidad Académica para informarle que su representado(a), ${student.name}, ha registrado reiterados atrasos esta semana ingresando entre 10 a 20 minutos tarde a la primera hora. Quisiéramos conversar para buscar alternativas y apoyarle en su llegada puntual.\n\nAtentamente,\nMSc. Andrés Carvajal\nPortal Académico`,
      falta: `Estimado(a) ${student.parentName},\n\nEs de suma importancia para nosotros informarle que el día de hoy, se registró una inasistencia injustificada de su representado(a), ${student.name}. Le solicitamos cordialmente comunicarse con secretaría para coordinar el justificativo correspondiente.\n\nAtentamente,\nMSc. Andrés Carvajal\nPortal Académico`,
      calificacion: `Estimado(a) ${student.parentName},\n\nEs un gusto saludarle. Por medio de la presente le compartimos el reporte de calificaciones trimestrales para ${student.name}. Ha demostrado buen desempeño general, sin embargo en ${metrics?.subject || "algunas materias"} sugerimos reforzar la entrega de talleres prácticos para asegurar la nota mínima.\n\nAtentamente,\nCoordinación Académica`,
      nee: `Estimado(a) ${student.parentName},\n\nEsperando que se encuentre muy bien, le escribimos para compartirle los avances positivos de ${student.name} dentro de su plan de adaptaciones pedagógicas personalizadas. Ha demostrado una excelente actitud y completado metas de lectura comprensiva.\n\nAtentamente,\nEquipo de Consejería Estudiantil (DECE)`
    };

    if (!client) {
      // Return beautiful fallback draft if API key is not active
      console.log("No Gemini API key available. Serving high-fidelity static draft template.");
      const text = fallbackTemplates[type] || `Estimado(a) ${student.parentName},\n\nLe enviamos este reporte escolar personalizado para ${student.name}. Consolidamos el avance académico en cada materia. Por favor revise el portal escolar.\n\nAtentamente,\nU.E. Académica`;
      return res.json({
        draft: text,
        usingFallback: true,
        message: "Redactado usando plantillas preestablecidas de alta fidelidad escolar."
      });
    }

    try {
      const prompt = `
        Eres un docente y psicopedagogo altamente profesional de un colegio lationamericano de alto prestigio. 
        Por favor redacta un correo para el padre de familia (${student.parentName}) del estudiante (${student.name}).
        Detalles del Estudiante:
        - Curso: ${student.grade}
        - Email del Estudiante: ${student.email}
        - Necesidades educativas especiales (NEE): ${student.needsSpecialAttention ? `Sí: ${student.specialNeedsDetail}` : 'No tiene'}
        
        Tipo de Correo que debes redactar: ${type.toUpperCase()}
        Métricas / Contexto actual del caso:
        ${JSON.stringify(metrics || {})}
        
        Detalles o notas adicionales ingresadas por el docente:
        "${additionalDetails || 'Ninguno'}"

        Instrucciones de Redacción:
        1. Utiliza un tono profesional, empático, constructivo, formal y respetuoso.
        2. No larping tecnológico: mantén un vocabulario simple y directo que un padre de familia real entienda con calidez.
        3. Enfatiza la alianza familia-escuela ("juntos podemos apoyar a su hijo/a").
        4. Haz mención explícita si el estudiante requiere medidas NEE o si se debe reforzar alguna materia técnica.
        5. Proporciona una recomendación pedagógica clara al final.
        6. Redacta enteramente en español formal (utiliza tú, usted o voseo formal según el estándar latinoamericano, preferiblemente 'usted').
        7. No uses variables vacías como "[Nombre del docente]"; firma como "Coordinación de Gestión Estudiantil y Equipo Docente".
      `;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });

      const draftText = response.text || fallbackTemplates[type];
      return res.json({
        draft: draftText,
        usingFallback: false,
        message: "Borrador de comunicación escolar redactado exitosamente con asistencia de IA."
      });
    } catch (err) {
      console.error("Gemini Generation Error:", err);
      const text = fallbackTemplates[type] || `Estimado(a) ${student.parentName},\n\nLe enviamos este reporte escolar personalizado para ${student.name}. Por favor revise el portal.\n\nAtentamente,\nU.E. Académica`;
      return res.json({
        draft: text,
        usingFallback: true,
        message: "No se pudo invocar la IA en este momento, se cargó el borrador institucional de respaldo."
      });
    }
  });

  // Path to persistent data store
  const DATA_STORE_PATH = path.join(process.cwd(), "school_data_db.json");

  // API end-point to retrieve persistent school data
  app.get("/api/db", (req, res) => {
    try {
      if (fs.existsSync(DATA_STORE_PATH)) {
        const raw = fs.readFileSync(DATA_STORE_PATH, "utf-8");
        return res.json(JSON.parse(raw));
      } else {
        // Return uninitialized status so the client can seed and save its initial state
        return res.json({ initialized: false });
      }
    } catch (err) {
      console.error("Error reading database:", err);
      return res.status(500).json({ error: "Error de lectura de la base de datos." });
    }
  });

  // API end-point to update/save school data
  app.post("/api/db", (req, res) => {
    try {
      const data = req.body;
      fs.writeFileSync(DATA_STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
      return res.json({ status: "success", message: "Base de datos actualizada con éxito en el servidor." });
    } catch (err) {
      console.error("Error writing database:", err);
      return res.status(500).json({ error: "Error de escritura en la base de datos." });
    }
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite Middleware.");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode.");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express dev server actively listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Critical server failure on startup:", error);
});
