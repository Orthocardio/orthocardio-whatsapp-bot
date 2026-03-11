import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function listModels() {
    try {
        console.log("Consultando modelos disponibles...");
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const data = await response.json();
        if (data.models) {
            const result = data.models.map(m => m.name);
            fs.writeFileSync('models.json', JSON.stringify(result, null, 2));
            console.log("Modelos guardados en models.json");
        } else {
            console.log("No se devolvió lista de modelos:", data);
        }
    } catch (e) {
        console.error("Error consultando modelos:", e);
    }
}
listModels();
