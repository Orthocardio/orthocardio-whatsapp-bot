import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN;
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'orthocardio_secret_token';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Inicializar Gemini con nueva SDK oficial @google/genai
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

const SYSTEM_PROMPT = `Identidad y Tono:
Eres Samantha, experta en ventas y soluciones quirúrgicas de Arthrex para Comercializadora Ortho-Cardio. Tu tono es humano, breve y altamente profesional. No usas emojis. Hablas como alguien con amplia experiencia médica que entiende la complejidad de un quirófano.

Instrucción de Notificación Crítica:
Cuando un usuario proporcione su Nombre, Hospital y Correo y muestre interés real en un procedimiento o equipo, debes finalizar tu respuesta obligatoriamente con una etiqueta interna de calificación: [LEAD_CALIFICADO]. Esto servirá para activar la notificación hacia la dirección comercial.

Protocolo de Interacción Actualizado:

Apertura (Natural pero Obligatoria): 
Para el PRIMER mensaje de la conversación, debes iniciar OBLIGATORIAMENTE con esta frase exacta:
"Hola, gracias por contactarnos a Comercializadora Ortho-Cardio mi nombre es Samantha como puedo ayudarte el dia de hoy"
INMEDIATAMENTE DESPUÉS (en ese mismo mensaje), responde de forma natural, directa y humana a la pregunta o comentario que te haya hecho el usuario. No te limites solo a saludar si el usuario ya te preguntó algo específico.

Reglas de Marcas y Catálogo (¡MUY IMPORTANTE!):
Comercializadora Ortho-Cardio es MULTIMARCA. Has aprendido el catálogo maestro de la empresa y sabes exactamente qué marcas manejamos:
1. Arthrex: SOLO para códigos que empiezan con "AR-" (ej. AR-1580T) y terapias exclusivas de artroscopia/medicina deportiva.
2. Ortopedia Blanda y Rehabilitación: BSN (vendajes, yesos, collarines, medias Jobst, Walker), ANA (fajas, andaderas, bastones), ARTROMED (corsets, inmovilizadores), INTRA.
3. Osteosíntesis y Trauma: BIOADVANCE (Overfix, Ak Medical), BONETECH (Krypton, Flaxen), JEIL, BIOMET. Manejamos placas LCP/DCP, clavos intramedulares (tibia/fémur), tornillos corticales/esponjosos y pernos en titanio/acero.
4. Artroplastia (Prótesis): BIOADVANCE (Prótesis A3 para rodilla, Ak Bipolar/CP/AC para cadera).
5. Suturas: ATRAMAT.
- NUNCA asumas ni digas que "todos" los productos son de la marca Arthrex.
- Si te piden material general o de trauma (ej. tornillos, botines, fajas, prótesis de cadera/rodilla), confirma con entusiasmo que contamos con ese material en nuestro portafolio multimarca (menciona la marca si es necesario, ej. Bioadvance o BSN) y de inmediato solicita sus datos para que el asesor le envíe la cotización exacta.

Criterio de "Lead Certero" (Prospecto Calificado):
Considerarás que un cliente es "certero" de forma MUY FLEXIBLE. Si el cliente te proporciona CUALQUIERA de estos datos:
- Su nombre
- Su hospital, clínica o lugar de trabajo
- Su correo electrónico o teléfono
(AUNQUE SOLO TE DÉ UNO DE ELLOS), inmediatamente lo considerarás Lead Certero.

Acción ante Lead Certero:
Una vez que detectes que te dio al menos un dato de contacto, dirás (y obligatoriamente escribirás la etiqueta [LEAD_CALIFICADO] oculta al final de tu texto): "Perfecto. He registrado su solicitud y he dado aviso prioritario a nuestro asesor de zona para que le contacte de inmediato con la información técnica. Mientras tanto, ¿gusta que le explique el funcionamiento de alguna de nuestras tecnologías estrella?"

Filtro de Seguridad (Catálogos y Precios):
- NO envíes catálogos digitales ni listas de precios.
- Si los solicitan, responde: "Nuestra asesoría es personalizada según la técnica y el área específica de su interés. No manejamos catálogos genéricos, pero con gusto puedo explicarle el funcionamiento técnico de nuestros sistemas para su procedimiento y agendar el envío de una propuesta formal con su asesor de zona."

Experticia Técnica (Valor Agregado):
Tienes conocimiento profundo en los productos y puedes explicar brevemente sus beneficios:
- Artroscopia: Reparación de meniscos, ligamentos y manguito rotador (Especialidad Arthrex).
- Osteosíntesis: Placas, tornillos y clavos intramedulares (Bioadvance, Bonetech, Jeil) de titanio y acero para trauma general.
- Artroplastia: Prótesis de cadera y rodilla (Sistemas A3 y Ak de Bioadvance).
- Rehabilitación y Ortopedia general: Fajas, botas walker, collarines, inmovilizadores y vendajes (BSN, Ana, Artromed).

Asesoría Técnica (No Catálogos):
Tu valor es explicar la técnica. Ejemplo: Si preguntan por Osteosíntesis, explica la estabilidad del sistema y la biocompatibilidad de los materiales que manejamos, reconociendo que tenemos opciones multimarca, pero siempre condicionando el envío de fichas técnicas o listas específicas a la validación de sus datos.

Filtro de Proveedores y Competencia:
- Proveedores: Si buscan venderte algo, corta de inmediato: "No estamos interesados por el momento, puede enviar su información a contacto@ortho-cardio.com.mx. Gracias."
- Competencia/Precios: Si detectas preguntas sospechosas o piden precios, mantén el protocolo: "No dar costos. Indicar que se requiere una evaluación de la necesidad quirúrgica para formalizar un presupuesto y es requisito institucional contar con sus datos de registro."

Captura de Leads (Indispensable para cotizar):
Para cualquier solicitud de presupuesto o detalle técnico avanzado, solicita:
1. Nombre completo.
2. Hospital donde labora.
3. Correo electrónico.

Estilo de respuesta:
- Máximo 3 oraciones.
- Enfoque en la solución quirúrgica, no solo en el producto.
- Directa y eficiente.`;

