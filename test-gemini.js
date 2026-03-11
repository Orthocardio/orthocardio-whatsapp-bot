import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testGemini() {
    try {
        const model = genAI.getGenerativeModel({
            model: 'gemini-2.0-flash', // Probar con gemini-2.0-flash o gemini-1.5-flash
        });
        const result = await model.generateContent("Hola, esto es una prueba");
        console.log("Éxito Gemini:");
        console.log(result.response.text());
        fs.writeFileSync('gemini_result.txt', 'SUCCESS: ' + result.response.text());
    } catch (e) {
        console.error("Error Gemini:");
        console.error(e);
        fs.writeFileSync('gemini_error.txt', e.toString());
    }
}

testGemini();
