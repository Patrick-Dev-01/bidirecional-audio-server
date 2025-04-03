require('dotenv').config();
const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: process.env.WS_PORT || 8080 });
console.log(process.env.WS_PORT )
const salas = {}; // Armazena conexões por sala

wss.on("connection", (ws, req) => {
    const urlParams = new URLSearchParams(req.url.split("?")[1]);
    const sala = urlParams.get("sala");

    // if (!sala) {
    //     ws.close();
    //     return;
    // }

    if (!salas[sala]) {
        salas[sala] = new Set();
    }

    salas[sala].add(ws);

    console.log(`Novo usuário entrou na sala: ${sala}`);

    ws.on("message", (data) => {
        // Reenvia o áudio para todos os clientes na mesma sala, exceto o remetente
        salas[sala].forEach((client) => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(data);
            }
        });
    });

    ws.on("close", () => {
        salas[sala].delete(ws);
        if (salas[sala].size === 0) {
            delete salas[sala]; // Remove a sala se estiver vazia
        }
        console.log(`Usuário saiu da sala: ${sala}`);
    });
});

console.log(`Servidor WebSocket rodando na porta ${process.env.WS_PORT || 8080} ...`);