import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import Thread from '@/lib/models/Thread';

export async function POST(req: NextRequest) {
  await connectDB();

  try {
    const { persona } = await req.json();

    if (!persona) {
      return NextResponse.json({ error: 'Persona is required' }, { status: 400 });
    }

    const newThread = new Thread({
      persona,
    });

    await newThread.save();

    return NextResponse.json(newThread, { status: 201 });
  } catch (error) {
    console.error('Error creating thread:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  await connectDB();

  try {
    const { searchParams } = new URL(req.url);
    const persona = searchParams.get('persona');

    if (!persona) {
      return NextResponse.json({ error: 'Persona is required' }, { status: 400 });
    }

    const threads = await Thread.find({ persona }).sort({ createdAt: -1 });

    return NextResponse.json(threads, { status: 200 });
  } catch (error) {
    console.error('Error fetching threads:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
