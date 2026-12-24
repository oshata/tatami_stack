export type SpeechSituation = 'greetings' | 'daily' | 'requests' | 'shop';

export type RegisterKey = 'casual' | 'polite' | 'formal';

export interface RegisterVariant {
  jp: string;
  kana: string;
  romaji: string;
}

export interface SpeechExpression {
  id: string;
  situation: SpeechSituation;
  intent: string;
  contextNote: string;
  casual: RegisterVariant;
  polite: RegisterVariant;
  formal: RegisterVariant;
}

export interface RegisterDrillQuestion {
  id: string;
  prompt: string;
  targetRegister: RegisterKey;
  expression: SpeechExpression;
  choices: Array<{ register: RegisterKey; variant: RegisterVariant }>;
}

export const SPEECH_SITUATION_META: Record<
  SpeechSituation,
  { label: string; description: string }
> = {
  greetings: { label: 'Greetings & Thanks', description: 'Hello, thank you, sorry, and goodbye' },
  daily: { label: 'Everyday Actions', description: 'Plain dictionary form vs. ます vs. Keigo' },
  requests: { label: 'Requests & Asking', description: 'Asking favors, waiting, and checking in' },
  shop: { label: 'Shop & Service', description: 'What staff say to you—and how to reply' },
};

export const REGISTER_META: Record<
  RegisterKey,
  { label: string; jpLabel: string; audience: string }
> = {
  casual: { label: 'Casual', jpLabel: 'タメ口', audience: 'Close friends & family' },
  polite: { label: 'Polite', jpLabel: '丁寧語', audience: 'Everyday default (safe everywhere)' },
  formal: { label: 'Formal / Shop', jpLabel: '敬語', audience: 'Staff, customers & business' },
};

