const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve i file statici dalla cartella "public"
app.use(express.static(path.join(__dirname, 'public')));

// Stato della partita in memoria
let numeriEstratti = [];

io.on('connection', (socket) => {
  // Invia subito i numeri già estratti al nuovo giocatore collegato
  socket.emit('stato-iniziale', numeriEstratti);

  // Quando chi gestisce il tabellone estrae un numero
  socket.on('estrai-numero', () => {
    if (numeriEstratti.length >= 90) return;

    let numero;
    do {
      numero = Math.floor(Math.random() * 90) + 1;
    } while (numeriEstratti.includes(numero));

    numeriEstratti.push(numero);
    io.emit('numero-estratto', { numero, tutti: numeriEstratti });
  });

  // Quando si inizia una nuova partita
  socket.on('nuova-partita', () => {
    numeriEstratti = [];
    io.emit('reset-partita');
  });
});

// Porta dinamica obbligatoria per Railway
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server Tombola avviato sulla porta ${PORT}`);
});
