import { useState } from 'react';
import { Copy, Check, FileText } from 'lucide-react';
import type { GeneratedArticle } from '../types';
import { formatAsNoteText } from '../generator';

interface Props {
  article: GeneratedArticle;
}

function estimateReadingTime(text: string): number {
  // Japanese reading speed ~400–600 chars/min; use 500
  return Math.max(1, Math.ceil(text.length / 500));
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-600
        hover:border-indigo-300 hover:text-indigo-600 transition active:scale-95"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'コピーしました！' : label}
    </button>
  );
}

export default function ArticlePreview({ article }: Props) {
  const noteText = formatAsNoteText(article);
  const totalChars = noteText.length;
  const readingMin = estimateReadingTime(noteText);

  return (
    <div className="flex flex-col gap-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3 text-xs text-gray-400">
          <span className="flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" />
            約{totalChars}文字
          </span>
          <span>読了 {readingMin}分</span>
        </div>
        <div className="flex gap-2">
          <CopyButton text={article.title} label="タイトルのみ" />
          <CopyButton text={noteText} label="noteにコピー" />
        </div>
      </div>

      {/* Preview card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Article header */}
        <div className="px-6 pt-8 pb-5 border-b border-gray-100">
          <h1 className="text-xl font-bold text-gray-900 leading-snug">{article.title}</h1>
          <div className="flex gap-2 mt-3 flex-wrap">
            {article.hashtags.map(tag => (
              <span key={tag} className="text-xs text-indigo-500 bg-indigo-50 rounded-full px-2.5 py-0.5">
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Article body */}
        <div className="px-6 py-6 space-y-6 text-sm text-gray-700 leading-7">
          {/* Intro */}
          <ArticleParagraph text={article.intro} />

          {/* Divider */}
          <hr className="border-gray-100" />

          {/* Sections */}
          {article.sections.map((section, i) => (
            <div key={i}>
              <h2 className="text-base font-bold text-gray-900 mb-3">■ {section.heading}</h2>
              <ArticleParagraph text={section.content} />
              {i < article.sections.length - 1 && <hr className="border-gray-100 mt-6" />}
            </div>
          ))}

          <hr className="border-gray-100" />

          {/* Conclusion */}
          <ArticleParagraph text={article.conclusion} />
        </div>
      </div>
    </div>
  );
}

function ArticleParagraph({ text }: { text: string }) {
  const paragraphs = text.split('\n\n').filter(p => p.trim());
  return (
    <div className="space-y-3">
      {paragraphs.map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p.trim()}</p>
      ))}
    </div>
  );
}
