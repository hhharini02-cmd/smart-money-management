import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  const session = await getSession();
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Get all data for the report
  const expenses = await db.expense.findMany({
    where: { userId: session.userId },
    orderBy: { date: 'desc' },
  });

  const goals = await db.savingsGoal.findMany({
    where: { userId: session.userId },
  });

  const bills = await db.bill.findMany({
    where: { userId: session.userId },
    orderBy: { dueDate: 'asc' },
  });

  // Calculate summary statistics
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  
  // Category breakdown
  const categoryMap = new Map<string, number>();
  expenses.forEach(exp => {
    const current = categoryMap.get(exp.category) || 0;
    categoryMap.set(exp.category, current + exp.amount);
  });

  const categoryBreakdown = Array.from(categoryMap.entries())
    .map(([category, total]) => ({
      category,
      total,
      percentage: (total / totalExpenses) * 100,
    }))
    .sort((a, b) => b.total - a.total);

  // Monthly breakdown (last 6 months)
  const now = new Date();
  const monthlyData = [];
  for (let i = 5; i >= 0; i--) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    
    const monthExpenses = expenses.filter(exp => {
      const date = new Date(exp.date);
      return date >= monthStart && date <= monthEnd;
    });

    const monthTotal = monthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    monthlyData.push({
      month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      total: monthTotal,
    });
  }

  // Goals summary
  const goalsSummary = goals.map(goal => ({
    name: goal.name,
    target: goal.targetAmount,
    saved: goal.savedAmount,
    progress: (goal.savedAmount / goal.targetAmount) * 100,
    remaining: goal.targetAmount - goal.savedAmount,
  }));

  // Bills summary
  const billsSummary = bills.map(bill => {
    const dueDate = new Date(bill.dueDate);
    const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return {
      name: bill.name,
      amount: bill.amount,
      dueDate: bill.dueDate,
      status: daysUntilDue < 0 ? 'overdue' : bill.status,
      daysUntilDue,
    };
  });

  const report = {
    generatedAt: new Date().toISOString(),
    user: {
      name: session.name,
      email: session.email,
    },
    summary: {
      totalExpenses,
      expenseCount: expenses.length,
      topCategory: categoryBreakdown[0]?.category || 'N/A',
      topCategoryAmount: categoryBreakdown[0]?.total || 0,
    },
    categoryBreakdown,
    monthlyData,
    goalsSummary,
    billsSummary,
    recentExpenses: expenses.slice(0, 10),
  };

  return NextResponse.json({ report });
}
