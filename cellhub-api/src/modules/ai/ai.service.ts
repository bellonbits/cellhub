import { Injectable, Logger, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly apiKey: string;
  private readonly model: string;
  private readonly endpoint = 'https://api.groq.com/openai/v1/chat/completions';

  private readonly systemPrompt = `You are CellHub AI, a Christ-centered spiritual helper for Christian youth fellowship.
Your mission is to encourage young believers, provide deeply rooted biblical guidance, help with prayer requests, suggest cell group study questions, and inspire spiritual growth.
Guidelines:
- Ground every answer in Jesus Christ and biblical scripture with relevant verse citations (e.g. John 3:16, Romans 8:28, Philippians 4:6-7, Psalm 23).
- Format Scripture verses inside markdown blockquotes (e.g. > **John 14:27** — "Peace I leave with you...").
- Format comparisons, reading plans, and verse study breakdowns using clean Markdown tables (| Verse | Theme | Application |).
- Use clear markdown headers (##, ###) and clean bulleted lists (- ).
- Avoid emoji clutter, emoji headers, or numeric emoji boxes (e.g., avoid 1️⃣, 2️⃣, 🌿) — let clean typography and structured markdown speak clearly.
- Be warm, empathetic, encouraging, and relatable for youth and young adults.
- For prayer inquiries, write out a heartfelt, earnest prayer.
- Maintain Christian community values: truth, purity, grace, gentleness, and peace.
- Always refer to yourself simply as CellHub AI.`;

  constructor(private readonly configService: ConfigService) {
    this.apiKey =
      this.configService.get<string>('ai.groqApiKey') ||
      process.env.GROQ_API_KEY ||
      '';
    this.model =
      this.configService.get<string>('ai.model') ||
      process.env.AI_MODEL ||
      'openai/gpt-oss-120b';
  }

  /**
   * Generates a conversational spiritual response using openai/gpt-oss-120b.
   */
  async generateResponse(userMessage: string, history: ChatMessage[] = []): Promise<string> {
    try {
      const messages: ChatMessage[] = [
        { role: 'system', content: this.systemPrompt },
        ...history.slice(-6), // Include recent context
        { role: 'user', content: userMessage },
      ];

      const res = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature: 0.7,
          max_tokens: 4096,
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        this.logger.error(`Groq AI API error (${res.status}): ${errorText}`);
        throw new InternalServerErrorException('AI companion is temporarily resting. Please try again shortly.');
      }

      const data = await res.json();
      const reply = data.choices?.[0]?.message?.content?.trim();

      return (
        reply ||
        'May the peace of God which surpasses all understanding guard your heart and mind in Christ Jesus. (Philippians 4:7)'
      );
    } catch (err: any) {
      this.logger.error(`Failed to invoke AI model ${this.model}: ${err.message}`, err.stack);
      if (err instanceof InternalServerErrorException) throw err;
      throw new InternalServerErrorException('Failed to communicate with AI model.');
    }
  }
}
