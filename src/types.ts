export type ArticleType = 'howto' | 'experience' | 'opinion' | 'essay';
export type Tone = 'casual' | 'polite';

export const ARTICLE_TYPE_LABELS: Record<ArticleType, string> = {
  howto: 'ノウハウ・ハウツー',
  experience: '体験談・経験',
  opinion: '考察・意見',
  essay: 'エッセイ・日記',
};

export const TONE_LABELS: Record<Tone, string> = {
  casual: 'カジュアル（〜ですよね、〜んです）',
  polite: '丁寧（です・ます調）',
};

export interface GeneratorOptions {
  type: ArticleType;
  tone: Tone;
}

export interface ArticleSection {
  heading: string;
  content: string;
}

export interface GeneratedArticle {
  title: string;
  intro: string;
  sections: ArticleSection[];
  conclusion: string;
  hashtags: string[];
}
