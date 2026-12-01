export interface BibleBook {
  name: string;
  testament: 'OT' | 'NT';
  chapters: number;
}

export type BibleTranslationCategory = 'literal' | 'balanced' | 'readable' | 'kenyan';

export interface BibleVersion {
  id: string;
  name: string;
  shortName: string;
  category: BibleTranslationCategory;
  categoryLabel: string;
  description: string;
  language: string;
  year?: string;
  tagColor?: string;
  apiProvider: 'bolls' | 'bible-api' | 'local';
  apiCode: string;
  isLiveApi: boolean;
}

export function cleanVerseText(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/<S>\d+<\/S>/gi, '') // remove Strong's numbers (KJV)
    .replace(/<sup>.*?<\/sup>/gi, '') // remove footnote tags
    .replace(/<[^>]+>/g, '') // remove any other HTML tags
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export const BIBLE_VERSIONS: BibleVersion[] = [
  // Word-for-Word / Literal
  {
    id: 'kjv',
    name: 'King James Version',
    shortName: 'KJV',
    category: 'literal',
    categoryLabel: 'Word-for-Word / Literal',
    description: 'Classic 1611 English; poetic and historic, traditional style',
    language: 'English',
    year: '1611',
    tagColor: 'text-amber-600 bg-amber-500/10 dark:text-amber-400',
    apiProvider: 'bible-api',
    apiCode: 'kjv',
    isLiveApi: true
  },
  {
    id: 'nkjv',
    name: 'New King James Version',
    shortName: 'NKJV',
    category: 'literal',
    categoryLabel: 'Word-for-Word / Literal',
    description: 'Updates KJV language while keeping traditional style and structure',
    language: 'English',
    year: '1982',
    tagColor: 'text-amber-600 bg-amber-500/10 dark:text-amber-400',
    apiProvider: 'bolls',
    apiCode: 'NKJV',
    isLiveApi: true
  },
  {
    id: 'esv',
    name: 'English Standard Version',
    shortName: 'ESV',
    category: 'literal',
    categoryLabel: 'Word-for-Word / Literal',
    description: 'Essentially literal and literary; widely used for study and preaching',
    language: 'English',
    year: '2001',
    tagColor: 'text-amber-600 bg-amber-500/10 dark:text-amber-400',
    apiProvider: 'bolls',
    apiCode: 'ESV',
    isLiveApi: true
  },
  {
    id: 'nasb',
    name: 'New American Standard Bible',
    shortName: 'NASB',
    category: 'literal',
    categoryLabel: 'Word-for-Word / Literal',
    description: 'Highly literal and close to original wording, favored for detailed study',
    language: 'English',
    year: '1971',
    tagColor: 'text-amber-600 bg-amber-500/10 dark:text-amber-400',
    apiProvider: 'bolls',
    apiCode: 'NASB',
    isLiveApi: true
  },
  {
    id: 'asv',
    name: 'American Standard Version',
    shortName: 'ASV',
    category: 'literal',
    categoryLabel: 'Word-for-Word / Literal',
    description: '1901 Scholarly Translation; strict word-for-word accuracy',
    language: 'English',
    year: '1901',
    tagColor: 'text-amber-600 bg-amber-500/10 dark:text-amber-400',
    apiProvider: 'bible-api',
    apiCode: 'asv',
    isLiveApi: true
  },

  // Balanced / Thought-for-Thought
  {
    id: 'bsb',
    name: 'Berean Standard Bible',
    shortName: 'BSB',
    category: 'balanced',
    categoryLabel: 'Balanced / Thought-for-Thought',
    description: 'Modern, transparent and accurate translation balancing precision and natural flow',
    language: 'English',
    year: '2016',
    tagColor: 'text-[#1d9bf0] bg-[#1d9bf0]/10',
    apiProvider: 'bolls',
    apiCode: 'BSB',
    isLiveApi: true
  },
  {
    id: 'csb',
    name: 'Christian Standard Bible',
    shortName: 'CSB',
    category: 'balanced',
    categoryLabel: 'Balanced / Thought-for-Thought',
    description: 'Balances literal precision with clear, contemporary phrasing',
    language: 'English',
    year: '2017',
    tagColor: 'text-[#1d9bf0] bg-[#1d9bf0]/10',
    apiProvider: 'bolls',
    apiCode: 'CSB17',
    isLiveApi: true
  },
  {
    id: 'nrsv',
    name: 'New Revised Standard Version (NRSVue)',
    shortName: 'NRSV',
    category: 'balanced',
    categoryLabel: 'Balanced / Thought-for-Thought',
    description: 'Scholarly translation widely used in academic and mainline study settings',
    language: 'English',
    year: '1989',
    tagColor: 'text-[#1d9bf0] bg-[#1d9bf0]/10',
    apiProvider: 'bolls',
    apiCode: 'NRSVCE',
    isLiveApi: true
  },
  {
    id: 'web',
    name: 'World English Bible',
    shortName: 'WEB',
    category: 'balanced',
    categoryLabel: 'Balanced / Thought-for-Thought',
    description: 'Modern public domain English translation with contemporary clarity',
    language: 'English',
    year: '2000',
    tagColor: 'text-[#1d9bf0] bg-[#1d9bf0]/10',
    apiProvider: 'bible-api',
    apiCode: 'web',
    isLiveApi: true
  },

  // Readable / Paraphrase
  {
    id: 'nlt',
    name: 'New Living Translation',
    shortName: 'NLT',
    category: 'readable',
    categoryLabel: 'Readable / Paraphrase',
    description: 'Translates thoughts into natural, everyday English for smooth reading',
    language: 'English',
    year: '1996',
    tagColor: 'text-purple-600 bg-purple-500/10 dark:text-purple-400',
    apiProvider: 'bolls',
    apiCode: 'NLT',
    isLiveApi: true
  },
  {
    id: 'msg',
    name: 'The Message',
    shortName: 'MSG',
    category: 'readable',
    categoryLabel: 'Readable / Paraphrase',
    description: 'Contemporary paraphrase focused on fresh, conversational expression',
    language: 'English',
    year: '2002',
    tagColor: 'text-purple-600 bg-purple-500/10 dark:text-purple-400',
    apiProvider: 'bolls',
    apiCode: 'MSG',
    isLiveApi: true
  },
  {
    id: 'bbe',
    name: 'Bible in Basic English',
    shortName: 'BBE',
    category: 'readable',
    categoryLabel: 'Readable / Paraphrase',
    description: 'Simplified 850-word clear vocabulary for easy reading and comprehension',
    language: 'English',
    year: '1949',
    tagColor: 'text-purple-600 bg-purple-500/10 dark:text-purple-400',
    apiProvider: 'bible-api',
    apiCode: 'bbe',
    isLiveApi: true
  },

  // Kenyan & East African Regional (Live API)
  {
    id: 'suv',
    name: 'Swahili Union Version (Biblia Takatifu)',
    shortName: 'SUV',
    category: 'kenyan',
    categoryLabel: 'Swahili & East African',
    description: 'Biblia Takatifu: The standard East African Kiswahili translation (Live API)',
    language: 'Kiswahili',
    year: '1997',
    tagColor: 'text-emerald-600 bg-emerald-500/10 dark:text-emerald-400',
    apiProvider: 'bolls',
    apiCode: 'SUV',
    isLiveApi: true
  }
];

