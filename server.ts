import express from "express";
import http from "http";
import next from "next";
import { Server } from "socket.io";
import { roomManager } from "./server/room-manager";

const dev = process.env.NODE_ENV !== "production";
const hostname = "0.0.0.0";
const port = parseInt(process.env.PORT || "3000", 10);

const nextApp = next({ dev, hostname, port });
const handle = nextApp.getRequestHandler();

nextApp.prepare().then(() => {
  const app = express();
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  // ======== Socket.IO 信令 ========
  io.on("connection", (socket) => {
    console.log(`[连接] ${socket.id}`);

    socket.on("join-room", ({ roomId, name }: { roomId: string; name?: string }) => {
      socket.join(roomId);
      const peer = roomManager.addPeer(roomId, socket.id, name);
      console.log(`[加入] ${peer.id} (${peer.name}) → ${roomId} (${roomManager.getPeerCount(roomId)}人)`);

      const existingPeers = roomManager.getPeers(roomId, socket.id);
      socket.emit("room-info", {
        yourId: peer.id,
        yourName: peer.name,
        peers: existingPeers.map((p) => ({ id: p.id, name: p.name })),
      });
      socket.to(roomId).emit("user-joined", { id: peer.id, name: peer.name });
    });

    socket.on("signal", (data: { to: string; signal: any }) => {
      const roomId = roomManager.getRoomBySocketId(socket.id);
      if (!roomId) return;
      const room = roomManager.getRoom(roomId);
      if (!room) return;
      const target = room.peers.get(data.to);
      if (!target) return;
      const sender = roomManager.getPeerBySocket(socket.id);
      if (!sender) return;
      io.to(target.socketId).emit("signal", {
        from: sender.peer.id,
        fromName: sender.peer.name,
        signal: data.signal,
      });
    });

    socket.on("screen-started", () => {
      const info = roomManager.getPeerBySocket(socket.id);
      if (info) socket.to(info.roomId).emit("screen-started", { userId: info.peer.id });
    });

    socket.on("screen-stopped", () => {
      const info = roomManager.getPeerBySocket(socket.id);
      if (info) socket.to(info.roomId).emit("screen-stopped", { userId: info.peer.id });
    });

    socket.on("disconnect", () => {
      const result = roomManager.removePeer(socket.id);
      if (result) {
        console.log(`[离开] ${result.userId} → ${result.roomId}`);
        socket.to(result.roomId).emit("user-left", { id: result.userId });
      }
    });
  });

  // ======== Next.js 处理所有 HTTP 请求 ========
  app.all("*", (req, res) => handle(req, res));

  server.listen(port, () => {
    console.log(`\n  🚀  SalaRoom`);
    console.log(`  地址: http://localhost:${port}`);
    console.log(`  模式: ${dev ? "开发" : "生产"}\n`);
  });
});
