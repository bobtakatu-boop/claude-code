import { useState, useCallback, useRef } from 'react';
import { NotebookPen } from 'lucide-react';
import GeneratorForm from './components/GeneratorForm';
import ArticlePreview from './components/ArticlePreview';
import { generateArticle } from './generator';
import type { GeneratedArticle, GeneratorOptions } from './types';
import './index.css';

export default function App() {
  const [article, setArticle] = useState<GeneratedArticle | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastInputRef = useRef<{ input: string; options: GeneratorOptions } | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const handleGenerate = useCallback((input: string, options: GeneratorOptions) => {
    setIsGenerating(true);
    setError(null);
    lastInputRef.current = { input, options };

    // Slight delay for UX feel
    setTimeout(() => {
      try {
        const result = generateArticle(input, options);
        setArticle(result);
        setTimeout(() => {
          previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      } catch (e) {
        setError(e instanceof Error ? e.message : '生成に失敗しました');
      } finally {
        setIsGenerating(false);
      }
    }, 400);
  }, []);

  const handleRegenerate = useCallback(() => {
    if (!lastInputRef.current) return;
    const { input, options } = lastInputRef.current;
    handleGenerate(input, options);
  }, [handleGenerate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
            <NotebookPen className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-gray-800 text-base tracking-tight">note記事ジェネレーター</span>
          <span className="ml-1 text-xs text-gray-400 hidden sm:inline">イイタイコトをnote記事に</span>
        </div>
      </header>

      {/* Main layout */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6 items-start">

          {/* Left: Form panel */}
          <div className="lg:sticky lg:top-20">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="mb-5">
                <h2 className="text-lg font-bold text-gray-900">記事を作る</h2>
                <p className="text-xs text-gray-400 mt-0.5">思ったことをそのまま書いてください。記事に仕上げます。</p>
              </div>
              <GeneratorForm
                onGenerate={handleGenerate}
                onRegenerate={handleRegenerate}
                isGenerated={article !== null}
                isGenerating={isGenerating}
              />
            </div>

            {/* Usage tips */}
            <div className="mt-4 bg-indigo-50 rounded-xl px-4 py-3 text-xs text-indigo-700 space-y-1">
              <p className="font-semibold">ヒント</p>
              <p>・句点（。）や改行で文を区切ると、セクションが増えます</p>
              <p>・「再生成」ボタンで別パターンの記事を生成できます</p>
              <p>・「noteにコピー」でそのまま貼り付けられます</p>
            </div>
          </div>

          {/* Right: Preview panel */}
          <div ref={previewRef}>
            {isGenerating && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-400">記事を生成中です…</p>
              </div>
            )}

            {error && !isGenerating && (
              <div className="bg-red-50 rounded-2xl border border-red-100 p-6 text-sm text-red-600">
                {error}
              </div>
            )}

            {article && !isGenerating && (
              <ArticlePreview article={article} />
            )}

            {!article && !isGenerating && !error && (
              <div className="bg-white/60 rounded-2xl border border-dashed border-gray-200 p-12 flex flex-col items-center justify-center gap-3 text-center">
                <NotebookPen className="w-10 h-10 text-gray-200" />
                <p className="text-sm text-gray-400 max-w-xs">
                  左の「イイタイコト」に思いを入力して、<br />「記事を生成する」を押してください
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
