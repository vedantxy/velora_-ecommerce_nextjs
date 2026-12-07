import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { AccountSidebarClient } from "@/components/store/AccountSidebarClient";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    const hdrs = await headers();
    const currentPath =
      hdrs.get("x-invoke-path") ||
      hdrs.get("next-url") ||
      "/orders";
    redirect(`/login?callbackUrl=${encodeURIComponent(currentPath)}`);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[250px_1fr] items-start">
          <AccountSidebarClient userName={user.name} userEmail={user.email} />
          <div className="min-w-0">{children}</div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
