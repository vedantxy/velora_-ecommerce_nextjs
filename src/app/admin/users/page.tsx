import { requireAdmin } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Order } from "@/models/Order";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireAdmin();
  await connectToDatabase();

  const [users, orderCounts] = await Promise.all([
    User.find({}).sort({ createdAt: -1 }).lean(),
    Order.aggregate([
      {
        $group: {
          _id: "$user",
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const countMap = new Map<string, number>();
  for (const row of orderCounts) {
    if (row._id) countMap.set(row._id.toString(), Number(row.count));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Users Directory</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Registered customers and administrators ({users.length} total).
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Joined</th>
                <th className="px-5 py-3 text-right">Orders</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u._id.toString()} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-semibold text-slate-900 text-xs">
                    {u.name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {u.email}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        u.role === "ADMIN"
                          ? "bg-indigo-100 text-indigo-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {formatDate(u.createdAt)}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold text-slate-900">
                    {countMap.get(u._id.toString()) ?? 0}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
