export interface DateRange {
  start: Date;
  end: Date;
}

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Start of week = Monday 00:00:00.000 local time.
 */
function startOfWeekMonday(date: Date): Date {
  const d = startOfDay(date);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ..., 6 = Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diffToMonday);
  return d;
}

export function getTodayRange(now: Date = new Date()): DateRange {
  return {
    start: startOfDay(now),
    end: new Date(now),
  };
}

export function getYesterdayRange(now: Date = new Date()): DateRange {
  const todayStart = startOfDay(now);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  return {
    start: yesterdayStart,
    end: todayStart,
  };
}

export function getThisWeekRange(now: Date = new Date()): DateRange {
  return {
    start: startOfWeekMonday(now),
    end: new Date(now),
  };
}

export function getLastWeekRange(now: Date = new Date()): DateRange {
  const thisWeekStart = startOfWeekMonday(now);
  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  return {
    start: lastWeekStart,
    end: thisWeekStart,
  };
}

export function getThisMonthRange(now: Date = new Date()): DateRange {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  return {
    start: monthStart,
    end: new Date(now),
  };
}

export function getLast7DaysBuckets(now: Date = new Date()): {
  label: string;
  dateKey: string;
  start: Date;
  end: Date;
}[] {
  const buckets: { label: string; dateKey: string; start: Date; end: Date }[] = [];
  const todayStart = startOfDay(now);

  for (let i = 6; i >= 0; i--) {
    const start = new Date(todayStart);
    start.setDate(todayStart.getDate() - i);
    const end = new Date(start);
    end.setDate(start.getDate() + 1);

    const label = start.toLocaleDateString("en-US", { weekday: "short" });
    const dateKey = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(start.getDate()).padStart(2, "0")}`;

    buckets.push({ label, dateKey, start, end });
  }

  return buckets;
}
