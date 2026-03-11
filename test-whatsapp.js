import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const PHONE_NUMBER_ID = process.env.PHONE_NUMBER_ID;

async function checkApi() {
    try {
        console.log("Comprobando información del número de teléfono...");
        const response = await axios({
            method: 'GET',
            url: `https://graph.facebook.com/v18.0/${PHONE_NUMBER_ID}`,
            headers: {
                Authorization: `Bearer ${WHATSAPP_TOKEN}`
            }
        });
        console.log("Respuesta Exitosa de Meta API:");
        console.log(response.data);
    } catch (error) {
        console.error("ERROR EN LA API DE META:");
        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Data:", JSON.stringify(error.response.data, null, 2));
        } else {
            console.error(error.message);
        }
    }
}

checkApi();
