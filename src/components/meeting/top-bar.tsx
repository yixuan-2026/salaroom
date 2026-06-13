"use client";

import { motion } from "framer-motion";
import { Copy, Check } from "lucide-react";
import { useState } from "react";

interface TopBarProps {
  roomId: string;
  peerCount: number;
}

export function TopBar({ roomId, peerCount }: TopBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const url = `${window.location.origin}/room/${roomId}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <header className="h-16 px-6 flex items-center justify-between bg-white/70 backdrop-blur-xl border-b border-border flex-shrink-0 z-10">
      {/* 左侧 */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm shadow-primary/20">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
            <polygon points="23 7 16 12 23 17 23 7"/>
            <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
          </svg>
        </div>
        <span className="text-sm font-semibold text-text-primary">SalaRoom</span>
        <span className="w-px h-4 bg-border" />
        <span className="text-sm text-text-secondary font-medium">{roomId}</span>
      </div>

      {/* 右侧 */}
      <div className="flex items-center gap-4">
        {/* 复制链接 */}
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleCopy}
          className="flex items-center gap-2 h-9 px-4 text-sm font-medium text-text-secondary bg-white border border-border rounded-btn hover:bg-gray-50 hover:text-text-primary transition-colors"
        >
          {copied ? (
            <>
              <Check size={15} className="text-green-500" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy size={15} />
              <span>Copy Link</span>
            </>
          )}
        </motion.button>

        {/* 在线人数 */}
        <div className="flex items-center gap-2 text-sm text-text-secondary">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
          </span>
          <span className="font-medium">{peerCount} {peerCount === 1 ? "person" : "people"}</span>
        </div>
      </div>
    </header>
  );
}
