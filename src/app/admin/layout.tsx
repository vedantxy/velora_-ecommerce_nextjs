import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-helpers";
import { AdminShellClient } from "@/components/admin/AdminShellClient";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?callbackUrl=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
        <div className="max-w-md w-full rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
            403 — Access Denied
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            Administrator Privileges Required
          </h1>
          <p className="text-sm text-slate-600">
            You are currently signed in as <span className="font-medium">{user.email}</span>{" "}
            with role <span className="font-mono font-semibold">{user.role}</span>. Only
            administrators can access the operations console.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-700"
            >
              Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminShellClient adminName={user.name} adminEmail={user.email}>
      {children}
    </AdminShellClient>
  );
}
