import express from "express";
import http from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

io.on("connection", socket => {
  console.log("User connected:", socket.id);

  socket.on("join", room => {
    socket.join(room);
    socket.to(room).emit("peer-joined");
  });

  socket.on("signal", data => {
    socket.to(data.room).emit("signal", data.signal);
  });

  socket.on("chat", data => {
    socket.to(data.room).emit("chat", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("Server running on port", PORT);
});

