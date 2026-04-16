import { forwardToBackend } from "@/lib/api/admin-proxy";

type RouteContext = { params: Promise<{ code: string }> };

export async function DELETE(_request: Request, context: RouteContext) {
  const { code } = await context.params;
  return forwardToBackend(`/api/admin/metadata/specialties/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
}
