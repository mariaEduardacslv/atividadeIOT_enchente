const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// 1. Rota HTTP tradicional (simular consulta de histórico)
app.get('/historico', (req, res) => {
    console.log("Recebida requisição HTTP GET para histórico");
    res.json({
        status: "OK",
        dados: [
            { hora: "10:00", nivel: 1.2 },
            { hora: "10:01", nivel: 1.3 },
            { hora: "10:02", nivel: 1.4 }
        ]
    });
});

// 2. Nova rota HTTP POST para telemetria leve
app.post('/telemetria-leve', (req, res) => {
    const jsonData = {
        v: 4.5,
        t: "2026-03-23",
        s: "OK"
    };

    const binarioSimulado = "4.5|20260323|1";

    const jsonString = JSON.stringify(jsonData);

    res.json({
        mensagem: "Comparação de tamanho dos dados",
        json: jsonString,
        tamanhoJSON: jsonString.length,
        binarioSimulado: binarioSimulado,
        tamanhoBinario: binarioSimulado.length
    });
});

// Criando servidor HTTP com Express + WebSocket
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// 3. Conexão WebSocket
wss.on('connection', (ws) => {
    console.log("Cliente conectado via WebSocket!");

    const intervalo = setInterval(() => {
        const nivelSimulado = parseFloat((Math.random() * 5).toFixed(2));

        // Só envia se for maior que 4.0 metros
        if (nivelSimulado > 4.0) {
            ws.send(JSON.stringify({
                tipo: "ALERTA_ENCHENTE",
                valor: nivelSimulado,
                timestamp: new Date().toLocaleTimeString('pt-BR'),
                mensagem: "ALERTA! Nível acima de 4.0 metros"
            }));

            console.log("Alerta enviado:", nivelSimulado);
        } else {
            console.log("Nível normal:", nivelSimulado);
        }
    }, 3000);

    ws.on('close', () => {
        clearInterval(intervalo);
        console.log("Conexão WebSocket encerrada.");
    });
});

server.listen(3000, () => {
    console.log("Servidor rodando em http://localhost:3000");
    console.log("WebSocket rodando em ws://localhost:3000");
});