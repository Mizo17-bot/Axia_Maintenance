import { forwardToBackend } from "@/lib/api/admin-proxy";

export async function POST(request: Request) {
  const body = await request.text();
  return forwardToBackend("/api/admin/metadata/specialties", {
    method: "POST",
    body,
  });
}
