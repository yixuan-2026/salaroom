"use client";

type SignalCallback = (to: string, signal: any) => void;
type TrackCallback = (userId: string, stream: MediaStream, kind: "cam" | "screen") => void;
type RemoveCallback = (userId: string) => void;

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

export class WebRTCManager {
  private peers = new Map<string, RTCPeerConnection>();
  private localStream: MediaStream | null = null;
  private screenStream: MediaStream | null = null;

  private userIds = new Map<string, string>(); // socketUserId -> customId
  private videoTrackCount = new Map<string, number>(); // userId -> video track count

  private onSignal: SignalCallback;
  private onTrack: TrackCallback;
  private onRemove: RemoveCallback;

  isScreenSharing = false;

  constructor(opts: {
    onSignal: SignalCallback;
    onTrack: TrackCallback;
    onRemove: RemoveCallback;
  }) {
    this.onSignal = opts.onSignal;
    this.onTrack = opts.onTrack;
    this.onRemove = opts.onRemove;
  }

  /** 设置本地媒体流 */
  setLocalStream(stream: MediaStream) {
    this.localStream = stream;
  }

  /** 创建与远程用户的连接 */
  createPeer(remoteUserId: string, initiator: boolean) {
    if (this.peers.has(remoteUserId)) return;

    const pc = new RTCPeerConnection(RTC_CONFIG);
    this.peers.set(remoteUserId, pc);
    this.videoTrackCount.set(remoteUserId, 0);

    // 添加本地轨道
    if (this.localStream) {
      for (const track of this.localStream.getTracks()) {
        pc.addTrack(track, this.localStream);
      }
    }

    // ICE 候选
    pc.onicecandidate = (e) => {
      if (e.candidate) {
        this.onSignal(remoteUserId, { type: "ice", candidate: e.candidate });
      }
    };

    // 远程轨道
    pc.ontrack = (event) => {
      const count = this.videoTrackCount.get(remoteUserId) ?? 0;
      const isScreen = count >= 1; // first video = cam, second = screen
      this.videoTrackCount.set(remoteUserId, count + (event.track.kind === "video" ? 1 : 0));

      const kind = isScreen ? "screen" : "cam";
      const stream = event.streams[0];
      if (stream) {
        this.onTrack(remoteUserId, stream, kind);
      }

      // 屏幕共享结束
      if (isScreen) {
        event.track.onended = () => {
          // 通知由 signaling 处理
        };
      }
    };

    // 连接状态
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
        this.removePeer(remoteUserId);
      }
    };

    // 发起 offer
    if (initiator) {
      this.negotiate(remoteUserId);
    }
  }

  /** 处理收到的信令 */
  async handleSignal(fromUserId: string, signal: any) {
    let pc = this.peers.get(fromUserId);
    if (!pc) {
      this.createPeer(fromUserId, false);
      pc = this.peers.get(fromUserId);
      if (!pc) return;
    }

    try {
      switch (signal.type) {
        case "offer":
          await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp || signal));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          this.onSignal(fromUserId, { type: "answer", sdp: pc.localDescription });
          break;

        case "answer":
          if (pc.signalingState === "have-local-offer") {
            await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp || signal));
          }
          break;

        case "ice":
          if (signal.candidate) {
            await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
          }
          break;
      }
    } catch (err) {
      console.error(`信令处理失败 [${fromUserId}]:`, err);
    }
  }

  /** 协商（创建/重新协商 offer） */
  async negotiate(remoteUserId: string) {
    const pc = this.peers.get(remoteUserId);
    if (!pc) return;
    try {
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      this.onSignal(remoteUserId, { type: "offer", sdp: pc.localDescription });
    } catch (err) {
      console.error(`协商失败 [${remoteUserId}]:`, err);
    }
  }

  /** 开始屏幕共享 */
  async startScreenShare(): Promise<MediaStream | null> {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } },
        audio: false,
      });
      this.screenStream = stream;
      this.isScreenSharing = true;

      // 添加轨道到所有连接
      for (const [uid, pc] of this.peers) {
        const track = stream.getVideoTracks()[0];
        pc.addTrack(track, stream);
        this.negotiate(uid);
      }

      // 用户停止共享
      stream.getVideoTracks()[0].onended = () => {
        this.stopScreenShare();
      };

      return stream;
    } catch {
      return null;
    }
  }

  /** 停止屏幕共享 */
  stopScreenShare() {
    if (this.screenStream) {
      this.screenStream.getTracks().forEach((t) => t.stop());
      this.screenStream = null;
    }
    this.isScreenSharing = false;

    // 从所有连接移除屏幕轨道
    for (const [uid, pc] of this.peers) {
      const senders = pc.getSenders();
      for (const sender of senders) {
        if (sender.track?.kind === "video" && sender.track?.label?.includes("screen")) {
          // 浏览器可能不支持 removeTrack 后的再协商
          try { pc.removeTrack(sender); } catch {}
        }
      }
      this.negotiate(uid);
    }
  }

  /** 切换摄像头/麦克风 */
  toggleMic(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach((t) => (t.enabled = enabled));
    }
  }

  toggleCam(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach((t) => (t.enabled = enabled));
    }
  }

  /** 移除远程用户 */
  removePeer(userId: string) {
    const pc = this.peers.get(userId);
    if (pc) {
      pc.close();
      this.peers.delete(userId);
    }
    this.videoTrackCount.delete(userId);
    this.onRemove(userId);
  }

  /** 断开所有连接 */
  destroy() {
    for (const [uid] of this.peers) this.removePeer(uid);
    if (this.localStream) {
      this.localStream.getTracks().forEach((t) => t.stop());
    }
    if (this.screenStream) {
      this.screenStream.getTracks().forEach((t) => t.stop());
    }
  }

  /** 获取连接数 */
  getPeerCount(): number {
    return this.peers.size;
  }
}
