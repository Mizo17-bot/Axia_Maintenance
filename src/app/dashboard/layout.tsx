import { redirect } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { NotificationsProvider } from "@/components/notifications/notifications-context";
import { getSession } from "@/lib/auth/session";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { email, role } = session;

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <NotificationsProvider>
        <div className="flex min-h-screen flex-col lg:flex-row">
          <DashboardSidebar email={email} role={role} />
          <main className="flex-1 px-4 py-6 transition-opacity duration-300 ease-out sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-6xl">{children}</div>
          </main>
        </div>
      </NotificationsProvider>
    </div>
  );
}
