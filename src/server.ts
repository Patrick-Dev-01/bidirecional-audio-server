import 'dotenv/config'; 
import { Server } from 'socket.io';

const wss = new Server(Number(process.env.WS_PORT), { cors: {
    origin: '*'
}});

interface Salas{
    name: string;
    users: {
        name: string;
        peerId: string;
        socketId: string;
    }[]
}

let salas: Salas[] = []; // Armazena os clientes por sala

wss.on("connection", (socket) => {
    console.log(`Socket ${socket.id} conectado`);

    socket.on('entrar_sala', (salaName, name, peerId) => {
        const sala = salas.find(s => s.name === salaName)

        if(!sala){
            salas.push({
                name: salaName,
                users: [{
                    name: name,
                    peerId: peerId,
                    socketId: socket.id
                }],
            });

            socket.emit("usuarios_na_sala", salas.find(s => s.name === salaName));
        }

        else{
            const idExiste = sala.users.find(user => user.peerId === peerId)

            if(!idExiste){
                socket.emit("usuarios_na_sala", sala?.users.filter(user => user.peerId !== peerId));

                sala?.users.push({
                    name,
                    peerId,
                    socketId: socket.id
                });

                sala?.users.map(user => {
                    if(user.socketId !== socket.id){
                        socket.to(user.socketId).emit("novo_usuario", peerId, salas.find(s => s.name === salaName))
                    }
                })
            }
        }        
    });

    socket.on('sair_sala', (salaName, peerId) => {
        const sala = salas.find(s => s.name === salaName)

        if(sala){
            sala.users = sala.users.filter(u => u.peerId !== peerId);
            sala.users.map(user => {
                if(user.socketId !== socket.id){
                    // console.log(participantesAtualizados)
                    socket.to(user.socketId).emit('usuarios_na_sala', sala)
                }
            })
        }
    })

    socket.on("disconnect", () => {
        console.log(`Socket desconectado ${socket.id}`)
        socket.disconnect();
    })
});

console.log(`Servidor WebSocket rodando na porta ${process.env.WS_PORT || 8080} ...`);