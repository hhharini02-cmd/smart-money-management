import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const expenses = await db.expense.findMany({ where: { userId: session.userId }, orderBy: { date: 'desc' }});
  const incomes = await db.income.findMany({ where: { userId: session.userId }});
  const goals = await db.savingsGoal.findMany({ where: { userId: session.userId } });
  const bills = await db.bill.findMany({ where: { userId: session.userId } });

  if (expenses.length === 0 && incomes.length === 0) {
    return NextResponse.json({ suggestions: [{
      type: 'info',
      title: 'Welcome to Smart Money Manager!',
      message: 'Start tracking your expenses and incomes to receive personalized AI financial insights powered by Groq.'
    }]});
  }

  const totalIncome = incomes.reduce((sum, i) => sum + i.amount, 0);
  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);
  
  const categoryMap = new Map<string, number>();
  expenses.forEach(exp => {
    categoryMap.set(exp.category, (categoryMap.get(exp.category) || 0) + exp.amount);
  });
  const categories = Array.from(categoryMap.entries()).map(([k,v]) => `${k}: ₹${v.toFixed(0)}`).join(', ');

  const prompt = `
You are an expert personal financial advisor named "Smart Money Manager AI". Review the user's financial snapshot and provide 3-4 highly actionable and personalized insights.

User's Financial Snapshot:
- Total Logged Income: ₹${totalIncome}
- Total Logged Expenses: ₹${totalExpense}
- Spending Breakdown by Category: ${categories || 'None'}
- Count of Bills Tracked: ${bills.length}
- Count of Savings Goals: ${goals.length}

Rules:
1. Provide a mix of tips (e.g. how to save more), warnings (if expenses exceed income or a category is too high), and successes (if saving well).
2. Keep messages friendly, encouraging, and surprisingly clever.
3. Be specific based on their category breakdown. Suggest exact areas to cut back.
4. Output your response STRICTLY as a JSON object matching this schema:
{
  "suggestions": [
    {
      "type": "warning" | "success" | "info" | "tip",
      "title": "Short catchy title",
      "message": "Actionable, friendly sentence. Always use the ₹ symbol for money.",
      "category": "Optional relevant category text",
      "potentialSavings": 1000 // A logical estimation of how much they could save
    }
  ]
}
`;

  if (!process.env.GROQ_API_KEY || process.env.GROQ_API_KEY === 'your-groq-api-key-here') {
    return NextResponse.json({ suggestions: [{ type: 'warning', title: 'Groq API Key Missing', message: 'Please add your real GROQ_API_KEY to your .env file to enable AI insights.' }]});
  }

  try {
    const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'system', content: prompt }],
        response_format: { type: 'json_object' }
      })
    });

    const data = await groqRes.json();
    const suggestionsContent = data.choices?.[0]?.message?.content;
    const parsed = JSON.parse(suggestionsContent || '{"suggestions":[]}');
    
    return NextResponse.json({ suggestions: parsed.suggestions });
  } catch (error) {
    console.error('Groq AI Error:', error);
    return NextResponse.json({ suggestions: [{ type: 'warning', title: 'AI Unavailable', message: 'Failed to generate AI insights. Check Server Logs.' }]});
  }
}
