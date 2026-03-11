import axios from 'axios';
import fs from 'fs';

async function checkNgrok() {
    try {
        const response = await axios.get('http://127.0.0.1:4040/api/requests/http');
        const requests = response.data.requests;
        const dataToSave = requests.map(req => ({
            method: req.request.method,
            uri: req.request.uri,
            status: req.response.status_code,
            body: Buffer.from(req.request.raw, 'base64').toString('utf8')
        }));
        fs.writeFileSync('ngrok_requests.json', JSON.stringify(dataToSave, null, 2));
        console.log("Guardadas " + requests.length + " peticiones en ngrok_requests.json");
    } catch (e) {
        console.error("Error conectando a ngrok:", e.message);
    }
}
checkNgrok();
