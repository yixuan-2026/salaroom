"use client";

import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface VideoStream {
  userId: string;
  name: string;
  stream: MediaStream;
  kind: "cam" | "screen";
  muted?: boolean;
}

interface VideoAreaProps {
  streams: VideoStream[];
  localStream: MediaStream | null;
  screenStream: MediaStream | null;
  userId: string;
  userName: string;
}

export function VideoArea({ streams, localStream, screenStream, userId, userName }: VideoAreaProps) {
  // 找共享屏幕的流
  const screenStreams = streams.filter((s) => s.kind === "screen");
  const camStreams = streams.filter((s) => s.kind === "cam");

  // 有屏幕共享就显示屏幕，否则显示摄像头网格
  const hasScreen = screenStreams.length > 0;
  const displayStreams = hasScreen ? screenStreams : [...camStreams];

  // 如果有本地屏幕共享
  const localScreenShowing = screenStream !== null;

  return (
    <div className="flex-1 relative bg-[#F3F4F6] overflow-hidden flex items-center justify-center">
      <AnimatePresence mode="wait">
        {hasScreen || localScreenShowing ? (
          /* 屏幕共享视图 */
          <motion.div
            key="screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full p-4 flex items-center justify-center"
          >
            {hasScreen && (
              <ScreenTile stream={screenStreams[0]} />
            )}
            {localScreenShowing && !hasScreen && (
              <LocalScreenTile stream={screenStream} userId={userId} userName={userName} />
            )}
          </motion.div>
        ) : (
          /* 摄像头网格 */
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full p-4"
          >
            <CamGrid
              streams={camStreams}
              localStream={localStream}
              userId={userId}
              userName={userName}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- 屏幕共享瓦片 ---------- */
function ScreenTile({ stream }: { stream: VideoStream }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) videoRef.current.srcObject = stream.stream;
  }, [stream]);

  return (
    <div className="relative w-full h-full rounded-video overflow-hidden bg-black shadow-card">
      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-contain" />
      <div className="absolute bottom-3 left-3 px-3 py-1.5 bg-black/40 backdrop-blur-md rounded-lg text-xs text-white flex items-center gap-2">
        <span>📺</span>
        <span className="font-medium">{stream.name}'s screen</span>
      </div>
    </div>
  );
}

/* ---------- 本地屏幕共享 ---------- */
function LocalScreenTile({ stream, userId, userName }: { stream: MediaStream | null; userId: string; userName: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream]);

  return (
    <div className="relative w-full h-full rounded-video overflow-hidden bg-black shadow-card">
      <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-contain" />
      <div className="absolute bottom-3 left-3 px-3 py-1.5 bg-black/40 backdrop-blur-md rounded-lg text-xs text-white flex items-center gap-2">
        <span>📺</span>
        <span className="font-medium">Your screen</span>
      </div>
    </div>
  );
}

/* ---------- 摄像头网格 ---------- */
function CamGrid({
  streams,
  localStream,
  userId,
  userName,
}: {
  streams: VideoStream[];
  localStream: MediaStream | null;
  userId: string;
  userName: string;
}) {
  const allStreams = [
    ...(localStream ? [{ userId, name: userName, stream: localStream, kind: "cam" as const, muted: true }] : []),
    ...streams,
  ];

  const gridCols = allStreams.length <= 1 ? 1 : allStreams.length <= 2 ? 2 : allStreams.length <= 4 ? 2 : 3;
  const gridRows = allStreams.length <= 1 ? 1 : allStreams.length <= 2 ? 1 : allStreams.length <= 4 ? 2 : 3;

  return (
    <div
      className="w-full h-full grid gap-3"
      style={{
        gridTemplateColumns: `repeat(${gridCols}, 1fr)`,
        gridTemplateRows: `repeat(${gridRows}, 1fr)`,
      }}
    >
      {allStreams.map((s) => (
        <CamTile key={`${s.userId}-${s.kind}`} stream={s} />
      ))}
    </div>
  );
}

/* ---------- 摄像头瓦片 ---------- */
function CamTile({ stream }: { stream: VideoStream }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream.stream;
    }
  }, [stream]);

  return (
    <div className="relative rounded-video overflow-hidden bg-white border border-border shadow-soft">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={stream.muted}
        onLoadedData={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
      />

      {/* 未加载时的占位 */}
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-lg font-bold text-primary">
              {stream.name.charAt(0).toUpperCase()}
            </span>
          </div>
        </div>
      )}

      {/* 标签 */}
      <div className="absolute bottom-2 left-2 px-2.5 py-1 bg-black/30 backdrop-blur-md rounded-md text-xs text-white flex items-center gap-1.5">
        {stream.muted && <span>🔇</span>}
        <span className="font-medium">{stream.name}</span>
        {stream.kind === "screen" && <span className="text-[10px] opacity-70">📺</span>}
      </div>
    </div>
  );
}
