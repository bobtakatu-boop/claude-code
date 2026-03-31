import type { GeneratedArticle, GeneratorOptions, ArticleSection, ArticleType, Tone } from './types';

// ─── helpers ──────────────────────────────────────────────────────────────────

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function splitSentences(text: string): string[] {
  return text
    .split(/[。！？\n]+/)
    .map(s => s.trim())
    .filter(s => s.length >= 2);
}

function extractTheme(sentences: string[]): string {
  const first = sentences[0] ?? '';
  // Try to grab the subject before the first particle
  const m = first.match(/^(.{2,15}?)(?:は|が|を|に|で|の|と|も)/);
  if (m) return m[1];
  return first.slice(0, 12) || 'このこと';
}

// Simple keyword extraction: pull chunks between particles/punctuation
function extractKeywords(sentences: string[]): string[] {
  const text = sentences.join('');
  const raw = text.split(/[はがをにでのともやへ、。！？\s]+/).filter(w => w.length >= 2);
  // Deduplicate and keep top 8
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const w of raw) {
    if (!seen.has(w)) {
      seen.add(w);
      unique.push(w);
    }
    if (unique.length >= 8) break;
  }
  return unique;
}

// ─── title generation ─────────────────────────────────────────────────────────

function generateTitle(theme: string, type: ArticleType): string {
  const templates: Record<ArticleType, string[]> = {
    howto: [
      `${theme}についてわかったこと`,
      `${theme}を上手にやるために大事なこと`,
      `${theme}で気づいた3つのこと`,
      `${theme}のポイント、まとめてみました`,
    ],
    experience: [
      `${theme}を経験して、気づいたこと`,
      `${theme}という体験から学んだ話`,
      `${theme}のことを振り返ってみた`,
      `${theme}で感じたことを正直に書く`,
    ],
    opinion: [
      `${theme}について、正直に思うこと`,
      `なぜ${theme}は大切なのか考えてみた`,
      `${theme}をめぐって、改めて考えてみた`,
      `${theme}について、私が言いたいこと`,
    ],
    essay: [
      `${theme}のこと、ちょっと書いてみます`,
      `ふと${theme}について考えていた`,
      `${theme}に関する、とりとめのない話`,
      `${theme}のことを、ぼんやり考えた日`,
    ],
  };
  return pick(templates[type]);
}

// ─── intro generation ─────────────────────────────────────────────────────────

function generateIntro(sentences: string[], tone: Tone, type: ArticleType): string {
  const first = sentences[0] ?? 'ふとあることを考えていました';

  const polite: Record<ArticleType, string[]> = {
    howto: [
      `${first}。\n\nそんなことを考えていたとき、いくつか気づいたことがあったので、今日はそれを記事にまとめてみました。`,
      `最近、${first}ということがありました。\n\n頭の中でぐるぐると考えていたことを、この機会に整理してみようと思います。`,
    ],
    experience: [
      `${first}——そんな体験が、最近ありました。\n\n今日はそのことについて、振り返りながら書いてみたいと思います。`,
      `${first}。\n\n今となっては笑い話ですが、当時はなかなか大変でした。記憶が鮮明なうちに書き留めておこうと思います。`,
    ],
    opinion: [
      `${first}。\n\nそんな疑問が頭をよぎって、改めて考えてみることにしました。今日は、私なりの考えをまとめてみます。`,
      `${first}——そんなことを考えるようになったのは、ここ最近のことです。\n\n皆さんはどうお感じでしょうか？まずは私の考えを書いてみます。`,
    ],
    essay: [
      `${first}。\n\n特に大きな出来事があったわけでもないのですが、なんとなく書き残しておきたくなって、今日は筆を取りました。`,
      `最近、ふと${first}という気持ちになりました。\n\n日常のちょっとしたことなのですが、せっかくなので言葉にしてみます。`,
    ],
  };

  const casual: Record<ArticleType, string[]> = {
    howto: [
      `${first}って、最近よく感じてて。\n\nせっかくなので、気づいたことをまとめてみました。`,
      `${first}んですよね。\n\nこれ、自分だけじゃないと思うんですが——ちょっと整理してみます。`,
    ],
    experience: [
      `${first}という体験が最近あって、けっこう印象に残ってるんですよね。\n\nせっかくなので書いておこうと思います。`,
      `${first}——そんなことがありました。\n\n振り返ると、いろいろ考えさせられたので、メモ代わりに書いておきます。`,
    ],
    opinion: [
      `${first}って思うことが最近多くて。\n\n正直に書いてみようと思います。`,
      `${first}——これ、ずっともやもやしてたんですよね。\n\n自分なりに考えたことを書いてみます。`,
    ],
    essay: [
      `${first}って、ぼんやり考えてたんですよね。\n\nなんとなく書き留めておきたくなったので、つらつらと書いてみます。`,
      `${first}——そんな気分の日でした。\n\n特に結論はないんですけど、書いてみます。`,
    ],
  };

  const pool = tone === 'polite' ? polite[type] : casual[type];
  return pick(pool);
}

