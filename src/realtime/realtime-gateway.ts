import type { Server as HttpServer } from "node:http";

import { Server as SocketIOServer } from "socket.io";

import type { FeedbackTargetSummary } from "../modules/feedback/feedback-types.js";

export class RealtimeGateway {
  readonly io: SocketIOServer;

  constructor(server: HttpServer, corsOrigin: string) {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: corsOrigin,
        credentials: true,
      },
    });

    this.io.on("connection", (socket) => {
      socket.on("join-target", (slug: string) => {
        socket.join(this.roomName(slug));
      });

      socket.on("leave-target", (slug: string) => {
        socket.leave(this.roomName(slug));
      });
    });
  }

  broadcastSummary(summary: FeedbackTargetSummary) {
    this.io.emit("summary.updated", summary);
    this.io.to(this.roomName(summary.slug)).emit("target.summary.updated", summary);
  }

  private roomName(slug: string) {
    return `target:${slug}`;
  }
}
