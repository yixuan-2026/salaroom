"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { JoinModal } from "@/components/join-modal";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/navigation";

export function HomeHero() {
  const [joinOpen, setJoinOpen] = useState(false);
  const router = useRouter();

  const handleCreate = () => {
    const roomId = uuidv4().slice(0, 8);
    router.push(`/room/${roomId}`);
  };

  return (
    <>
      <main className="relative min-h-screen flex flex-col items-center justify-center px-6 overflow-hidden">
        {/* 背景光晕 */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 left-1/3 w-[400px] h-[400px] rounded-full bg-primary/3 blur-[100px] pointer-events-none" />

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex items-center gap-3 mb-16"
        >
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
              <polygon points="23 7 16 12 23 17 23 7"/>
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-text-primary">
            SalaRoom
          </span>
        </motion.div>

        {/* 标题 */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-center leading-[1.1]"
        >
          <span className="text-text-primary">Meet instantly.</span>
          <br />
          <span className="bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
            Share effortlessly.
          </span>
        </motion.h1>

        {/* 副标题 */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
          className="mt-6 text-lg text-text-secondary text-center max-w-md"
        >
          A lightweight meeting room for teams.
        </motion.p>

        {/* 按钮组 */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
          className="mt-10 flex items-center gap-3"
        >
          <Button size="lg" onClick={handleCreate}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Create Meeting
          </Button>
          <Button variant="secondary" size="lg" onClick={() => setJoinOpen(true)}>
            Join Meeting
          </Button>
        </motion.div>

        {/* 装饰性底部文字 */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="absolute bottom-8 text-xs text-text-muted"
        >
          No sign-up required &middot; End-to-end encrypted
        </motion.p>
      </main>

      <JoinModal open={joinOpen} onClose={() => setJoinOpen(false)} />
    </>
  );
}