export const SPEECH_EXPRESSIONS: SpeechExpression[] = [
  {
    id: 'sr-1',
    situation: 'greetings',
    intent: 'Thank you',
    contextNote: 'Use ありがとう with friends, ありがとうございます with strangers/staff, and 誠に〜 in formal letters or shops.',
    casual: { jp: 'ありがとう', kana: 'ありがとう', romaji: 'Arigatō' },
    polite: { jp: 'ありがとうございます', kana: 'ありがとうございます', romaji: 'Arigatō gozaimasu' },
    formal: { jp: '誠にありがとうございます', kana: 'まことにありがとうございます', romaji: 'Makoto ni arigatō gozaimasu' },
  },
  {
    id: 'sr-2',
    situation: 'greetings',
    intent: 'I’m sorry / Excuse me',
    contextNote: 'ごめん is strictly for close friends. すみません is the polite all-rounder; 申し訳ございません is a deep formal apology.',
    casual: { jp: 'ごめんね', kana: 'ごめんね', romaji: 'Gomen ne' },
    polite: { jp: 'すみません', kana: 'すみません', romaji: 'Sumimasen' },
    formal: { jp: '申し訳ございません', kana: 'もうしわけございません', romaji: 'Mōshiwake gozaimasen' },
  },
  {
    id: 'sr-3',
    situation: 'greetings',
    intent: 'Good morning',
    contextNote: 'Drop ございます only with close friends or family; keep it with coworkers, teachers, and hotel staff.',
    casual: { jp: 'おはよう', kana: 'おはよう', romaji: 'Ohayō' },
    polite: { jp: 'おはようございます', kana: 'おはようございます', romaji: 'Ohayō gozaimasu' },
    formal: { jp: 'おはようございます (お辞儀)', kana: 'おはようございます', romaji: 'Ohayō gozaimasu (with bow)' },
  },
  {
    id: 'sr-4',
    situation: 'greetings',
    intent: 'Got it / Understood',
    contextNote: 'You’ll hear かしこまりました constantly from waiters and hotel staff—it means "Certainly, right away!"',
    casual: { jp: 'わかった！', kana: 'わかった！', romaji: 'Wakatta!' },
    polite: { jp: 'わかりました。', kana: 'わかりました。', romaji: 'Wakarimashita.' },
    formal: { jp: 'かしこまりました。', kana: 'かしこまりました。', romaji: 'Kashikomarimashita.' },
  },
  {
    id: 'sr-5',
    situation: 'greetings',
    intent: 'No, I’m fine',
    contextNote: '大丈夫 (daijōbu) is warm and friendly; 結構です is crisp polite; 遠慮いたします is very formal.',
    casual: { jp: 'ううん、大丈夫', kana: 'ううん、だいじょうぶ', romaji: 'Uun, daijōbu' },
    polite: { jp: 'いいえ、大丈夫です', kana: 'いいえ、だいじょうぶです', romaji: 'Iie, daijōbu desu' },
    formal: { jp: '結構でございます', kana: 'けっこうでございます', romaji: 'Kekkō de gozaimasu' },
  },
  {
    id: 'sr-6',
    situation: 'daily',
    intent: 'To eat',
    contextNote: 'Notice how Keigo swaps the verb completely! Staff ask お召し上がりですか ("Will you eat here?").',
    casual: { jp: '食べる', kana: 'たべる', romaji: 'Taberu' },
    polite: { jp: '食べます', kana: 'たべます', romaji: 'Tabemasu' },
    formal: { jp: '召し上がります', kana: 'めしあがります', romaji: 'Meshiagarimasu' },
  },
  {
    id: 'sr-7',
    situation: 'daily',
    intent: 'To go',
    contextNote: 'Casual drops ます back to dictionary form 行く. Humble/honorific Keigo uses まいります or いらっしゃいます.',
    casual: { jp: '行くよ', kana: 'いくよ', romaji: 'Iku yo' },
    polite: { jp: '行きます', kana: 'いきます', romaji: 'Ikimasu' },
    formal: { jp: 'まいります', kana: 'まいります', romaji: 'Mairimasu' },
  },
  {
    id: 'sr-8',
    situation: 'daily',
    intent: 'To see / look',
    contextNote: 'Shop signs say ご覧ください ("Please take a look")—that’s the honorific form of 見る!',
    casual: { jp: '見て！', kana: 'みて！', romaji: 'Mite!' },
    polite: { jp: '見てください', kana: 'みてください', romaji: 'Mite kudasai' },
    formal: { jp: 'ご覧ください', kana: 'ごらんください', romaji: 'Goran kudasai' },
  },
  {
    id: 'sr-9',
    situation: 'daily',
    intent: 'To know',
    contextNote: '知らない can sound blunt to strangers; 知りません is polite; 存じ上げません is formal humble.',
    casual: { jp: '知らない', kana: 'しらない', romaji: 'Shiranai' },
    polite: { jp: '知りません', kana: 'しりません', romaji: 'Shirimasen' },
    formal: { jp: '存じ上げません', kana: 'ぞんじあげません', romaji: 'Zonjiagemasen' },
  },
  {
    id: 'sr-10',
    situation: 'daily',
    intent: 'It is / That’s right',
    contextNote: 'だ is casual, です is polite everyday, and でございます is classic hotel/department-store Keigo.',
    casual: { jp: 'そうだよ', kana: 'そうだよ', romaji: 'Sō da yo' },
    polite: { jp: 'そうです', kana: 'そうです', romaji: 'Sō desu' },
    formal: { jp: '左様でございます', kana: 'さようでございます', romaji: 'Sayō de gozaimasu' },
  },
  {
    id: 'sr-11',
    situation: 'requests',
    intent: 'Please wait a moment',
    contextNote: 'You’ll hear 少々お待ちくださいませ at every café counter and train window.',
    casual: { jp: 'ちょっと待って', kana: 'ちょっとまって', romaji: 'Chotto matte' },
    polite: { jp: 'ちょっと待ってください', kana: 'ちょっとまってください', romaji: 'Chotto matte kudasai' },
    formal: { jp: '少々お待ちくださいませ', kana: 'しょうしょうおまちくださいませ', romaji: 'Shōshō omachi kudasaimase' },
  },
  {
    id: 'sr-12',
    situation: 'requests',
    intent: 'Please help me / Do me a favor',
    contextNote: 'お願い works with close friends; お願いします is your daily workhorse; お願いいたします is formal.',
    casual: { jp: 'お願い！', kana: 'おねがい！', romaji: 'Onegai!' },
    polite: { jp: 'お願いします', kana: 'おねがいします', romaji: 'Onegaishimasu' },
    formal: { jp: 'お願いいたします', kana: 'おねがいいたします', romaji: 'Onegai itashimasu' },
  },
  {
    id: 'sr-13',
    situation: 'requests',
    intent: 'Please sit down',
    contextNote: 'お掛けください uses 掛ける (to take a seat) for extra politeness in offices and clinics.',
    casual: { jp: '座って', kana: 'すわって', romaji: 'Suwatte' },
    polite: { jp: '座ってください', kana: 'すわってください', romaji: 'Suwatte kudasai' },
    formal: { jp: 'お掛けください', kana: 'おかけください', romaji: 'Okake kudasai' },
  },
  {
    id: 'sr-14',
    situation: 'requests',
    intent: 'May I ask a question?',
    contextNote: 'Adding いいですか is polite and friendly; よろしいでしょうか softens it for formal situations.',
    casual: { jp: 'ちょっと聞いていい？', kana: 'ちょっときいていい？', romaji: 'Chotto kiite ii?' },
    polite: { jp: '少し聞いてもいいですか？', kana: 'すこしきいてもいいですか？', romaji: 'Sukoshi kiite mo ii desu ka?' },
    formal: { jp: 'お伺いしてもよろしいでしょうか？', kana: 'おうかがいしてもよろしいでしょうか？', romaji: 'Oukagai shite mo yoroshii deshō ka?' },
  },
  {
    id: 'sr-15',
    situation: 'requests',
    intent: 'Please tell me / teach me',
    contextNote: '教えて is casual; 教えてください is polite; ご教示ください or お教えいただけますか is formal.',
    casual: { jp: '教えて！', kana: 'おしえて！', romaji: 'Oshiete!' },
    polite: { jp: '教えてください', kana: 'おしえてください', romaji: 'Oshiete kudasai' },
    formal: { jp: 'お教えいただけますか', kana: 'おおしえいただけますか', romaji: 'Ooshie itadakemasu ka' },
  },
  {
    id: 'sr-16',
    situation: 'shop',
    intent: 'Welcome! (entering a store)',
    contextNote: 'You don’t need to repeat いらっしゃいませ back to staff—a friendly smile or nod is the local custom!',
    casual: { jp: 'ようこそ！', kana: 'ようこそ！', romaji: 'Yōkoso!' },
    polite: { jp: 'いらっしゃいませ', kana: 'いらっしゃいませ', romaji: 'Irasshaimase' },
    formal: { jp: 'ようこそお越しくださいました', kana: 'ようこそおこしくださいました', romaji: 'Yōkoso okoshi kudasaimashita' },
  },
  {
    id: 'sr-17',
    situation: 'shop',
    intent: 'How many people?',
    contextNote: 'Restaurants almost always ask 何名様ですか (nanmeisama) instead of 何人ですか (nannin).',
    casual: { jp: '何人？', kana: 'なんにん？', romaji: 'Nannin?' },
    polite: { jp: '何人ですか？', kana: 'なんにんですか？', romaji: 'Nannin desu ka?' },
    formal: { jp: '何名様でしょうか？', kana: 'なんめいさまでしょうか？', romaji: 'Nanmeisama deshō ka?' },
  },
  {
    id: 'sr-18',
    situation: 'shop',
    intent: 'Here you go (handing over)',
    contextNote: 'こちら is the polite version of これ ("this"), used constantly by waitstaff and guides.',
    casual: { jp: 'はい、これ', kana: 'はい、これ', romaji: 'Hai, kore' },
    polite: { jp: 'はい、どうぞ', kana: 'はい、どうぞ', romaji: 'Hai, dōzo' },
    formal: { jp: 'こちらでございます', kana: 'こちらでございます', romaji: 'Kochira de gozaimasu' },
  },
  {
    id: 'sr-19',
    situation: 'shop',
    intent: 'Have you decided?',
    contextNote: 'In cafés, お決まりですか is the polite version of 決まりましたか.',
    casual: { jp: '決まった？', kana: 'きまった？', romaji: 'Kimatta?' },
    polite: { jp: '決まりましたか？', kana: 'きまりましたか？', romaji: 'Kimarimashita ka?' },
    formal: { jp: 'お決まりでしょうか？', kana: 'おきまりでしょうか？', romaji: 'Okimari deshō ka?' },
  },
  {
    id: 'sr-20',
    situation: 'shop',
    intent: 'Please come again',
    contextNote: 'またね is for friends; また来てください is polite; またお越しくださいませ is heard at shops and hotels.',
    casual: { jp: 'また来てね！', kana: 'またきてね！', romaji: 'Mata kite ne!' },
    polite: { jp: 'また来てください', kana: 'またきてください', romaji: 'Mata kite kudasai' },
    formal: { jp: 'またお越しくださいませ', kana: 'またおこしくださいませ', romaji: 'Mata okoshi kudasaimase' },
  },
];

const REGISTER_PROMPTS: Record<RegisterKey, string> = {
  casual: 'Texting a close friend',
  polite: 'Speaking politely to someone new',
  formal: 'Formal shop, hotel, or business Japanese',
};

export function buildRegisterDrill(
  count = 10,
  rng: () => number = Math.random
): RegisterDrillQuestion[] {
  const pool = [...SPEECH_EXPRESSIONS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const registers: RegisterKey[] = ['casual', 'polite', 'formal'];
  return pool.slice(0, Math.min(count, pool.length)).map((expr, idx) => {
    const targetRegister = registers[idx % registers.length];
    const choices = registers.map((reg) => ({
      register: reg,
      variant: expr[reg],
    }));

    // Shuffle choices
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }

    return {
      id: `${expr.id}-${targetRegister}`,
      prompt: `${REGISTER_PROMPTS[targetRegister]}: "${expr.intent}"`,
      targetRegister,
      expression: expr,
      choices,
    };
  });
}
