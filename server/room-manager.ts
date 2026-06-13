import { v4 as uuidv4 } from "uuid";

// ---------- 类型 ----------
interface Peer {
  id: string;
  name: string;
  socketId: string;
}

interface Room {
  id: string;
  peers: Map<string, Peer>; // key: userId
  createdAt: number;
}

// ---------- 房间管理器 ----------
class RoomManager {
  private rooms = new Map<string, Room>();

  /** 创建或获取房间 */
  getOrCreate(roomId: string): Room {
    let room = this.rooms.get(roomId);
    if (!room) {
      room = { id: roomId, peers: new Map(), createdAt: Date.now() };
      this.rooms.set(roomId, room);
    }
    return room;
  }

  /** 添加成员 */
  addPeer(roomId: string, socketId: string, name?: string): Peer {
    const room = this.getOrCreate(roomId);
    const peer: Peer = {
      id: uuidv4().slice(0, 8),
      name: name || `Guest_${peerIdShort()}`,
      socketId,
    };
    room.peers.set(peer.id, peer);
    return peer;
  }

  /** 移除成员 */
  removePeer(socketId: string): { roomId: string; userId: string } | null {
    for (const [roomId, room] of this.rooms) {
      for (const [userId, peer] of room.peers) {
        if (peer.socketId === socketId) {
          room.peers.delete(userId);
          // 房间空了就清理
          if (room.peers.size === 0) {
            this.rooms.delete(roomId);
          }
          return { roomId, userId };
        }
      }
    }
    return null;
  }

  /** 获取房间所有成员（不含自己） */
  getPeers(roomId: string, excludeSocketId: string): Peer[] {
    const room = this.rooms.get(roomId);
    if (!room) return [];
    return Array.from(room.peers.values()).filter(
      (p) => p.socketId !== excludeSocketId
    );
  }

  /** 获取房间 */
  getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  /** 获取房间总数 */
  getRoomCount(): number {
    return this.rooms.size;
  }

  /** 获取房间人数 */
  getPeerCount(roomId: string): number {
    return this.rooms.get(roomId)?.peers.size ?? 0;
  }

  /** 通过 socketId 获取房间 ID */
  getRoomBySocketId(socketId: string): string | null {
    for (const [roomId, room] of this.rooms) {
      for (const peer of room.peers.values()) {
        if (peer.socketId === socketId) return roomId;
      }
    }
    return null;
  }

  /** 通过 socketId 获取成员 */
  getPeerBySocket(socketId: string): { peer: Peer; roomId: string } | null {
    for (const [roomId, room] of this.rooms) {
      for (const peer of room.peers.values()) {
        if (peer.socketId === socketId) {
          return { peer, roomId };
        }
      }
    }
    return null;
  }
}

function peerIdShort(): string {
  return Math.random().toString(36).substring(2, 6);
}

export const roomManager = new RoomManager();
export type { Peer, Room };
