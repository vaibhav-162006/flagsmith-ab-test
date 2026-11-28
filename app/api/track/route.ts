import { NextRequest, NextResponse } from 'next/server';

// Simple in-memory store for demo (replace with real DB in production)
const events: Array<{ event: string; variant: string; timestamp: number; userId: string }> = [];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { event, variant, userId } = body;

    if (!event || !variant || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    events.push({
      event,
      variant,
      timestamp: Date.now(),
      userId,
    });

    // In production, forward to Flagsmith Analytics API here
    console.log(`[Experiment] ${event} | variant: ${variant} | user: ${userId}`);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}

export async function GET() {
  // Return experiment results summary
  const signupEvents = events.filter((e) => e.event === 'signup_completed');
  const threeField = signupEvents.filter((e) => e.variant === 'three_field');
  const sixField = signupEvents.filter((e) => e.variant === 'six_field');

  const totalUsers = new Set(events.map((e) => e.userId)).size;
  const threeFieldUsers = new Set(threeField.map((e) => e.userId)).size;
  const sixFieldUsers = new Set(sixField.map((e) => e.userId)).size;

  return NextResponse.json({
    totalEvents: events.length,
    totalUsers,
    variants: {
      three_field: {
        users: threeFieldUsers,
        signups: threeField.length,
        conversionRate: threeFieldUsers > 0 ? (threeField.length / threeFieldUsers * 100).toFixed(1) : '0',
      },
      six_field: {
        users: sixFieldUsers,
        signups: sixField.length,
        conversionRate: sixFieldUsers > 0 ? (sixField.length / sixFieldUsers * 100).toFixed(1) : '0',
      },
    },
    rawEvents: events,
  });
}