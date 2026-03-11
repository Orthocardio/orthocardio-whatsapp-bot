import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

async function testNuevaLibreria() {
    try {
        console.log("Probando la nueva librería y modelo gemini-3-flash-preview...");
        const chat = ai.chats.create({
            model: 'gemini-3-flash-preview',
            config: {
                systemInstruction: "Eres una asistente amigable.",
                temperature: 0.6
            }
        });
        // The parameter is expected to be a message object or message string
        const result = await chat.sendMessage({ message: "¡Hola! ¿Qué modelo eres?" });
        console.log("Respuesta:");
        console.log(result.text);
    } catch (e) {
        console.error("Error en la nueva librería:", e.message || e);
    }
}
testNuevaLibreria();
