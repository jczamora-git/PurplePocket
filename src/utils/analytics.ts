import {
  eachDayOfInterval,
  eachMonthOfInterval,
  eachWeekOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  parseISO,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subWeeks,
} from 'date-fns';
import { FinancialPeriod, Transaction } from '../types/finance';

export interface PeriodBucketPoint {
  key: string;
  label: string;
  fullLabel: string;
  expense: number;
  income: number;
  count: number;
}

export interface PeriodOverviewMetrics {
  income: number;
  expenses: number;
  net: number;
  count: number;
  prevIncome: number;
  prevExpenses: number;
  expenseChangePct: number | null;
  incomeChangePct: number | null;
}

export interface CategoryRankItem {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
  count: number;
  subcategories: { name: string; amount: number }[];
}

function safeParseDate(dateStr: string): Date | null {
  try {
    const parsed = parseISO(dateStr);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  } catch {
    return null;
  }
}

function getPeriodIntervals(period: FinancialPeriod, now = new Date()): {
  current: { start: Date; end: Date };
  previous: { start: Date; end: Date };
} {
  const end = now;
  if (period === 'daily') {
    const start = startOfDay(now);
    const prevStart = startOfDay(subDays(now, 1));
    const prevEnd = new Date(start.getTime() - 1);
    return { current: { start, end }, previous: { start: prevStart, end: prevEnd } };
  }
  if (period === 'weekly') {
    const start = startOfDay(subDays(now, 6));
    const prevStart = startOfDay(subDays(now, 13));
    const prevEnd = new Date(start.getTime() - 1);
    return { current: { start, end }, previous: { start: prevStart, end: prevEnd } };
  }
  if (period === 'yearly') {
    const start = startOfDay(subMonths(now, 11));
    const prevStart = startOfDay(subMonths(now, 23));
    const prevEnd = new Date(start.getTime() - 1);
    return { current: { start, end }, previous: { start: prevStart, end: prevEnd } };
  }
  // monthly (current month vs previous month)
  const start = startOfMonth(now);
  const prevStart = startOfMonth(subMonths(now, 1));
  const prevEnd = endOfMonth(subMonths(now, 1));
  return { current: { start, end }, previous: { start: prevStart, end: prevEnd } };
}

