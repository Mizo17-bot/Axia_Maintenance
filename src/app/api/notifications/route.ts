import { forwardToBackend } from "@/lib/api/admin-proxy";

export async function GET() {
  return forwardToBackend("/api/notifications", { method: "GET" });
}