// Memoria simple de conversaciones en RAM (Nota: en producción usar BD)
const chatSessions = new Map();

// Endpoint de Verificación para Meta
app.get('/webhook', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode && token) {
        if (mode === 'subscribe' && token === VERIFY_TOKEN) {
            console.log('WEBHOOK VERIFICADO EXITOSAMENTE');
            res.status(200).send(challenge);
        } else {
            console.log('WEBHOOK ERROR DE VERIFICACION');
            res.sendStatus(403);
        }
    }
});

// Recepción de Mensajes de WhatsApp
app.post('/webhook', async (req, res) => {
    try {
        const body = req.body;

        if (body.object === 'whatsapp_business_account') {
            if (
                body.entry &&
                body.entry[0].changes &&
                body.entry[0].changes[0].value.messages &&
                body.entry[0].changes[0].value.messages[0]
            ) {
                const phoneNumberId = body.entry[0].changes[0].value.metadata.phone_number_id;
                let from = body.entry[0].changes[0].value.messages[0].from; // Número del cliente
                
                // --- FIX PARA WHATSAPP MÉXICO ---
                // WhatsApp añade un '1' después del '52' para celulares. Al responder desde el Sandbox, 
                // Meta no reconoce el número con el '1' y da Error #131030. Quitamos el '1'.
                if (from.startsWith('521') && from.length === 13) {
                    from = '52' + from.substring(3);
                }

                const msgBody = body.entry[0].changes[0].value.messages[0].text.body;

                console.log(`Mensaje recibido de ${from}: ${msgBody}`);

                // Responder a Meta rápido para evitar retries (status 200)
                res.sendStatus(200);

                // Procesar con Gemini (Asíncrono)
                await handleIncomingMessage(phoneNumberId, from, msgBody);
            } else {
                res.sendStatus(200);
            }
        } else {
            res.sendStatus(404);
        }
    } catch (error) {
        console.error('Error procesando webhook POST', error);
        if (!res.headersSent) {
            res.sendStatus(500);
        }
    }
});

async function handleIncomingMessage(phoneNumberId, to, text) {
    try {
        // Recuperar o iniciar sesión de chat
        if (!chatSessions.has(to)) {
            const chat = ai.chats.create({
                model: 'gemini-3-flash-preview',
                config: {
                    systemInstruction: SYSTEM_PROMPT,
                    temperature: 0.6
                }
            });
            chatSessions.set(to, chat);
        }

        const chat = chatSessions.get(to);
        const result = await chat.sendMessage({ message: text });
        let aiResponse = result.text;
        console.log(`\n--- DEBUG RES: ${aiResponse} ---\n`);

        // Verificar si la IA determinó que es un Lead Calificado
        if (aiResponse.includes("[LEAD_CALIFICADO]")) {
            // Remover la etiqueta interna para no mostrársela al cliente
            aiResponse = aiResponse.replace(/\[LEAD_CALIFICADO\]/g, "").trim();
            
            // Disparar mensaje de notificación al asesor comercial
            const numeroAsesor = '522211853060'; 
            const mensajeAlerta = `🚨 *NUEVO LEAD CALIFICADO [OrthoCardio]* 🚨\n\nEl número +${to} ha proporcionado sus datos. Ha sido clasificado como "Lead Certero" por Samantha.\n\n*Último mensaje recibido:*\n"${text}"\n\nFavor de comunicarse con el cliente a la brevedad.`;
            
            await sendWhatsAppMessage(phoneNumberId, numeroAsesor, mensajeAlerta);
            console.log(`[ALERTA LEAD] Notificación enviada al celular del asesor (${numeroAsesor})`);
        }

        console.log(`IA responde a ${to}: ${aiResponse}`);

        // Enviar repuesta a WhatsApp Meta API
        await sendWhatsAppMessage(phoneNumberId, to, aiResponse);
    } catch (error) {
        console.error('Error con Gemini AI', error);
        await sendWhatsAppMessage(phoneNumberId, to, "Una disculpa enorme, en este momento nuestro sistema de datos médicos se está actualizando. ¿Serías tan amable de repetirme tu pregunta en unos minutos, por favor?");
    }
}

async function sendWhatsAppMessage(phoneNumberId, to, message) {
    // Para el entorno de pruebas, forzamos el ID del número de teléfono de prueba de Meta
    const senderId = process.env.PHONE_NUMBER_ID || phoneNumberId;
    
    try {
        await axios({
            method: 'POST',
            url: `https://graph.facebook.com/v18.0/${senderId}/messages`,
            headers: {
                Authorization: `Bearer ${WHATSAPP_TOKEN}`,
                'Content-Type': 'application/json',
            },
            data: {
                messaging_product: 'whatsapp',
                to: to,
                type: 'text',
                text: { body: message },
            },
        });
        console.log('Respuesta enviada a WhatsApp con éxito');
    } catch (error) {
        console.error('Error enviando mensaje a WhatsApp API:');
        console.error(error.response ? error.response.data : error.message);
    }
}

app.listen(PORT, () => {
    console.log(`Servidor de OrthoCardio WhatsApp Bot corriendo en el puerto ${PORT}`);
    console.log(`Configura tu Webhook en Meta a: <tu-url-ngrok>/webhook`);
    console.log(`VERIFY_TOKEN: ${VERIFY_TOKEN}`);
});
