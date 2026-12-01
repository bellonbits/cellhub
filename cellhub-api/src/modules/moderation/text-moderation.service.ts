import { Injectable } from '@nestjs/common';
import { ChristianRelevanceCategory } from '@prisma/client';

export interface TextScanResult {
  isSafe: boolean;
  isProhibited: boolean;
  needsReview: boolean;
  flaggedCategories: string[];
  relevanceCategory: ChristianRelevanceCategory;
  relevanceScore: number;
  safetyScore: number;
  reasons: string[];
}

@Injectable()
export class TextModerationService {
  // Prohibited explicit & sexual content patterns
  private readonly explicitPatterns = [
    /\b(porn|porno|pornography|xxx|nsfw|nude|nudes|nudity|erotic|gangbang|hentai|incest|pedophil|cp)\b/i,
    /\b(sex\s*video|sex\s*tape|cam\s*girl|onlyfans|escort\s*service|sugar\s*daddy|hookup)\b/i,
    /\b(penis|vagina|blowjob|dildo|orgasm|erogenous|masturbat)\b/i,
  ];

  // Prohibited graphic violence & terror patterns
  private readonly violencePatterns = [
    /\b(kill\s+yourself|go\s+die|hang\s+yourself|shoot\s+up|bomb\s+threat|massacre|decapitat|behead)\b/i,
    /\b(i\s*will\s*kill\s*you|slit\s*throat|murder\s*them|execute\s*them|terrorist\s*attack)\b/i,
    /\b(suicide\s*method|how\s*to\s*hang\s*yourself|cut\s*wrists)\b/i,
  ];

  // Harassment, hate speech & severe abuse
  private readonly harassmentPatterns = [
    /\b(doxx|doxing|leak\s*address|leak\s*phone|swat\s*him|swatting)\b/i,
    /\b(subhuman|exterminate\s*all|faggot|nigger|kike|chink|spic)\b/i,
  ];

  // Commercial & gambling spam
  private readonly commercialSpamPatterns = [
    /\b(crypto\s*airdrop|bitcoin\s*giveaway|whatsapp\s*investment|double\s*your\s*money|earn\s*\$5000\s*daily)\b/i,
    /\b(betway|1xbet|sportybet|casino|slot\s*machine|win\s*jackpot|fixed\s*matches)\b/i,
    /\b(buy\s*followers|cheap\s*likes|telegram\s*signal|binary\s*options)\b/i,
  ];

  // Christian relevance keywords and phrases
  private readonly scriptureRegex = /\b(Genesis|Exodus|Leviticus|Numbers|Deuteronomy|Joshua|Judges|Ruth|Samuel|Kings|Chronicles|Ezra|Nehemiah|Esther|Job|Psalms?|Proverbs?|Ecclesiastes|Song of Solomon|Isaiah|Jeremiah|Lamentations|Ezekiel|Daniel|Hosea|Joel|Amos|Obadiah|Jonah|Micah|Nahum|Habakkuk|Zephaniah|Haggai|Zechariah|Malachi|Matthew|Mark|Luke|John|Acts|Romans|Corinthians|Galatians|Ephesians|Philippians|Colossians|Thessalonians|Timothy|Titus|Philemon|Hebrews|James|Peter|Jude|Revelation)\s+\d+:\d+/i;

  private readonly christianKeywords = [
    'jesus', 'christ', 'god', 'lord', 'holy spirit', 'yahweh', 'amen', 'hallelujah',
    'scripture', 'bible', 'gospel', 'salvation', 'grace', 'faith', 'prayer', 'pray',
    'praying', 'intercession', 'testimony', 'fellowship', 'cell group', 'church',
    'pastor', 'discipleship', 'worship', 'praise', 'devotional', 'tithe', 'ministry',
    'evangelism', 'blessed', 'redemption', 'cross', 'resurrection', 'repentance'
  ];