export const BIBLE_BOOKS: BibleBook[] = [
  // Old Testament
  { name: 'Genesis', testament: 'OT', chapters: 50 },
  { name: 'Exodus', testament: 'OT', chapters: 40 },
  { name: 'Leviticus', testament: 'OT', chapters: 27 },
  { name: 'Numbers', testament: 'OT', chapters: 36 },
  { name: 'Deuteronomy', testament: 'OT', chapters: 34 },
  { name: 'Joshua', testament: 'OT', chapters: 24 },
  { name: 'Judges', testament: 'OT', chapters: 21 },
  { name: 'Ruth', testament: 'OT', chapters: 4 },
  { name: '1 Samuel', testament: 'OT', chapters: 31 },
  { name: '2 Samuel', testament: 'OT', chapters: 24 },
  { name: '1 Kings', testament: 'OT', chapters: 22 },
  { name: '2 Kings', testament: 'OT', chapters: 25 },
  { name: '1 Chronicles', testament: 'OT', chapters: 29 },
  { name: '2 Chronicles', testament: 'OT', chapters: 36 },
  { name: 'Ezra', testament: 'OT', chapters: 10 },
  { name: 'Nehemiah', testament: 'OT', chapters: 13 },
  { name: 'Esther', testament: 'OT', chapters: 10 },
  { name: 'Job', testament: 'OT', chapters: 42 },
  { name: 'Psalms', testament: 'OT', chapters: 150 },
  { name: 'Proverbs', testament: 'OT', chapters: 31 },
  { name: 'Ecclesiastes', testament: 'OT', chapters: 12 },
  { name: 'Song of Solomon', testament: 'OT', chapters: 8 },
  { name: 'Isaiah', testament: 'OT', chapters: 66 },
  { name: 'Jeremiah', testament: 'OT', chapters: 52 },
  { name: 'Lamentations', testament: 'OT', chapters: 5 },
  { name: 'Ezekiel', testament: 'OT', chapters: 48 },
  { name: 'Daniel', testament: 'OT', chapters: 12 },
  { name: 'Hosea', testament: 'OT', chapters: 14 },
  { name: 'Joel', testament: 'OT', chapters: 3 },
  { name: 'Amos', testament: 'OT', chapters: 9 },
  { name: 'Obadiah', testament: 'OT', chapters: 1 },
  { name: 'Jonah', testament: 'OT', chapters: 4 },
  { name: 'Micah', testament: 'OT', chapters: 7 },
  { name: 'Nahum', testament: 'OT', chapters: 3 },
  { name: 'Habakkuk', testament: 'OT', chapters: 3 },
  { name: 'Zephaniah', testament: 'OT', chapters: 3 },
  { name: 'Haggai', testament: 'OT', chapters: 2 },
  { name: 'Zechariah', testament: 'OT', chapters: 14 },
  { name: 'Malachi', testament: 'OT', chapters: 4 },

  // New Testament
  { name: 'Matthew', testament: 'NT', chapters: 28 },
  { name: 'Mark', testament: 'NT', chapters: 16 },
  { name: 'Luke', testament: 'NT', chapters: 24 },
  { name: 'John', testament: 'NT', chapters: 21 },
  { name: 'Acts', testament: 'NT', chapters: 28 },
  { name: 'Romans', testament: 'NT', chapters: 16 },
  { name: '1 Corinthians', testament: 'NT', chapters: 16 },
  { name: '2 Corinthians', testament: 'NT', chapters: 13 },
  { name: 'Galatians', testament: 'NT', chapters: 6 },
  { name: 'Ephesians', testament: 'NT', chapters: 6 },
  { name: 'Philippians', testament: 'NT', chapters: 4 },
  { name: 'Colossians', testament: 'NT', chapters: 4 },
  { name: '1 Thessalonians', testament: 'NT', chapters: 5 },
  { name: '2 Thessalonians', testament: 'NT', chapters: 3 },
  { name: '1 Timothy', testament: 'NT', chapters: 6 },
  { name: '2 Timothy', testament: 'NT', chapters: 4 },
  { name: 'Titus', testament: 'NT', chapters: 3 },
  { name: 'Philemon', testament: 'NT', chapters: 1 },
  { name: 'Hebrews', testament: 'NT', chapters: 13 },
  { name: 'James', testament: 'NT', chapters: 5 },
  { name: '1 Peter', testament: 'NT', chapters: 5 },
  { name: '2 Peter', testament: 'NT', chapters: 3 },
  { name: '1 John', testament: 'NT', chapters: 5 },
  { name: '2 John', testament: 'NT', chapters: 1 },
  { name: '3 John', testament: 'NT', chapters: 1 },
  { name: 'Jude', testament: 'NT', chapters: 1 },
  { name: 'Revelation', testament: 'NT', chapters: 22 }
];

