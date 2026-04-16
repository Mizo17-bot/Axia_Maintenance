import { forwardToBackend } from "@/lib/api/admin-proxy";

type RouteContext = { params: Promise<{ code: string }> };

export async function POST(request: Request, context: RouteContext) {
  const { code } = await context.params;
  const body = await request.text();
  return forwardToBackend(`/api/admin/metadata/roles/${encodeURIComponent(code)}/permissions`, {
    method: "POST",
    body,
  });
}
