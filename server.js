const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
app.use(cors());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } }); // tighten to your Netlify URL later

const rooms = {};

function makeCode() {
  return Math.random().toString(36).slice(2, 6).toUpperCase();
}

io.on("connection", (socket) => {
  socket.on("createRoom", () => {
    const code = makeCode();
    rooms[code] = { players: [socket.id] };
    socket.join(code);
    socket.emit("roomCreated", code);
  });

  socket.on("joinRoom", (code) => {
    const room = rooms[code];
    if (!room) return socket.emit("errorMsg", "Room not found");
    if (room.players.length >= 4) return socket.emit("errorMsg", "Room full");
    room.players.push(socket.id);
    socket.join(code);
    io.to(code).emit("players", room.players.length);
  });
});

app.get("/", (req, res) => res.send("World Conqueror server is running"));

server.listen(process.env.PORT || 3000, () => console.log("Server started"));
