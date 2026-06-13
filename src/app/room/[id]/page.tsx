"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { connectSocket, getSocket, disconnectSocket } from "@/lib/socket";
import { WebRTCManager } from "@/lib/webrtc";
import { TopBar } from "@/components/meeting/top-bar";
import { VideoArea } from "@/components/meeting/video-area";
import { MemberSidebar } from "@/components/meeting/member-sidebar";
import { ControlBar } from "@/components/meeting/control-bar";

// ---------- 类型 ----------
interface RemoteStream {
  userId: string;
  name: string;
  stream: MediaStream;
  kind: "cam" | "screen";
}

interface Member {
  id: string;
  name: string;
  muted?: boolean;
}

export default function RoomPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const roomId = params.id as string;

  const userName = searchParams.get("name") || `User_${Math.random().toString(36).slice(2, 6)}`;

  // 状态
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [screenStream, setScreenStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<RemoteStream[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenOn, setScreenOn] = useState(false);
  const [peerCount, setPeerCount] = useState(1);
  const [myId, setMyId] = useState("");
  const [joined, setJoined] = useState(false);

  const webrtcRef = useRef<WebRTCManager | null>(null);
  const remoteStreamsRef = useRef<RemoteStream[]>([]);

  // ---------- 初始化媒体 ----------
  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } },
          audio: { echoCancellation: true, noiseSuppression: true },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        setLocalStream(stream);
      } catch {
        // 无摄像头/麦克风也允许进入
      }
    }

    init();
    return () => { cancelled = true; };
  }, []);

  // ---------- 更新远程流到 ref（用于回调中取最新值） ----------
  useEffect(() => {
    remoteStreamsRef.current = remoteStreams;
  }, [remoteStreams]);

  // ---------- 初始化 WebRTC + Socket ----------
  useEffect(() => {
    if (!localStream && !joined) return; // 等媒体准备好

    const socket = connectSocket();
    const wm = new WebRTCManager({
      onSignal: (to, signal) => {
        socket.emit("signal", { to, signal });
      },
      onTrack: (userId, stream, kind) => {
        const member = members.find((m) => m.id === userId);
        const name = member?.name || userId;

        setRemoteStreams((prev) => {
          // 移除旧的同类型流（如果有）
          const filtered = prev.filter(
            (rs) => !(rs.userId === userId && rs.kind === kind)
          );
          return [...filtered, { userId, name, stream, kind }];
        });
      },
      onRemove: (userId) => {
        setRemoteStreams((prev) => prev.filter((rs) => rs.userId !== userId));
        setMembers((prev) => prev.filter((m) => m.id !== userId));
      },
    });

    if (localStream) wm.setLocalStream(localStream);
    webrtcRef.current = wm;

    // ---------- Socket 事件 ----------
    socket.on("room-info", ({ yourId, yourName, peers }) => {
      setMyId(yourId);
      setJoined(true);
      setMembers(peers);
      setPeerCount(peers.length + 1);

      // 为每个已存在的用户创建连接
      for (const p of peers) {
        wm.createPeer(p.id, true);
      }
    });

    socket.on("user-joined", ({ id, name }) => {
      setMembers((prev) => {
        if (prev.find((m) => m.id === id)) return prev;
        return [...prev, { id, name }];
      });
      setPeerCount((c) => c + 1);
      wm.createPeer(id, true);
    });

    socket.on("user-left", ({ id }) => {
      wm.removePeer(id);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      setRemoteStreams((prev) => prev.filter((rs) => rs.userId !== id));
      setPeerCount((c) => Math.max(1, c - 1));
    });

    socket.on("signal", ({ from, signal }) => {
      wm.handleSignal(from, signal).catch(console.error);
    });

    socket.on("screen-started", ({ userId }) => {
      // 屏幕共享的 track 会通过 ontrack 自动添加
    });

    socket.on("screen-stopped", ({ userId }) => {
      setRemoteStreams((prev) => prev.filter(
        (rs) => !(rs.userId === userId && rs.kind === "screen")
      ));
    });

    // 加入房间
    socket.emit("join-room", { roomId, name: userName });

    return () => {
      wm.destroy();
      disconnectSocket();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [localStream]);

  // ---------- 控件 ----------
  const toggleMic = useCallback(() => {
    setMicOn((prev) => {
      webrtcRef.current?.toggleMic(!prev);
      return !prev;
    });
  }, []);

  const toggleCam = useCallback(() => {
    setCamOn((prev) => {
      webrtcRef.current?.toggleCam(!prev);
      return !prev;
    });
  }, []);

  const toggleScreen = useCallback(async () => {
    if (screenOn) {
      webrtcRef.current?.stopScreenShare();
      setScreenStream(null);
      setScreenOn(false);
      getSocket().emit("screen-stopped");
    } else {
      const stream = await webrtcRef.current?.startScreenShare();
      if (stream) {
        setScreenStream(stream);
        setScreenOn(true);
        getSocket().emit("screen-started");
      }
    }
  }, [screenOn]);

  const leaveRoom = useCallback(() => {
    webrtcRef.current?.destroy();
    if (localStream) localStream.getTracks().forEach((t) => t.stop());
    if (screenStream) screenStream.getTracks().forEach((t) => t.stop());
    disconnectSocket();
    router.push("/");
  }, [localStream, screenStream, router]);

  // ---------- 加载中 ----------
  if (!joined) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-4"
        >
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mx-auto shadow-lg shadow-primary/20">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <polygon points="23 7 16 12 23 17 23 7"/>
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
            </svg>
          </div>
          <p className="text-text-secondary text-sm">Joining room…</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-surface">
      {/* 顶部导航 */}
      <TopBar roomId={roomId} peerCount={peerCount} />

      {/* 主体区域 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 视频区域 (75%) */}
        <VideoArea
          streams={remoteStreams}
          localStream={localStream}
          screenStream={screenStream}
          userId={myId}
          userName={userName}
        />

        {/* 成员侧栏 (25%) — 仅在多于 1 人时显示 */}
        {peerCount > 1 && (
          <MemberSidebar
            members={members.map((m) => ({
              ...m,
              stream: remoteStreams.find((rs) => rs.userId === m.id && rs.kind === "cam")?.stream,
            }))}
            localStream={localStream}
            userId={myId}
            userName={userName}
          />
        )}
      </div>

      {/* 底部控制栏 */}
      <ControlBar
        micOn={micOn}
        camOn={camOn}
        screenOn={screenOn}
        onToggleMic={toggleMic}
        onToggleCam={toggleCam}
        onToggleScreen={toggleScreen}
        onLeave={leaveRoom}
      />
    </div>
  );
}