// ─── section generation ───────────────────────────────────────────────────────

const SECTION_HEADINGS: Record<ArticleType, string[][]> = {
  howto: [
    ['そもそも、なぜそう思ったのか', 'きっかけは小さなことだった', '最初に気づいたこと'],
    ['実際にやってみてわかったこと', 'ポイントをまとめると', '大事だと感じたこと'],
    ['まだ迷っていること', 'これからも続けていきたいこと', '改善できそうなこと'],
  ],
  experience: [
    ['きっかけ', 'そもそものはじまり', 'こうして始まった'],
    ['実際に経験して感じたこと', 'やってみてわかったこと', 'そのとき思ったこと'],
    ['そこから学んだこと', 'あとから振り返ると', '今になって思うこと'],
  ],
  opinion: [
    ['なぜこのことを考えたのか', '問題意識のはじまり', 'こんな疑問を持った'],
    ['私が考えること', '自分なりの見解', 'こう思う理由'],
    ['では、どうすればいいのか', '結局のところ', 'まとめると、こういうこと'],
  ],
  essay: [
    ['最初に感じたこと', 'ぼんやり思っていたこと', 'なんとなく気になっていたこと'],
    ['じっくり考えてみると', 'よく考えてみたら', '深く考えてみた'],
    ['結局のところ', '最後に思うこと', 'そして、今は'],
  ],
};

const ELABORATION_POLITE = [
  'これはつまり、思っていた以上に複雑な問題だということかもしれません。',
  '振り返ってみると、こうした積み重ねが大切だと改めて感じます。',
  'こうした気づきは、日々の積み重ねから来ているのだと思います。',
  '改めて考えると、これは意外と重要なことだと気づきました。',
  'もう少し丁寧に向き合ってみると、また違った側面が見えてくるかもしれません。',
];

const ELABORATION_CASUAL = [
  'もう少し具体的に言うと、そういうことがじわじわ続いてたんですよね。',
  'なんとなく、そういう感覚ってありますよね。',
  'これ、私だけじゃないと思うんですけど。',
  '振り返ってみると、けっこうそういう瞬間があったなと思います。',
  'うまく言えないんですけど、なんかそういう感じ、わかります？',
];

function expandSentence(sentence: string, tone: Tone): string {
  const core = sentence.endsWith('。') || sentence.endsWith('！') || sentence.endsWith('？')
    ? sentence
    : `${sentence}。`;

  if (tone === 'polite') {
    const suffix = pick([
      '',
      `\n\n${pick(ELABORATION_POLITE)}`,
    ]);
    return core + suffix;
  } else {
    const suffix = pick([
      '',
      `\n\n${pick(ELABORATION_CASUAL)}`,
    ]);
    return core + suffix;
  }
}

function generateSectionContent(sentences: string[], tone: Tone): string {
  if (sentences.length === 0) {
    return tone === 'polite'
      ? 'このことについては、まだ考え続けているところです。\n\nうまく言語化できていない部分もありますが、少しずつ整理していきたいと思います。'
      : 'これについては、まだうまく言葉にできてないんですよね。\n\nでも、なんとなくそういう感覚があるっていうのは確かです。';
  }

  return sentences.map(s => expandSentence(s, tone)).join('\n\n');
}

function generateSections(sentences: string[], options: GeneratorOptions): ArticleSection[] {
  const { type, tone } = options;
  // Use sentences[1..] for sections; sentence[0] was used in intro
  const body = sentences.slice(1);
  const numSections = body.length === 0 ? 2 : Math.min(3, Math.max(2, body.length));

  const headingBank = SECTION_HEADINGS[type];
  const sections: ArticleSection[] = [];

  for (let i = 0; i < numSections; i++) {
    const chunkSize = Math.ceil(body.length / numSections);
    const chunk = body.slice(i * chunkSize, (i + 1) * chunkSize);
    const heading = pick(headingBank[i % headingBank.length]);
    const content = generateSectionContent(chunk, tone);
    sections.push({ heading, content });
  }

  return sections;
}

// ─── conclusion generation ────────────────────────────────────────────────────

