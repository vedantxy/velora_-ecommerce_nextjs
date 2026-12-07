import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  try {
    await requireAdmin();
    const stats = await getAdminDashboardStats();
    return NextResponse.json({ success: true, stats }, { status: 200 });
  } catch (err) {
    return handleApiError(err);
  }
}
