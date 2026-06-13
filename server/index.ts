import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";
import { roomManager } from "./room-manager";

const PORT = process.env.PORT || 4000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:3000";

const app = express();
app.use(cors({ origin: CLIENT_URL }));
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: CLIENT_URL, methods: ["GET", "POST"] },
});

// 健康检查
app.get("/health", (_req, res) => {
  res.json({ status: "ok", rooms: roomManager.getRoomCount() });
});

// ============================================================
// Socket.IO
// ============================================================
io.on("connection", (socket) => {
  console.log(`[连接] ${socket.id}`);

  // ---------- 加入房间 ----------
  socket.on(
    "join-room",
    ({ roomId, name }: { roomId: string; name?: string }) => {
      socket.join(roomId);

      const peer = roomManager.addPeer(roomId, socket.id, name);
      console.log(
        `[加入] ${peer.id} (${peer.name}) → ${roomId} (${roomManager.getPeerCount(roomId)}人)`
      );

      // 发送房间现有成员列表
      const existingPeers = roomManager.getPeers(roomId, socket.id);
      socket.emit("room-info", {
        yourId: peer.id,
        yourName: peer.name,
        peers: existingPeers.map((p) => ({ id: p.id, name: p.name })),
      });

      // 广播新人加入
      socket.to(roomId).emit("user-joined", {
        id: peer.id,
        name: peer.name,
      });
    }
  );

  // ---------- WebRTC 信令转发 ----------
  // payload: { to: targetUserId, type: "offer"|"answer"|"ice", sdp/ice/candidate }
  socket.on("signal", (data: { to: string; signal: any }) => {
    const roomId = roomManager.getRoomBySocketId(socket.id);
    if (!roomId) return;

    const room = roomManager.getRoom(roomId);
    if (!room) return;

    const targetPeer = room.peers.get(data.to);
    if (!targetPeer) return;

    const sender = roomManager.getPeerBySocket(socket.id);
    if (!sender) return;

    io.to(targetPeer.socketId).emit("signal", {
      from: sender.peer.id,
      fromName: sender.peer.name,
      signal: data.signal,
    });
  });

  // ---------- 屏幕共享通知 ----------
  socket.on("screen-started", () => {
    const info = roomManager.getPeerBySocket(socket.id);
    if (info) socket.to(info.roomId).emit("screen-started", { userId: info.peer.id });
  });

  socket.on("screen-stopped", () => {
    const info = roomManager.getPeerBySocket(socket.id);
    if (info) socket.to(info.roomId).emit("screen-stopped", { userId: info.peer.id });
  });

  // ---------- 断开 ----------
  socket.on("disconnect", () => {
    const result = roomManager.removePeer(socket.id);
    if (result) {
      console.log(`[离开] ${result.userId} → ${result.roomId}`);
      socket.to(result.roomId).emit("user-left", { id: result.userId });
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n  🚀  SalaRoom 信令服务器`);
  console.log(`  端口: ${PORT}`);
  console.log(`  客户端: ${CLIENT_URL}\n`);
});
