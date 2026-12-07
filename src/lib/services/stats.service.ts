import { connectToDatabase } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import {
  getLast7DaysBuckets,
  getLastWeekRange,
  getThisMonthRange,
  getThisWeekRange,
  getTodayRange,
  getYesterdayRange,
} from "@/lib/date-ranges";
import { serializeOrder, serializeProduct } from "@/lib/services/serializers";
import type { DashboardStatsDTO } from "@/types";

async function sumRevenueInRange(start: Date, end: Date): Promise<number> {
  const agg = await RevenueEntry.aggregate([
    {
      $match: {
        createdAt: { $gte: start, $lt: end },
      },
    },
    {
      $group: {
        _id: null,
        total: { $sum: "$amount" },
      },
    },
  ]);
  return Number(agg[0]?.total ?? 0);
}

export async function getAdminDashboardStats(): Promise<DashboardStatsDTO> {
  await connectToDatabase();

  const now = new Date();
  const todayRange = getTodayRange(now);
  const yesterdayRange = getYesterdayRange(now);
  const thisWeekRange = getThisWeekRange(now);
  const lastWeekRange = getLastWeekRange(now);
  const thisMonthRange = getThisMonthRange(now);
  const dayBuckets = getLast7DaysBuckets(now);

  const [
    orderStatusCounts,
    todayRev,
    yesterdayRev,
    thisWeekRev,
    lastWeekRev,
    thisMonthRev,
    totalRevAgg,
    last7DaysAgg,
    totalProducts,
    totalCustomers,
    lowStockDocs,
    recentOrderDocs,
  ] = await Promise.all([
    Order.aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]),
    sumRevenueInRange(todayRange.start, now),
    sumRevenueInRange(yesterdayRange.start, yesterdayRange.end),
    sumRevenueInRange(thisWeekRange.start, now),
    sumRevenueInRange(lastWeekRange.start, lastWeekRange.end),
    sumRevenueInRange(thisMonthRange.start, now),
    RevenueEntry.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" },
        },
      },
    ]),
    RevenueEntry.aggregate([
      {
        $match: {
          createdAt: {
            $gte: dayBuckets[0].start,
            $lt: dayBuckets[dayBuckets.length - 1].end,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
            },
          },
          amount: { $sum: "$amount" },
        },
      },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
  ]);

  const countMap = new Map<string, number>();
  let totalOrders = 0;
  for (const row of orderStatusCounts) {
    countMap.set(row._id as string, Number(row.count));
    totalOrders += Number(row.count);
  }

  const revByDayMap = new Map<string, number>();
  for (const row of last7DaysAgg) {
    revByDayMap.set(row._id as string, Number(row.amount));
  }

  return {
    orders: {
      total: totalOrders,
      pending: countMap.get("PENDING") ?? 0,
      inProgress:
        (countMap.get("CONFIRMED") ?? 0) + (countMap.get("SHIPPED") ?? 0),
      delivered: countMap.get("DELIVERED") ?? 0,
      cancelledOrRejected:
        (countMap.get("CANCELLED") ?? 0) + (countMap.get("REJECTED") ?? 0),
      returnRequested: countMap.get("RETURN_REQUESTED") ?? 0,
    },
    revenue: {
      today: todayRev,
      yesterday: yesterdayRev,
      thisWeek: thisWeekRev,
      lastWeek: lastWeekRev,
      thisMonth: thisMonthRev,
      total: Number(totalRevAgg[0]?.total ?? 0),
      last7Days: dayBuckets.map((b) => ({
        label: b.label,
        date: b.dateKey,
        amount: revByDayMap.get(b.dateKey) ?? 0,
      })),
    },
    catalog: {
      totalProducts,
      totalCustomers,
      lowStockProducts: lowStockDocs.map(serializeProduct),
    },
    recentOrders: recentOrderDocs.map(serializeOrder),
  };
}