function generateConclusion(theme: string, sentences: string[], tone: Tone, type: ArticleType): string {
  const last = sentences[sentences.length - 1] ?? theme;

  const polite: Record<ArticleType, string[]> = {
    howto: [
      `${last}——そんな気づきから始まったこの記事ですが、いかがでしたか？\n\n完璧にできているわけではないですが、少しずつ実践していくことが大切だと感じています。読んでいただき、ありがとうございました。`,
      `${theme}について、今の自分なりに考えをまとめてみました。\n\nまだ試行錯誤の途中ですが、同じようなことを考えている方の参考になれば幸いです。`,
    ],
    experience: [
      `${theme}という経験を通じて、自分の中で何かが変わった気がします。\n\n完全に消化できたわけではないですが、この記事を書くことで少し整理できました。最後まで読んでいただき、ありがとうございました。`,
      `この体験から学んだことは、きっとこれからも活きてくると思っています。\n\n同じような経験をされた方がいれば、ぜひ感想を聞かせてください。`,
    ],
    opinion: [
      `${theme}について、私なりの考えを書いてみましたが、正解があるわけではないと思っています。\n\nこれを読んでくれた方が、何か考えるきっかけになれば嬉しいです。`,
      `まとめると、${theme}というテーマは、考え始めるときりがないのですが、それだけ大切なことだとも思っています。\n\nご意見・ご感想があれば、コメントでぜひ教えてください。`,
    ],
    essay: [
      `特にオチがあるわけでもないのですが、こうして書いてみると、少し気持ちが整理されました。\n\n読んでいただき、ありがとうございます。`,
      `${theme}のこと、もう少し考え続けようと思います。\n\n日々の記録として、またこういう記事を書いていきたいです。`,
    ],
  };

  const casual: Record<ArticleType, string[]> = {
    howto: [
      `まだまだ試行錯誤中ですが、${theme}については引き続き考えていこうと思ってます。\n\n読んでくれてありがとうございました！`,
      `こんな感じで、${theme}について気づいたことを書いてみました。\n\n同じようなことを考えてる人がいたら、ぜひコメントで話しかけてください！`,
    ],
    experience: [
      `いろいろあったけど、振り返るといい経験だったなと思ってます。\n\n最後まで読んでくれてありがとうございました！`,
      `${theme}って、なかなか深いなと改めて感じました。\n\n似たような体験がある方がいたら、ぜひ聞かせてください。`,
    ],
    opinion: [
      `${theme}について、正直に書いてみました。\n\nどう思いますか？コメントで意見交換できたら嬉しいです！`,
      `これが正解かどうかはわからないけど、今の自分はこう思ってるっていうことで。\n\n読んでくれてありがとうございました。`,
    ],
    essay: [
      `特に結論はないけど、書いてみてよかったです。\n\n読んでくれてありがとうございました！`,
      `${theme}のこと、またいつか書くかもしれないです。\n\nゆるっとフォローしてくれると嬉しいです。`,
    ],
  };

  const pool = tone === 'polite' ? polite[type] : casual[type];
  return pick(pool);
}

// ─── hashtag generation ───────────────────────────────────────────────────────

const BASE_TAGS_BY_TYPE: Record<ArticleType, string[]> = {
  howto: ['ノウハウ', '学び', 'Tips', '気づき'],
  experience: ['体験談', '経験', '振り返り', '学び'],
  opinion: ['考察', '意見', '思うこと', 'エッセイ'],
  essay: ['エッセイ', '日記', 'つぶやき', '日常'],
};

function generateHashtags(sentences: string[], theme: string, type: ArticleType): string[] {
  const keywords = extractKeywords(sentences);
  const base = BASE_TAGS_BY_TYPE[type];

  // Pick theme + up to 3 keywords + 2 base tags
  const tags: string[] = [theme.slice(0, 10)];
  for (const kw of keywords.slice(0, 3)) {
    if (kw !== theme && kw.length >= 2) tags.push(kw);
  }
  tags.push(...base.slice(0, 2));

  // Deduplicate
  return [...new Set(tags)].slice(0, 8);
}

// ─── main export ──────────────────────────────────────────────────────────────

export function generateArticle(input: string, options: GeneratorOptions): GeneratedArticle {
  const sentences = splitSentences(input);
  if (sentences.length === 0) {
    throw new Error('内容が短すぎます。もう少し詳しく入力してください。');
  }

  const theme = extractTheme(sentences);
  const title = generateTitle(theme, options.type);
  const intro = generateIntro(sentences, options.tone, options.type);
  const sections = generateSections(sentences, options);
  const conclusion = generateConclusion(theme, sentences, options.tone, options.type);
  const hashtags = generateHashtags(sentences, theme, options.type);

  return { title, intro, sections, conclusion, hashtags };
}

export function formatAsNoteText(article: GeneratedArticle): string {
  const body = article.sections
    .map(s => `■ ${s.heading}\n\n${s.content}`)
    .join('\n\n---\n\n');

  const tags = article.hashtags.map(t => `#${t}`).join(' ');

  return [
    article.title,
    '',
    article.intro,
    '',
    '---',
    '',
    body,
    '',
    '---',
    '',
    article.conclusion,
    '',
    tags,
  ].join('\n');
}