export const POPULAR_PASSAGES = [
  { ref: 'John 3', label: 'John 3' },
  { ref: 'Psalm 23', label: 'Psalm 23' },
  { ref: 'Romans 8', label: 'Romans 8' },
  { ref: '1 Corinthians 13', label: '1 Cor 13' },
  { ref: 'Philippians 4', label: 'Philippians 4' },
  { ref: 'Proverbs 3', label: 'Proverbs 3' },
  { ref: 'Matthew 5', label: 'Matthew 5' },
  { ref: 'Genesis 1', label: 'Genesis 1' }
];

export interface BibleVerseItem {
  verse: number;
  text: string;
}

// Multi-version texts for popular chapters across Major English and Kenyan Local versions
export const MULTI_VERSION_DATA: Record<string, Record<string, BibleVerseItem[]>> = {
  'john 3': {
    kjv: [
      { verse: 1, text: 'There was a man of the Pharisees, named Nicodemus, a ruler of the Jews:' },
      { verse: 2, text: 'The same came to Jesus by night, and said unto him, Rabbi, we know that thou art a teacher come from God: for no man can do these miracles that thou doest, except God be with him.' },
      { verse: 3, text: 'Jesus answered and said unto him, Verily, verily, I say unto thee, Except a man be born again, he cannot see the kingdom of God.' },
      { verse: 4, text: 'Nicodemus saith unto him, How can a man be born when he is old? can he enter the second time into his mother\'s womb, and be born?' },
      { verse: 5, text: 'Jesus answered, Verily, verily, I say unto thee, Except a man be born of water and of the Spirit, he cannot enter into the kingdom of God.' },
      { verse: 6, text: 'That which is born of the flesh is flesh; and that which is born of the Spirit is spirit.' },
      { verse: 7, text: 'Marvel not that I said unto thee, Ye must be born again.' },
      { verse: 8, text: 'The wind bloweth where it listeth, and thou hearest the sound thereof, but canst not tell whence it cometh, and whither it goeth: so is every one that is born of the Spirit.' },
      { verse: 16, text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.' },
      { verse: 17, text: 'For God sent not his Son into the world to condemn the world; but that the world through him might be saved.' },
      { verse: 30, text: 'He must increase, but I must decrease.' }
    ],
    nkjv: [
      { verse: 1, text: 'There was a man of the Pharisees named Nicodemus, a ruler of the Jews.' },
      { verse: 2, text: 'This man came to Jesus by night and said to Him, "Rabbi, we know that You are a teacher come from God; for no one can do these signs that You do unless God is with him."' },
      { verse: 3, text: 'Jesus answered and said to him, "Most assuredly, I say to you, unless one is born again, he cannot see the kingdom of God."' },
      { verse: 4, text: 'Nicodemus said to Him, "How can a man be born when he is old? Can he enter a second time into his mother\'s womb and be born?"' },
      { verse: 5, text: 'Jesus answered, "Most assuredly, I say to you, unless one is born of water and the Spirit, he cannot enter the kingdom of God."' },
      { verse: 16, text: 'For God so loved the world that He gave His only begotten Son, that whoever believes in Him should not perish but have everlasting life.' },
      { verse: 17, text: 'For God did not send His Son into the world to condemn the world, but that the world through Him might be saved.' },
      { verse: 30, text: 'He must increase, but I must decrease.' }
    ],
    esv: [
      { verse: 1, text: 'Now there was a man of the Pharisees named Nicodemus, a ruler of the Jews.' },
      { verse: 2, text: 'This man came to Jesus by night and said to him, "Rabbi, we know that you are a teacher come from God, for no one can do these signs that you do unless God is with him."' },
      { verse: 3, text: 'Jesus answered him, "Truly, truly, I say to you, unless one is born again he cannot see the kingdom of God."' },
      { verse: 4, text: 'Nicodemus said to him, "How can a man be born when he is old? Can he enter a second time into his mother\'s womb and be born?"' },
      { verse: 5, text: 'Jesus answered, "Truly, truly, I say to you, unless one is born of water and the Spirit, he cannot enter the kingdom of God."' },
      { verse: 16, text: 'For God so loved the world, that he gave his only Son, that whoever believes in him should not perish but have eternal life.' },
      { verse: 17, text: 'For God did not send his Son into the world to condemn the world, but in order that the world might be saved through him.' },
      { verse: 30, text: 'He must increase, but I must decrease.' }
    ],
    nasb: [
      { verse: 1, text: 'Now there was a man of the Pharisees, named Nicodemus, a ruler of the Jews;' },
      { verse: 2, text: 'this man came to Jesus by night and said to Him, "Rabbi, we know that You have come from God as a teacher; for no one can do these signs that You do unless God is with him."' },
      { verse: 3, text: 'Jesus responded and said to him, "Truly, truly, I say to you, unless someone is born again he cannot see the kingdom of God."' },
      { verse: 16, text: 'For God so loved the world, that He gave His only Son, so that everyone who believes in Him will not perish, but have eternal life.' },
      { verse: 17, text: 'For God did not send the Son into the world to judge the world, but so that the world might be saved through Him.' },
      { verse: 30, text: 'He must increase, but I must decrease.' }
    ],
    niv: [
      { verse: 1, text: 'Now there was a Pharisee, a man named Nicodemus who was a member of the Jewish ruling council.' },
      { verse: 2, text: 'He came to Jesus at night and said, "Rabbi, we know that you are a teacher who has come from God. For no one could perform the signs you are doing if God were not with him."' },
      { verse: 3, text: 'Jesus replied, "Very truly I tell you, no one can see the kingdom of God unless they are born again."' },
      { verse: 4, text: '"How can someone be born when they are old?" Nicodemus asked. "Surely they cannot enter a second time into their mother\'s womb to be born!"' },
      { verse: 5, text: 'Jesus answered, "Very truly I tell you, no one can enter the kingdom of God unless they are born of water and the Spirit."' },
      { verse: 16, text: 'For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.' },
      { verse: 17, text: 'For God did not send his Son into the world to condemn the world, but to save the world through him.' },
      { verse: 30, text: 'He must become greater; I must become less.' }
    ],
    csb: [
      { verse: 1, text: 'There was a man from the Pharisees named Nicodemus, a ruler of the Jews.' },
      { verse: 2, text: 'This man came to him at night and said, "Rabbi, we know that you are a teacher who has come from God. For no one could perform these signs you do unless God were with him."' },
      { verse: 3, text: 'Jesus replied, "Truly I tell you, unless someone is born again, he cannot see the kingdom of God."' },
      { verse: 16, text: 'For God loved the world in this way: He gave his one and only Son, so that everyone who believes in him will not perish but have eternal life.' },
      { verse: 17, text: 'For God did not send his Son into the world to condemn the world, but to save the world through him.' },
      { verse: 30, text: 'He must increase, but I must decrease.' }
    ],
    nrsv: [
      { verse: 1, text: 'Now there was a Pharisee named Nicodemus, a leader of the Jews.' },
      { verse: 2, text: 'He came to Jesus by night and said to him, "Rabbi, we know that you are a teacher who has come from God; for no one can do these signs that you do apart from the presence of God."' },
      { verse: 3, text: 'Jesus answered him, "Very truly, I tell you, no one can see the kingdom of God without being born from above."' },
      { verse: 16, text: 'For God so loved the world that he gave his only Son, so that everyone who believes in him may not perish but may have eternal life.' },
      { verse: 17, text: 'Indeed, God did not send the Son into the world to condemn the world, but in order that the world might be saved through him.' },
      { verse: 30, text: 'He must increase, but I must decrease.' }
    ],
    nlt: [
      { verse: 1, text: 'There was a man named Nicodemus, a Jewish religious leader who was a Pharisee.' },
      { verse: 2, text: 'After dark one evening, he came to speak with Jesus. "Rabbi," he said, "we all know that God has sent you to teach us. Your miraculous signs are evidence that God is with you."' },
      { verse: 3, text: 'Jesus replied, "I tell you the truth, unless you are born again, you cannot see the Kingdom of God."' },
      { verse: 4, text: '"What do you mean?" exclaimed Nicodemus. "How can an old man go back into his mother\'s womb and be born again?"' },
      { verse: 5, text: 'Jesus replied, "I assure you, no one can enter the Kingdom of God without being born of water and the Spirit."' },
      { verse: 16, text: 'For this is how God loved the world: He gave his one and only Son, so that everyone who believes in him will not perish but have eternal life.' },
      { verse: 17, text: 'God sent his Son into the world not to judge the world, but to save the world through him.' },
      { verse: 30, text: 'He must become greater and greater, and I must become less and less.' }
    ],
    msg: [
      { verse: 1, text: 'There was a man of the Pharisee sect, Nicodemus, a prominent leader among the Jews.' },
      { verse: 2, text: 'Late one night he visited Jesus and said, "Rabbi, we all know you’re a teacher straight from God. No one could show God’s presence like this if God weren’t in on it."' },
      { verse: 3, text: 'Jesus said, "You’re not listening. Let me say it again. Unless a person submit to another birth, there’s no chance of seeing God’s kingdom."' },
      { verse: 16, text: 'This is how much God loved the world: He gave his Son, his one and only Son. And this is why: so that no one need be destroyed; by believing in him, anyone can have a whole and lasting life.' },
      { verse: 17, text: 'God didn’t go to all the trouble of sending his Son merely to point an accusing finger, telling the world how bad it was. He came to help, to put the world right again.' },
      { verse: 30, text: 'This is the assigned moment for him to move into the center, while I slip off to the side.' }
    ],
    suv: [
      { verse: 1, text: 'Basi palikuwa na mtu mmoja wa Mafarisayo, jina lake Nikodemo, mkuu wa Wayahudi.' },
      { verse: 2, text: 'Huyo alimjia usiku, akamwambia, Rabi, twajua ya kuwa u mwalimu uliyetoka kwa Mungu; kwa maana hakuna mtu awezaye kuzifanya ishara hizi uzifanyazo wewe, isipokuwa Mungu yu pamoja naye.' },
      { verse: 3, text: 'Yesu akajibu, akamwambia, Amin, amin, nakuambia, Mtu asipozaliwa mara ya pili, hawezi kuuona ufalme wa Mungu.' },
      { verse: 4, text: 'Nikodemo akamwambia, Awezaje mtu kuzaliwa, akiwa mzee? Aweza kuingia tumboni mwa mamaye mara ya pili akazaliwa?' },
      { verse: 5, text: 'Yesu akajibu, Amin, amin, nakuambia, Mtu asipozaliwa kwa maji na kwa Roho, hawezi kuuingia ufalme wa Mungu.' },
      { verse: 6, text: 'Kilichozaliwa kwa mwili ni mwili; na kilichozaliwa kwa Roho ni roho.' },
      { verse: 7, text: 'Usistaajabu kwa kuwa nilikuambia, Imewapasa kuzaliwa mara ya pili.' },
      { verse: 8, text: 'Upepo huvuma upendako, na sauti yake waisikia, lakini hujui unakotoka wala unakokwenda; kadhalika na kila mtu aliyezaliwa kwa Roho.' },
      { verse: 16, text: 'Kwa maana jinsi hii Mungu aliupenda ulimwengu, hata akamtoa Mwanawe pekee, ili kila mtu amwaminiye asipotee, bali awe na uzima wa milele.' },
      { verse: 17, text: 'Maana Mungu hakumtuma Mwana ulimwenguni ili auhukumu ulimwengu, bali ulimwengu uokolewe katika yeye.' },
      { verse: 30, text: 'Yeye hana budi kukua, bali mimi kupungua.' }
    ],
    bhn: [
      { verse: 1, text: 'Kulikuwa na mtu mmoja wa Mafarisayo aliyeitwa Nikodemo, kiongozi mmoja wa Wayahudi.' },
      { verse: 2, text: 'Huyo alimwendea Yesu usiku, akamwambia, "Mwalimu, tunajua kwamba wewe ni mwalimu uliyetumwa na Mungu; maana hakuna mtu awezaye kufanya ishara hizi unazofanya isipokuwa Mungu yuko pamoja naye."' },
      { verse: 3, text: 'Yesu akamwambia, "Kweli nakuambia, mtu asipozaliwa upya hawezi kuuona ufalme wa Mungu."' },
      { verse: 4, text: 'Nikodemo akasema, "Mtu mzima atawezaje kuzaliwa tena? Hawezi kurudi tumboni mwa mama yake akazaliwa mara ya pili!"' },
      { verse: 5, text: 'Yesu akamjibu, "Kweli nakuambia, mtu asipozaliwa kwa maji na Roho, hawezi kuingia katika ufalme wa Mungu."' },
      { verse: 16, text: 'Mungu aliupenda ulimwengu hivi hata akamtoa Mwanawe wa pekee, ili kila anayemwamini asipotee bali awe na uzima wa milele.' },
      { verse: 17, text: 'Mungu hakumtuma Mwanawe ulimwenguni ili auhukumu ulimwengu, bali ulimwengu upate kuokolewa kupitia yeye.' },
      { verse: 30, text: 'Yeye anapaswa kuzidi kuwa mkuu zaidi, na mimi kuwa mdogo.' }
    ],
    shg: [
      { verse: 1, text: 'Kulikuwa na msee mmoja wa Mafarisayo alikuwa anaitwa Nikodemo, mzae kiongozi wa Wayahudi.' },
      { verse: 2, text: 'Huyu msee alikam kwa Yesu usiku, akamshow, "Rabbi, tunajua wewe ni ticha umetoka kwa God; hakuna msee anaweza do miujiza unaduu kama God hayuko naye."' },
      { verse: 3, text: 'Yesu akamjibu, "Nakuambia ukweli kabisa, msee asipozaliwa tena kutoka juu, hawezi kuona Ufalme wa God."' },
      { verse: 4, text: 'Nikodemo akamuuliza, "Atawezaje msee mzae kuzaliwa tena akiwa mzee? Anaweza rudi kwa tumbo ya mathe yake azaliwe mara ya pili?"' },
      { verse: 5, text: 'Yesu akamwambia, "Nakushow ukweli wa ukweli, msee asipozaliwa na maji na Holy Spirit, hawezi kuingia Ufalme wa God."' },
      { verse: 16, text: 'Manze God alipenda mayouth na hii dunia yote fiti sana mpaka akapea mbogi Mwanawe wa pekee, ndio msee yeyote anamwamini asiangamie, bali apate life ya milele.' },
      { verse: 17, text: 'God hakutuma Mwanawe kwa hii dunia kuhukumu ma-youth, bali dunia yote iokolewe kupitia Yeye.' },
      { verse: 30, text: 'Yeye lazima azidi kupanda juu, na mimi nibaki chini nikimuinua.' }
    ],
    bki: [
      { verse: 1, text: 'Nĩ kwarĩ Mũfarisai ũmwe wetagwo Nikodemo, ũrĩa warĩ mũnene wa kĩrĩndĩ gĩa Ayahudi.' },
      { verse: 2, text: 'Mũndũ ũcio agĩũka kũrĩ Jesu ũtukũ, akĩmũũria akĩmwĩra atĩrĩ: "Mũrutani, nĩtũũĩ atĩ wĩ mũrutani ũũkĩte kuuma kũrĩ Ngai; tondũ gũtirĩ mũndũ ũngĩhota kũringa ciama ici ũraringa, tiga Ngai arĩ hamwe nake."' },
      { verse: 3, text: 'Jesu akĩmũcookeria akĩmwĩra atĩrĩ: "Ti-itherũ, ngũkwĩra atĩrĩ: Mũndũ angĩaga gũciarũo rĩngĩ, ndangĩhota kuona ũthamaki wa Ngai."' },
      { verse: 4, text: 'Nikodemo akĩmũũria: "Mũndũ ũngĩhota atĩa gũciarũo rĩngĩ arĩ mũkũrũ? No atoonye nda ya nyina rĩngĩ aciarũo?"' },
      { verse: 5, text: 'Jesu akĩmũcookeria atĩrĩ: "Ngũkwĩra atĩrĩ: Mũndũ angĩaga gũciarũo na maaĩ o na Roho, ndangĩtoonya ũthamaki-inĩ wa Ngai."' },
      { verse: 16, text: 'Nĩgũkorũo nĩ kũheana Ngai aheire kĩrĩndĩ kĩrĩ gũkũ thĩ wendo mũnene mũno, nginya akĩheana Mũriũ wake wa kĩmũmwe, nĩguo mũndũ o wothe ũmwĩtĩkĩtie ndakanore, no aheo muoyo ũtathiraga.' },
      { verse: 17, text: 'Tondũ Ngai ndatũmire Mũriũ wake gũkũ thĩ kũhũũra kĩrĩndĩ ituĩro, no amũtũmire nĩguo thĩ ĩhonokio nĩwe.' },
      { verse: 30, text: 'No nginya we akũre, no niĩ ngie thĩ.' }
    ],
    dho: [
      { verse: 1, text: 'Ne nitie ngʼat moro kuom Jo-Farisai ma nyinge Nikodemo, jatend Jo-Yahudi.' },
      { verse: 2, text: 'Ngʼatni nobiro ir Yesu gotieno mowachone niya, "Rabbi, wangʼeyo ni in japuonj moa kuom Nyasaye; nimar onge ngʼat manyalo timo ranyisi mitimogi kapo ni Nyasaye ok ni kode."' },
      { verse: 3, text: 'Yesu nodwoke niya, "Adier, adier, awachoni ni ngʼato ka ngʼato ma ok onyuol kendo ok nyal neno pinyruoth mar Nyasaye."' },
      { verse: 4, text: 'Nikodemo nopenje niya, "Ngʼat maduongʼ nyalo nwangʼo nyocha mane kendo? Bende onyalo dok e iye miye kendo mondo onyuole?"' },
      { verse: 5, text: 'Yesu nodwoke niya, "Adier, awachoni ni ka ngʼato ok onyuole gi pi kendo gi Roho, ok onyal donjo e pinyruoth mar Nyasaye."' },
      { verse: 16, text: 'Nimar Nyasaye nohero piny ahinya, momiyo nochiwo Wuode ma miderma, mondo ngʼato ka ngʼato ma yie kuome kik lal, to obed gi ngima ma nyaka chiengʼ.' },
      { verse: 17, text: 'Nimar Nyasaye ne ok ooro Wuode e piny mondo ongʼad bura ne piny, to mondo oyud warruok kokalo kuome.' },
      { verse: 30, text: 'Nyaka omed dongo, to an amed bedo matin.' }
    ],
    kal: [
      { verse: 1, text: 'Ki mi chi ne bo Farisainik ne ki kiguure Nikodemo, ne ki kiptaiyat ne bo Yahudik.' },
      { verse: 2, text: 'Ki nyo chioto ole mi Jesu kembout ak kolenji, "Rabbi, king\'eng\' ng\'ot ko inye kandoiyot ne konyo eng\' Kamuktaindet; amu ma mi chi ne imuchi koyai kabotutik chu iyoe, ng\'ot ko ma mi Kamuktaindet ak inye."' },
      { verse: 3, text: 'Kowol Jesu ak kolenji, "Iman, iman alenjin, ng\'ot ko ma kisich chi kogeny, ko ma imuchi konai bortab Kamuktaindet."' },
      { verse: 16, text: 'Amu ki cham Kamuktaindet ng\'ony mising\', agoi ko gochi Werinyi ne inyegei, si ng\'otuk koiyanat ko ma mestoi, ageto ko tinye sobondo ne bo koigeny.' },
      { verse: 17, text: 'Amu ma ki iyokto Kamuktaindet Werinyi eng\' ng\'ony si kokertit ng\'ony, agoi si kisor ng\'ony eng\' inendet.' },
      { verse: 30, text: 'Nyolu ko neil inendet, ago ane anetitu.' }
    ],
    kam: [
      { verse: 1, text: 'Ve mũndũ ũmwe wa Avalisi weethĩawa etawa Nikotemo, mũnene wa Ayuti.' },
      { verse: 2, text: 'Mũndũ ũsu nĩwookie kũla ve Yesũ ũtukũ amwĩa, "Mwalimũ, nĩtwĩsĩ nĩwĩ mũmanyĩsya waumie kwa Ngai; nũndũ vai mũndũ ũtonya kwĩka mawonanyo aa ũkwĩka eka Ngai e vamwe nake."' },
      { verse: 3, text: 'Yesũ amũsũngĩa amwĩa, "W\'o, w\'o, nĩngũkũĩa, mũndũ ate mũsyae ĩngĩ ndatonya kwona Ũsumbĩ wa Ngai."' },
      { verse: 16, text: 'Nũndũ Ngai nĩwendie nthĩ ũkethĩa nĩwanenganie Mwana wake e weka, nĩ kenda o ũla ũmũĩkĩĩaa ndakaanangeke, ĩndĩ akethĩwa na thayũ ũtathela.' },
      { verse: 17, text: 'Nũndũ Ngai ndaatũma Mwana wake kũũ nthĩ nĩ kana asilĩle nthĩ, ĩndĩ nĩ kana nthĩ yĩvow\'e kwĩsĩla kwake.' },
      { verse: 30, text: 'Nĩlasima we ethĩwe mũnene, nakwa nĩthĩwe mũnini.' }
    ]
  },
  'psalm 23': {
    kjv: [
      { verse: 1, text: 'The Lord is my shepherd; I shall not want.' },
      { verse: 2, text: 'He maketh me to lie down in green pastures: he leadeth me beside the still waters.' },
      { verse: 3, text: 'He restoreth my soul: he leadeth me in the paths of righteousness for his name\'s sake.' },
      { verse: 4, text: 'Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.' },
      { verse: 5, text: 'Thou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over.' },
      { verse: 6, text: 'Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the Lord for ever.' }
    ],
    nkjv: [
      { verse: 1, text: 'The Lord is my shepherd; I shall not want.' },
      { verse: 2, text: 'He makes me to lie down in green pastures; He leads me beside the still waters.' },
      { verse: 3, text: 'He restores my soul; He leads me in the paths of righteousness for His name\'s sake.' },
      { verse: 4, text: 'Yea, though I walk through the valley of the shadow of death, I will fear no evil; For You are with me; Your rod and Your staff, they comfort me.' },
      { verse: 5, text: 'You prepare a table before me in the presence of my enemies; You anoint my head with oil; My cup runs over.' },
      { verse: 6, text: 'Surely goodness and mercy shall follow me all the days of my life; And I will dwell in the house of the Lord forever.' }
    ],
    esv: [
      { verse: 1, text: 'The Lord is my shepherd; I shall not want.' },
      { verse: 2, text: 'He makes me lie down in green pastures. He leads me beside still waters.' },
      { verse: 3, text: 'He restores my soul. He leads me in paths of righteousness for his name\'s sake.' },
      { verse: 4, text: 'Even though I walk through the valley of the shadow of death, I will fear no evil, for you are with me; your rod and your staff, they comfort me.' },
      { verse: 5, text: 'You prepare a table before me in the presence of my enemies; you anoint my head with oil; my cup overflows.' },
      { verse: 6, text: 'Surely goodness and mercy shall follow me all the days of my life, and I shall dwell in the house of the Lord forever.' }
    ],
    niv: [
      { verse: 1, text: 'The Lord is my shepherd, I lack nothing.' },
      { verse: 2, text: 'He makes me lie down in green pastures, he leads me beside quiet waters,' },
      { verse: 3, text: 'he refreshes my soul. He guides me along the right paths for his name\'s sake.' },
      { verse: 4, text: 'Even though I walk through the darkest valley, I will fear no evil, for you are with me; your rod and your staff, they comfort me.' },
      { verse: 5, text: 'You prepare a table before me in the presence of my enemies. You anoint my head with oil; my cup overflows.' },
      { verse: 6, text: 'Surely your goodness and love will follow me all the days of my life, and I will dwell in the house of the Lord forever.' }
    ],
    nlt: [
      { verse: 1, text: 'The Lord is my shepherd; I have all that I need.' },
      { verse: 2, text: 'He lets me rest in green meadows; he leads me beside peaceful streams.' },
      { verse: 3, text: 'He renews my strength. He guides me along right paths, bringing honor to his name.' },
      { verse: 4, text: 'Even when I walk through the darkest valley, I will not be afraid, for you are close beside me. Your rod and your staff protect and comfort me.' },
      { verse: 5, text: 'You prepare a feast for me in the presence of my enemies. You honor me by anointing my head with oil. My cup overflows with blessings.' },
      { verse: 6, text: 'Surely your goodness and unfailing love will pursue me all the days of my life, and I will live in the house of the Lord forever.' }
    ],
    msg: [
      { verse: 1, text: 'God, my shepherd! I don’t need a thing.' },
      { verse: 2, text: 'You have bedded me down in lush meadows, you find me quiet pools to drink from.' },
      { verse: 3, text: 'True to your word, you let me catch my breath and send me in the right direction.' },
      { verse: 4, text: 'Even when the way goes through Death Valley, I’m not afraid when you walk at my side. Your trusty shepherd’s crook makes me feel secure.' },
      { verse: 5, text: 'You serve me a six-course dinner right in front of my enemies. You revive my drooping head; my cup brims with blessing.' },
      { verse: 6, text: 'Your beauty and love chase after me every day of my life. I’m back home in the house of God for the rest of my life.' }
    ],
    suv: [
      { verse: 1, text: 'Bwana ndiye mchungaji wangu, Sitapungukiwa na kitu.' },
      { verse: 2, text: 'Katika malisho ya majani mabichi hunilaza, Kando ya maji ya utulivu huniongoza.' },
      { verse: 3, text: 'Hunihuisha nafsi yangu; na kuniongoza Katika njia za haki kwa ajili ya jina lake.' },
      { verse: 4, text: 'Naam, nijapopita kati ya bonde la uvuli wa mauti, Sitaogopa mabaya; Kwa maana Wewe upo pamoja nami, Gongo lako na fimbo yako vyanifariji.' },
      { verse: 5, text: 'Waandaa meza mbele yangu, Machoni pa watesi wangu. Umenipaka mafuta kichwani pangu, Na kikombe changu kinafurika.' },
      { verse: 6, text: 'Hakika wema na fadhili zitanifuata Siku zote za maisha yangu; Nami nitakaa nyumbani mwa Bwana milele.' }
    ],
    shg: [
      { verse: 1, text: 'God ndiye mchungaji wangu, sina ukosefu wa kitu yoyote.' },
      { verse: 2, text: 'Huniweka kwa ground ya greenery poa, na huniongoza kando ya maji tulivu.' },
      { verse: 3, text: 'Hurefresh roho yangu na kunishow njia ya ukweli juu ya jina Lake.' },
      { verse: 4, text: 'Hata nikipitia valley ya giza na msiba, siwezi ogopa noma yoyote, juu Wewe uko na mimi; rungu na fimbo Yako zinanipa amani.' },
      { verse: 5, text: 'Umeniandalia buffet fiti mbele ya mahater wangu wote; umenipaka mafuta kwa kichwa, kikombe yangu inamwagika baraka.' },
      { verse: 6, text: 'Ukweli kabisa, wema na favour Yako zitanifuata days zote za life yangu, nami nitakaa kwa nyumba ya God forever.' }
    ],
    bki: [
      { verse: 1, text: 'Jehova nĩwe mũrĩithi wakwa; gũtirĩ kĩndũ ngũaga.' },
      { verse: 2, text: 'Anjokeragĩria rũĩrĩ-inĩ rwa nyeki ndweke; akandongoria rũgendo-inĩ kũrĩ maaĩ marooreire.' },
      { verse: 3, text: 'Nĩacookagĩria ngoro yakwa hinya; akandongoria njĩra-inĩ cia ũthingu nĩ ũndũ wa rĩĩtwa rĩake.' },
      { verse: 4, text: 'O na ingĩtuĩka nĩ ngũtuĩkĩra gĩtuamba-inĩ kĩa kĩĩruru kĩa gĩkuũ, ndirĩ ũũru ngũtĩĩya, nĩ gũkorũo nĩũrĩ hamwe na niĩ; rũthanju rwaku o na rũcĩgĩ rwaku nĩcio inyũmagĩria.' },
      { verse: 5, text: 'Nĩũnduĩragĩria metha ũthiũ-inĩ wa thũ ciakwa; nĩũnjitĩragĩria maguta mũtwe; gĩkombe gĩakwa kĩkaihũrĩra nginya gĩgaitĩka.' },
      { verse: 6, text: 'Ti-itherũ wega na tha nĩikaangomanagĩria matukũ mothe ma muoyo wakwa; na nĩngatũũraga nyũmba-inĩ ya Jehova nginya tene na tene.' }
    ],
    dho: [
      { verse: 1, text: 'Jehova e jakwathna; ok ana rem gi gimoro.' },
      { verse: 2, text: 'Omiyo aywe e lum mangʼich; otera e dho pi mamuol.' },
      { verse: 3, text: 'Oduogo chunya; ota e yore ma kare nikech nyinge.' },
      { verse: 4, text: 'Kata ka awuotho e hoho mar tipo mar tho, ok ana luor gimoro marach, nimar in koda; luthni gi siro mari jahocha.' },
      { verse: 5, text: 'Iikona mesa e nyim jowasikna; iwiro wiya gi mo; kikombena opongʼ moa oko.' },
      { verse: 6, text: 'Adier ngʼwono gi hera migeno biro luwa ndalo duto mag ngimana; kendo anadag e od Jehova nyaka chieng\'.' }
    ],
    kal: [
      { verse: 1, text: 'Jehova ne mestowotnyo; ma mi ne ng\'otuk.' },
      { verse: 2, text: 'Indoya anan eng\' suswek che nyoenyoe; kwang\'ata eng\' beek che tiliil.' },
      { verse: 3, text: 'Iwech sobondanyo; indoya eng\' oret ne ititaat agobo kainyinyi.' },
      { verse: 4, text: 'Agoi agenge kot ko awendoti eng\' atagonut ne bo rurisyetab meet, ma aywei ne ya, amu i mi ak ane; rungu neng\'ung\' ak kirok neng\'ung\' ko ganyita.' },
      { verse: 5, text: 'Ichojinai tebisa eng\' taitab bukyekuk; iil kelyenyon eng\' mwaita; nyalat kigombetnyo.' },
      { verse: 6, text: 'Iman kora komi anyinut ak chomyet ko supoti betusyek tugul che bo sobondanyo; ak abendi amenyi kootab Jehova koigeny.' }
    ],
    kam: [
      { verse: 1, text: 'Yeova nĩwe mũĩthi wakwa; ndikethĩwa na ũvĩto wa kĩndũ.' },
      { verse: 2, text: 'Andilikasya mawĩanĩ ma nyũnĩ ndwĩke; andongoeasya kando wa kĩw\'ũ kĩuu.' },
      { verse: 3, text: 'Nũtũmĩaa thayũ wakwa ũvĩndũke; andongoeasya nzĩanĩ sya ũlungalu nũndũ wa ĩsyĩtwa yake.' },
      { verse: 4, text: 'Ĩĩ, o na ethĩwa ngũtembea kĩtumanĩ kya kĩvĩla kya kĩkw\'ũ, ndikamaka kĩndũ kĩthuku, nũndũ wĩ vamwe nakwa; ndata yaku na mũthĩ wakwa nĩsyo inzyũmĩĩasya.' },
      { verse: 5, text: 'Nũmbangĩĩe metha methonĩ ma amaitha makwa; nĩwambaũkĩtye mauta kĩtionĩ kyakwa; mbikombĩ yakwa nĩyusĩte ĩkaĩtĩka.' },
      { verse: 6, text: 'Vate nzika ũseo na tei nĩsyĩngatĩĩaa mĩthenya yonthe ya thayũ wakwa; nakwa nĩngatũa nyũmbanĩ ya Yeova tene na tene.' }
    ]
  }
};

export const FALLBACK_CHAPTERS: Record<string, { reference: string; verses: BibleVerseItem[] }> = {
  'john 3': {
    reference: 'John 3',
    verses: MULTI_VERSION_DATA['john 3'].web || MULTI_VERSION_DATA['john 3'].kjv
  },
  'psalm 23': {
    reference: 'Psalm 23',
    verses: MULTI_VERSION_DATA['psalm 23'].kjv
  },
  'romans 8': {
    reference: 'Romans 8',
    verses: [
      { verse: 1, text: 'There is therefore now no condemnation to those who are in Christ Jesus, who don\'t walk according to the flesh, but according to the Spirit.' },
      { verse: 2, text: 'For the law of the Spirit of life in Christ Jesus made me free from the law of sin and of death.' },
      { verse: 28, text: 'We know that all things work together for good for those who love God, to those who are called according to his purpose.' },
      { verse: 31, text: 'What then shall we say about these things? If God is for us, who can be against us?' },
      { verse: 38, text: 'For I am persuaded that neither death, nor life, nor angels, nor principalities, nor things present, nor things to come, nor powers,' },
      { verse: 39, text: 'nor height, nor depth, nor any other created thing, will be able to separate us from God\'s love, which is in Christ Jesus our Lord.' }
    ]
  },
  '1 corinthians 13': {
    reference: '1 Corinthians 13',
    verses: [
      { verse: 1, text: 'If I speak with the languages of men and of angels, but don\'t have love, I have become sounding brass, or a clanging cymbal.' },
      { verse: 4, text: 'Love is patient and is kind. Love doesn\'t envy. Love doesn\'t brag, is not proud,' },
      { verse: 7, text: 'bears all things, believes all things, hopes all things, endures all things.' },
      { verse: 8, text: 'Love never fails.' },
      { verse: 13, text: 'Now faith, hope, and love remain—these three. The greatest of these is love.' }
    ]
  },
  'philippians 4': {
    reference: 'Philippians 4',
    verses: [
      { verse: 4, text: 'Rejoice in the Lord always! Again I will say, Rejoice!' },
      { verse: 6, text: 'In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God.' },
      { verse: 7, text: 'And the peace of God, which surpasses all understanding, will guard your hearts and your thoughts in Christ Jesus.' },
      { verse: 13, text: 'I can do all things through Christ, who strengthens me.' }
    ]
  },
  'proverbs 3': {
    reference: 'Proverbs 3',
    verses: [
      { verse: 5, text: 'Trust in the Lord with all your heart, and don\'t lean on your own understanding.' },
      { verse: 6, text: 'In all your ways acknowledge him, and he will make your paths straight.' },
      { verse: 7, text: 'Don\'t be wise in your own eyes. Fear the Lord, and depart from evil.' }
    ]
  }
};
