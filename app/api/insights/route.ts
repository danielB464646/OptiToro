import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';
import { DataSummary } from '@/lib/metrics';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export interface Insight {
  id: string;
  type: 'anomaly' | 'optimization' | 'alert' | 'positive';
  title: string;
  body: string;
  severity: 'high' | 'medium' | 'low';
  metric?: string;
}

export async function POST(req: NextRequest) {
  try {
    const summary: DataSummary = await req.json();

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const flaggedUsersText = summary.flaggedUsers.length > 0
      ? `\nFLAGGED USERS (potential abuse/misuse):\n${summary.flaggedUsers.map(u =>
          `- ${u.name} (${u.dept}): Anomaly Score ${u.anomalyScore}/100 — ${u.flags.join('; ')}`
        ).join('\n')}`
      : '';

    const prompt = `You are a senior AI spend analyst at a fintech company. You analyze AI tool usage data and surface actionable financial insights for a Head of Operations.

Here is the current AI spend summary for the R&D Operations team:

OVERALL METRICS:
- Total AI Spend: $${summary.totalSpend.toLocaleString()}
- Total Hours Saved: ${summary.totalHoursSaved.toLocaleString()} hrs
- Cost Per Hour Saved (CPHS): $${summary.cphs}/hr
- Average AI Arbitrage Index (AAI, 0-100): ${summary.avgAAI}/100

DEPARTMENT SPEND BREAKDOWN:
${Object.entries(summary.departmentSpend)
  .map(([dept, spend]) => `- ${dept}: $${spend.toLocaleString()}`)
  .join('\n')}

TOP PERFORMING TOOLS (highest AAI):
${summary.topTools
  .map((t) => `- ${t.tool} (${t.dept}): AAI=${t.aai}/100, Cost=$${t.cost.toLocaleString()}, Hours Saved=${t.hours}`)
  .join('\n')}

WORST PERFORMING TOOLS (lowest AAI):
${summary.bottomTools
  .map((t) => `- ${t.tool} (${t.dept}): AAI=${t.aai}/100, Cost=$${t.cost.toLocaleString()}, Hours Saved=${t.hours}`)
  .join('\n')}
${flaggedUsersText}

DATA PERIOD: ${summary.months[0]} to ${summary.months[summary.months.length - 1]}

Generate exactly 4 insights as a JSON array. Mix: user abuse/misuse anomalies, cost optimization recommendations, positive signals, and trend alerts. Be specific with names and numbers when user data is available.

Respond ONLY with a valid JSON array — no markdown, no explanation, just raw JSON:

[
  {
    "id": "insight-1",
    "type": "anomaly" | "optimization" | "alert" | "positive",
    "title": "Short headline (max 8 words)",
    "body": "Specific, quantified insight with a concrete recommendation (2-3 sentences max)",
    "severity": "high" | "medium" | "low",
    "metric": "optional relevant metric value as a string"
  }
]`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error('No JSON array found in Gemini response');
    }

    const insights: Insight[] = JSON.parse(jsonMatch[0]);
    insights.forEach((insight, i) => {
      insight.id = `insight-${i + 1}-${Date.now()}`;
    });

    return NextResponse.json({ insights, generatedAt: new Date().toISOString() });
  } catch (error: unknown) {
    console.error('Insights API error:', error);
    const errMsg = String(error);
    if (errMsg.includes('429') || errMsg.includes('quota')) {
      return NextResponse.json(
        { error: 'API quota exceeded. Please wait a moment and try again.', details: errMsg },
        { status: 429 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to generate insights', details: errMsg },
      { status: 500 }
    );
  }
}
