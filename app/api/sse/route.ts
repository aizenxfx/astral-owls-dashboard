import { NextRequest } from "next/server";
import { db } from "@/lib/db";

/**
 * GET /api/sse
 * Server-Sent Events stream for real-time bot status.
 * Polls the DB every 5 seconds and pushes updates to connected clients.
 */
export async function GET(_req: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        try {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          // client disconnected
        }
      };

      // Send initial status immediately
      const initial = await db.botStatus.findUnique({ where: { id: "singleton" } });
      send("status", initial ? { ...initial, uptimeMs: initial.uptimeMs.toString() } : { online: false });

      // Poll every 5 seconds
      const interval = setInterval(async () => {
        try {
          const status = await db.botStatus.findUnique({ where: { id: "singleton" } });
          send("status", status ? { ...status, uptimeMs: status.uptimeMs.toString() } : { online: false });
        } catch {
          clearInterval(interval);
          try { controller.close(); } catch {}
        }
      }, 5000);

      // Keep-alive ping every 30s
      const ping = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          clearInterval(ping);
        }
      }, 30000);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
