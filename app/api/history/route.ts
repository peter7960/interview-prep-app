import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Message from '@/lib/models/Message';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();
    const threadId = req.nextUrl.searchParams.get('threadId');

    if (!threadId) {
      return NextResponse.json({ error: 'threadId is required' }, { status: 400 });
    }

    const messages = await Message.find({ threadId }).sort({ createdAt: 'ascending' });

    return NextResponse.json(messages);
  } catch (error) {
    console.error('Error fetching history:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
