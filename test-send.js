import axios from 'axios';
import fs from 'fs';
import dotenv from 'dotenv';
dotenv.config();

const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;

// Use a popular Test format that Meta accepts
async function sendTestMessage() {
    try {
        console.log("Intentando enviar un mensaje de prueba con la plantilla 'hello_world'...");
        const response = await axios({
            method: 'POST',
            url: `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}/messages`,
            headers: {
                Authorization: `Bearer ${WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json'
            },
            data: {
                messaging_product: 'whatsapp',
                to: '522221697102',
                type: 'text',
                text: {
                    body: '🚨 NUEVO LEAD CALIFICADO [OrthoCardio] 🚨\n\nEl número +521... ha proporcionado sus datos. Favor de comunicarse con el cliente a la brevedad.'
                }
            }
        });
        console.log("Respuesta Exitosa del envío:", response.data);
    } catch (error) {
        console.error("\nRESULTADO DEL ENVIO DE PRUEBA:");
        if (error.response) {
            fs.writeFileSync('error_meta.json', JSON.stringify(error.response.data, null, 2));
            console.error("Error escrito en error_meta.json");
        } else {
            console.error(error.message);
        }
    }
}

sendTestMessage();