function calcPctChange(current: number, previous: number): number | null {
  if (previous <= 0) return current > 0 ? 100 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export function getPeriodOverview(
  transactions: Transaction[],
  period: FinancialPeriod,
  now = new Date()
): PeriodOverviewMetrics {
  const { current, previous } = getPeriodIntervals(period, now);

  let income = 0;
  let expenses = 0;
  let count = 0;
  let prevIncome = 0;
  let prevExpenses = 0;

  transactions.forEach((tx) => {
    const d = safeParseDate(tx.date);
    if (!d) return;

    if (isWithinInterval(d, current)) {
      count += 1;
      if (tx.type === 'income') income += tx.amount;
      else if (tx.type === 'expense') expenses += tx.amount;
    } else if (isWithinInterval(d, previous)) {
      if (tx.type === 'income') prevIncome += tx.amount;
      else if (tx.type === 'expense') prevExpenses += tx.amount;
    }
  });

  return {
    income,
    expenses,
    net: income - expenses,
    count,
    prevIncome,
    prevExpenses,
    expenseChangePct: calcPctChange(expenses, prevExpenses),
    incomeChangePct: calcPctChange(income, prevIncome),
  };
}

export function getSpendingSeries(
  transactions: Transaction[],
  period: FinancialPeriod,
  now = new Date()
): PeriodBucketPoint[] {
  if (period === 'daily') {
    // Last 7 days so a daily bar/line chart always has meaningful points
    const days = eachDayOfInterval({
      start: startOfDay(subDays(now, 6)),
      end: startOfDay(now),
    });

    return days.map((day) => {
      let expense = 0;
      let income = 0;
      let count = 0;
      transactions.forEach((tx) => {
        const d = safeParseDate(tx.date);
        if (!d || !isSameDay(d, day)) return;
        count += 1;
        if (tx.type === 'expense') expense += tx.amount;
        else if (tx.type === 'income') income += tx.amount;
      });
      return {
        key: format(day, 'yyyy-MM-dd'),
        label: format(day, 'EEE'),
        fullLabel: format(day, 'MMM d, yyyy'),
        expense,
        income,
        count,
      };
    });
  }

  if (period === 'weekly') {
    // Last 6 weeks
    const weeks = eachWeekOfInterval(
      {
        start: startOfWeek(subWeeks(now, 5), { weekStartsOn: 1 }),
        end: now,
      },
      { weekStartsOn: 1 }
    );

    return weeks.map((weekStart) => {
      const weekEnd = endOfWeek(weekStart, { weekStartsOn: 1 });
      let expense = 0;
      let income = 0;
      let count = 0;
      transactions.forEach((tx) => {
        const d = safeParseDate(tx.date);
        if (!d || !isWithinInterval(d, { start: weekStart, end: weekEnd })) return;
        count += 1;
        if (tx.type === 'expense') expense += tx.amount;
        else if (tx.type === 'income') income += tx.amount;
      });
      return {
        key: format(weekStart, 'yyyy-MM-dd'),
        label: format(weekStart, 'MMM d'),
        fullLabel: `${format(weekStart, 'MMM d')} – ${format(weekEnd, 'MMM d')}`,
        expense,
        income,
        count,
      };
    });
  }

  // Monthly & Yearly: last 6 months (or 12 months for yearly)
  const monthCount = period === 'yearly' ? 11 : 5;
  const months = eachMonthOfInterval({
    start: startOfMonth(subMonths(now, monthCount)),
    end: startOfMonth(now),
  });

  return months.map((monthDate) => {
    let expense = 0;
    let income = 0;
    let count = 0;
    transactions.forEach((tx) => {
      const d = safeParseDate(tx.date);
      if (!d || !isSameMonth(d, monthDate)) return;
      count += 1;
      if (tx.type === 'expense') expense += tx.amount;
      else if (tx.type === 'income') income += tx.amount;
    });
    return {
      key: format(monthDate, 'yyyy-MM'),
      label: format(monthDate, 'MMM'),
      fullLabel: format(monthDate, 'MMMM yyyy'),
      expense,
      income,
      count,
    };
  });
}

export function getTopExpenseCategories(
  transactions: Transaction[],
  period: FinancialPeriod,
  now = new Date()
): CategoryRankItem[] {
  const { current } = getPeriodIntervals(period, now);
  const map = new Map<
    string,
    { categoryId: string; categoryName: string; amount: number; count: number; subs: Map<string, number> }
  >();

  let total = 0;
  transactions.forEach((tx) => {
    if (tx.type !== 'expense') return;
    const d = safeParseDate(tx.date);
    if (!d || !isWithinInterval(d, current)) return;

    total += tx.amount;
    const entry = map.get(tx.categoryName) ?? {
      categoryId: tx.categoryId,
      categoryName: tx.categoryName,
      amount: 0,
      count: 0,
      subs: new Map<string, number>(),
    };
    entry.amount += tx.amount;
    entry.count += 1;
    if (tx.subcategoryName) {
      entry.subs.set(
        tx.subcategoryName,
        (entry.subs.get(tx.subcategoryName) ?? 0) + tx.amount
      );
    }
    map.set(tx.categoryName, entry);
  });

  return Array.from(map.values())
    .sort((a, b) => b.amount - a.amount)
    .map((item) => ({
      categoryId: item.categoryId,
      categoryName: item.categoryName,
      amount: item.amount,
      percentage: total > 0 ? Math.round((item.amount / total) * 100) : 0,
      count: item.count,
      subcategories: Array.from(item.subs.entries())
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount),
    }));
}
