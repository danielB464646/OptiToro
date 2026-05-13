import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';
import { DataSummary } from '@/lib/metrics';

export const maxDuration = 30;

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  try {
    const { question, summary }: { question: string; summary: DataSummary } = await req.json();

    if (!question?.trim()) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const prompt = `You are an AI spend intelligence analyst for a fintech R&D Operations team. Answer questions about AI tool usage, costs, and ROI concisely and precisely.

CURRENT DATA CONTEXT:
- Total AI Spend: $${summary.totalSpend.toLocaleString()} over ${summary.months.length} months
- Total Hours Saved: ${summary.totalHoursSaved.toLocaleString()} hrs
- Cost Per Hour Saved: $${summary.cphs}/hr  
- Average AI Arbitrage Index: ${summary.avgAAI}/100

DEPARTMENT SPEND:
${Object.entries(summary.departmentSpend)
  .map(([dept, spend]) => `${dept}: $${spend.toLocaleString()}`)
  .join(', ')}

TOP TOOLS (by AAI score):
${summary.topTools.map((t) => `${t.tool} (AAI:${t.aai}, $${t.cost})`).join(', ')}

WORST TOOLS (by AAI score):
${summary.bottomTools.map((t) => `${t.tool} (AAI:${t.aai}, $${t.cost})`).join(', ')}

USER QUESTION: ${question}

Answer in 2-3 sentences. Be specific and quantified. If the question can't be answered from the data, say so briefly.`;

    const result = await model.generateContent(prompt);
    const answer = result.response.text();

    return NextResponse.json({ answer: answer.trim(), question });
  } catch (error: unknown) {
    console.error('Query API error:', error);
    const errMsg = String(error);
    if (errMsg.includes('429') || errMsg.includes('quota')) {
      return NextResponse.json(
        { error: 'API quota exceeded. Please wait a moment and try again.' },
        { status: 429 }
      );
    }
    if (errMsg.includes('503')) {
      return NextResponse.json(
        { error: 'Gemini API temporarily unavailable. Please retry.' },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: `Query failed: ${errMsg.slice(0, 200)}` },
      { status: 500 }
    );
  }
}
