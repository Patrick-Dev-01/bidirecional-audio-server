const WebSocket = require('ws');
const WS_PORT = 8080;

// Criar servidor WebSocket
const wsServer = new WebSocket.Server({ port: WS_PORT });

let clients = new Set();

wsServer.on('connection', (ws) => {
    console.log("Novo cliente conectado");
    clients.add(ws);

    ws.on('message', (message) => {
        // Reenviar áudio para todos os clientes conectados
        clients.forEach(client => {
            if (client !== ws && client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    });

    ws.on('close', () => {
        clients.delete(ws);
        console.log("Cliente desconectado");
    });
});
