"use client";

import { useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Member {
  id: string;
  name: string;
  stream?: MediaStream;
  muted?: boolean;
  isLocal?: boolean;
}

interface MemberSidebarProps {
  members: Member[];
  localStream?: MediaStream | null;
  userId: string;
  userName: string;
}

export function MemberSidebar({ members, localStream, userId, userName }: MemberSidebarProps) {
  const allMembers: Member[] = [
    { id: userId, name: userName + " (you)", stream: localStream ?? undefined, muted: true, isLocal: true },
    ...members,
  ];

  return (
    <aside className="w-[280px] flex-shrink-0 bg-white/50 backdrop-blur-sm border-l border-border p-3 flex flex-col gap-2 overflow-y-auto">
      <div className="text-xs font-semibold text-text-secondary uppercase tracking-wider px-1 mb-1">
        In room &middot; {allMembers.length}
      </div>

      <AnimatePresence>
        {allMembers.map((member) => (
          <MemberTile key={member.id} member={member} />
        ))}
      </AnimatePresence>
    </aside>
  );
}

function MemberTile({ member }: { member: Member }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && member.stream) {
      videoRef.current.srcObject = member.stream;
    }
  }, [member.stream]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
      layout
      className="relative rounded-video overflow-hidden bg-white border border-border shadow-soft aspect-[4/3] group"
    >
      {member.stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={member.muted}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-gray-50">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
            <span className="text-base font-bold text-primary">
              {member.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <span className="text-[11px] text-text-muted font-medium">
            {member.name}
          </span>
        </div>
      )}

      {/* 标签 */}
      <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between">
        <span className="px-2 py-0.5 bg-black/30 backdrop-blur-md rounded text-[10px] text-white truncate max-w-[70%]">
          {member.name}
        </span>
        {member.muted && (
          <span className="w-5 h-5 flex items-center justify-center bg-red-400/60 backdrop-blur-md rounded-full text-[10px]">
            🔇
          </span>
        )}
      </div>
    </motion.div>
  );
}
