import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { z } from 'zod';

const incomeSchema = z.object({
  amount: z.number().positive(),
  source: z.string().min(1),
  description: z.string().optional(),
  date: z.string(),
});

const updateSchema = incomeSchema.extend({
  id: z.string(),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const incomes = await db.income.findMany({
    where: { userId: session.userId },
    orderBy: { date: 'desc' },
  });

  return NextResponse.json({ incomes });
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const validatedData = incomeSchema.parse(body);

    const income = await db.income.create({
      data: {
        ...validatedData,
        date: new Date(validatedData.date),
        userId: session.userId,
      },
    });

    return NextResponse.json({ income });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input data' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const body = await request.json();
    const validatedData = updateSchema.parse(body);

    // Verify ownership
    const existing = await db.income.findUnique({ where: { id: validatedData.id } });
    if (!existing || existing.userId !== session.userId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    const income = await db.income.update({
      where: { id: validatedData.id },
      data: {
        amount: validatedData.amount,
        source: validatedData.source,
        description: validatedData.description,
        date: new Date(validatedData.date),
      },
    });

    return NextResponse.json({ income });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid input data' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');

  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  try {
    // Verify ownership
    const existing = await db.income.findUnique({ where: { id } });
    if (!existing || existing.userId !== session.userId) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    await db.income.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
