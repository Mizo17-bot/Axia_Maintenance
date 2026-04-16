import { forwardToBackend } from "@/lib/api/admin-proxy";

export async function GET() {
  return forwardToBackend("/api/admin/users", { method: "GET" });
}

export async function POST(request: Request) {
  const body = await request.text();
  return forwardToBackend("/api/admin/users", {
    method: "POST",
    body,
  });
}
