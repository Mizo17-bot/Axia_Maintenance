import { forwardToBackend } from "@/lib/api/admin-proxy";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const body = await request.text();
  return forwardToBackend(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body,
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id } = await context.params;
  return forwardToBackend(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
