import { NextResponse } from 'next/server';
import { generateRedesign, RoomType, RoomStyle, BudgetTier } from '@/utils/mockAI';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { roomType, style, budgetTier, prompt, imageUrl } = body as {
      roomType: RoomType;
      style: RoomStyle;
      budgetTier: BudgetTier;
      prompt?: string;
      imageUrl?: string;
    };

    if (!roomType || !style || !budgetTier) {
      return NextResponse.json(
        { error: 'Missing required parameters: roomType, style, budgetTier' },
        { status: 400 }
      );
    }

    // Call layout generation logic
    const result = generateRedesign(roomType, style, budgetTier, prompt, imageUrl);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}
