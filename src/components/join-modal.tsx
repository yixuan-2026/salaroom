"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface JoinModalProps {
  open: boolean;
  onClose: () => void;
}

export function JoinModal({ open, onClose }: JoinModalProps) {
  const [roomId, setRoomId] = useState("");
  const [nickname, setNickname] = useState("");
  const router = useRouter();

  const handleJoin = () => {
    const id = roomId.trim();
    if (!id) return;
    const params = new URLSearchParams();
    if (nickname.trim()) params.set("name", nickname.trim());
    router.push(`/room/${id}?${params.toString()}`);
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="space-y-6"
      >
        {/* 标题 */}
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-text-primary">
            Join Meeting
          </h2>
          <p className="mt-1 text-sm text-text-secondary">
            Enter the room ID shared by the host.
          </p>
        </div>

        {/* 表单 */}
        <div className="space-y-4">
          <Input
            id="room-id"
            label="Room ID"
            placeholder="e.g. a1b2c3d4"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleJoin()}
            autoFocus
          />
          <Input
            id="nickname"
            label="Your Name (optional)"
            placeholder="Anonymous"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleJoin()}
          />
        </div>

        {/* 按钮 */}
        <div className="flex gap-3 pt-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleJoin} className="flex-1" disabled={!roomId.trim()}>
            Join
          </Button>
        </div>
      </motion.div>
    </Dialog>
  );
}
