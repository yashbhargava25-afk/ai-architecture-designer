import { NextResponse } from 'next/server';
import { handleChatAssistant, DesignResult } from '@/utils/mockAI';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message, currentLayout } = body as {
      message: string;
      currentLayout: DesignResult['layoutData'];
    };

    if (!message || !currentLayout) {
      return NextResponse.json(
        { error: 'Missing required parameters: message, currentLayout' },
        { status: 400 }
      );
    }

    const response = handleChatAssistant(message, currentLayout);
    return NextResponse.json(response);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
