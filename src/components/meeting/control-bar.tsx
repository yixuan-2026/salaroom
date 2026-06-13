"use client";

import { motion } from "framer-motion";

interface ControlBarProps {
  micOn: boolean;
  camOn: boolean;
  screenOn: boolean;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onToggleScreen: () => void;
  onLeave: () => void;
}

export function ControlBar({
  micOn,
  camOn,
  screenOn,
  onToggleMic,
  onToggleCam,
  onToggleScreen,
  onLeave,
}: ControlBarProps) {
  return (
    <div className="flex-shrink-0 flex items-center justify-center pb-6 pt-2">
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex items-center gap-2 px-3 py-2 bg-white/80 backdrop-blur-xl border border-border rounded-full shadow-lg shadow-black/5"
      >
        {/* 麦克风 */}
        <ControlButton
          icon={micOn ? "🎤" : "🔇"}
          active={micOn}
          danger={!micOn}
          onClick={onToggleMic}
          label="Microphone"
        />

        {/* 摄像头 */}
        <ControlButton
          icon={camOn ? "📷" : "🚫"}
          active={camOn}
          danger={!camOn}
          onClick={onToggleCam}
          label="Camera"
        />

        <div className="w-px h-8 bg-border mx-1" />

        {/* 屏幕共享 */}
        <ControlButton
          icon={screenOn ? "⏹️" : "🖥️"}
          active={screenOn}
          success={screenOn}
          onClick={onToggleScreen}
          label="Share Screen"
        />

        <div className="w-px h-8 bg-border mx-1" />

        {/* 离开 */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onLeave}
          className="w-12 h-12 flex items-center justify-center rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
          title="Leave"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </motion.button>
      </motion.div>
    </div>
  );
}

function ControlButton({
  icon,
  active,
  danger,
  success,
  onClick,
  label,
}: {
  icon: string;
  active: boolean;
  danger?: boolean;
  success?: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`
        w-12 h-12 flex items-center justify-center rounded-full text-xl
        transition-colors duration-150
        ${active && !danger && !success ? "bg-gray-100 text-text-primary" : ""}
        ${danger ? "bg-red-50 text-red-500" : ""}
        ${success ? "bg-green-50 text-green-600" : ""}
        ${!active && !danger && !success ? "bg-gray-50 text-text-secondary hover:bg-gray-100" : ""}
      `}
      title={label}
    >
      {icon}
    </motion.button>
  );
}