  /**
   * Performs Layer 1 contextual text analysis.
   */
  async analyzeText(content: string): Promise<TextScanResult> {
    const text = content.trim();
    const flaggedCategories: string[] = [];
    const reasons: string[] = [];

    // 1. Explicit / Sexual Check
    for (const pattern of this.explicitPatterns) {
      if (pattern.test(text)) {
        flaggedCategories.push('EXPLICIT_SEXUAL');
        reasons.push('Contains prohibited sexually explicit or exploitative content.');
        break;
      }
    }

    // 2. Violence & Physical Threats Check
    for (const pattern of this.violencePatterns) {
      if (pattern.test(text)) {
        flaggedCategories.push('VIOLENCE_AND_THREATS');
        reasons.push('Contains prohibited violent threats, self-harm, or graphic violence.');
        break;
      }
    }

    // 3. Harassment & Hate Speech Check
    for (const pattern of this.harassmentPatterns) {
      if (pattern.test(text)) {
        flaggedCategories.push('HARASSMENT_AND_BULLYING');
        reasons.push('Contains prohibited targeted harassment, doxxing, or hate speech.');
        break;
      }
    }

    // 4. Commercial & Gambling Spam Check
    for (const pattern of this.commercialSpamPatterns) {
      if (pattern.test(text)) {
        flaggedCategories.push('SPAM_AND_SCAMS');
        reasons.push('Contains prohibited commercial spam, gambling, or fraudulent promotions.');
        break;
      }
    }

    // 5. Christian Relevance Classification
    const relevance = this.classifyRelevance(text);

    // Compute scores
    const isProhibited = flaggedCategories.length > 0;
    const safetyScore = isProhibited ? 0.0 : 1.0;
    const needsReview = isProhibited && !flaggedCategories.includes('EXPLICIT_SEXUAL') && !flaggedCategories.includes('VIOLENCE_AND_THREATS');

    return {
      isSafe: !isProhibited,
      isProhibited,
      needsReview,
      flaggedCategories,
      relevanceCategory: relevance.category,
      relevanceScore: relevance.score,
      safetyScore,
      reasons,
    };
  }

  /**
   * Classifies content into Christian relevance categories contextually.
   */
  private classifyRelevance(text: string): { category: ChristianRelevanceCategory; score: number } {
    const lower = text.toLowerCase();

    // Direct Scripture citation
    if (this.scriptureRegex.test(text)) {
      return { category: ChristianRelevanceCategory.BIBLE_AND_SCRIPTURE, score: 0.98 };
    }

    // Prayer request / intercession
    if (lower.includes('pray for') || lower.includes('prayer request') || lower.includes('please pray') || lower.includes('stand in prayer')) {
      return { category: ChristianRelevanceCategory.PRAYER, score: 0.95 };
    }

    // Testimony
    if (lower.includes('testimony') || lower.includes('god healed') || lower.includes('god provided') || lower.includes('what god did')) {
      return { category: ChristianRelevanceCategory.TESTIMONY, score: 0.92 };
    }

    // Worship & Music
    if (lower.includes('worship') || lower.includes('praise song') || lower.includes('hymn') || lower.includes('gospel song')) {
      return { category: ChristianRelevanceCategory.WORSHIP, score: 0.90 };
    }

    // Cell Group / Fellowship
    if (lower.includes('cell group') || lower.includes('small group') || lower.includes('fellowship meeting') || lower.includes('bible study')) {
      return { category: ChristianRelevanceCategory.CHRISTIAN_FELLOWSHIP, score: 0.93 };
    }

    // General Christian relevance keyword count
    let matches = 0;
    for (const kw of this.christianKeywords) {
      if (lower.includes(kw)) matches++;
    }

    if (matches >= 2) {
      return { category: ChristianRelevanceCategory.SPIRITUAL_GROWTH, score: 0.88 };
    } else if (matches === 1) {
      return { category: ChristianRelevanceCategory.GENERAL_PERSONAL_DISCUSSION, score: 0.75 };
    }

    // Everyday personal struggle or questions shared appropriately
    return { category: ChristianRelevanceCategory.GENERAL_PERSONAL_DISCUSSION, score: 0.65 };
  }
}
