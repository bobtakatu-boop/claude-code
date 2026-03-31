import { useState } from 'react';
import { Sparkles, RefreshCw } from 'lucide-react';
import type { GeneratorOptions, ArticleType, Tone } from '../types';
import { ARTICLE_TYPE_LABELS, TONE_LABELS } from '../types';

interface Props {
  onGenerate: (input: string, options: GeneratorOptions) => void;
  onRegenerate: () => void;
  isGenerated: boolean;
  isGenerating: boolean;
}

const PLACEHOLDERS = [
  '最近、チームで動くことの難しさを感じている。個人でやるより手間がかかる場面が多くて、でもうまくいったときの達成感はひとしおだと思う。コミュニケーションを丁寧にとることが大事だと気づいた。',
  'React を勉強していて、コンポーネントの設計が難しいと感じた。再利用性を意識しすぎると逆に複雑になる。シンプルにすることが一番大事かもしれない。',
  '朝の時間を有効活用したくて早起きを始めた。最初は辛かったけど、続けるうちに頭がすっきりして気持ちいい。習慣化するまでが勝負だと実感した。',
];

export default function GeneratorForm({ onGenerate, onRegenerate, isGenerated, isGenerating }: Props) {
  const [input, setInput] = useState('');
  const [type, setType] = useState<ArticleType>('opinion');
  const [tone, setTone] = useState<Tone>('polite');
  const [placeholder] = useState(() => PLACEHOLDERS[Math.floor(Math.random() * PLACEHOLDERS.length)]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim().length < 5) return;
    onGenerate(input.trim(), { type, tone });
  };

  const charCount = input.length;
  const isReady = input.trim().length >= 5;

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {/* イイタイコト input */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">
          イイタイコト
          <span className="ml-2 text-xs font-normal text-gray-400">（思いついたこと、考えたことを自由に）</span>
        </label>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder={placeholder}
          rows={8}
          className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent resize-none transition"
        />
        <div className="mt-1 flex justify-between text-xs text-gray-400">
          <span>{charCount > 0 ? `${charCount}文字` : '短くてもOKです'}</span>
          {charCount < 5 && charCount > 0 && (
            <span className="text-amber-500">もう少し書いてみてください</span>
          )}
        </div>
      </div>

      {/* Article type */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">記事タイプ</label>
        <div className="grid grid-cols-2 gap-2">
          {(Object.entries(ARTICLE_TYPE_LABELS) as [ArticleType, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setType(key)}
              className={`px-3 py-2 rounded-lg text-xs font-medium border transition text-left
                ${type === key
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'
                }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tone */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">文体</label>
        <div className="flex gap-2">
          {(Object.entries(TONE_LABELS) as [Tone, string][]).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTone(key)}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium border transition
                ${tone === key
                  ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
                  : 'bg-white border-gray-200 text-gray-600 hover:border-indigo-300 hover:text-indigo-600'
                }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 pt-1">
        <button
          type="submit"
          disabled={!isReady || isGenerating}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-indigo-600 text-white font-semibold text-sm
            hover:bg-indigo-700 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
        >
          <Sparkles className="w-4 h-4" />
          {isGenerating ? '生成中...' : '記事を生成する'}
        </button>

        {isGenerated && (
          <button
            type="button"
            onClick={onRegenerate}
            disabled={isGenerating}
            title="別パターンで再生成"
            className="px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-600 hover:border-indigo-300 hover:text-indigo-600 transition active:scale-95 disabled:opacity-40"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}
      </div>
    </form>
  );
}
