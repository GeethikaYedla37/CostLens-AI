import React from 'react';
import { Sparkles, ArrowUpRight } from 'lucide-react';

interface AiInsightCardProps {
  title?: string;
  insight: string;
  actionText?: string;
  onActionClick?: () => void;
  visualSrc?: string;
  visualAlt?: string;
}

export default function AiInsightCard({
  title = "AI Intelligence Recommendation",
  insight,
  actionText,
  onActionClick,
  visualSrc,
  visualAlt = ""
}: AiInsightCardProps) {
  return (
    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-xl p-5 shadow-xs relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-100 rounded-full filter blur-2xl opacity-40 translate-x-8 -translate-y-8 animate-pulse"></div>

      <div className="flex flex-col lg:flex-row gap-4 lg:items-center relative z-10">
        <div className="flex gap-4 items-start flex-1 min-w-0">
          <div className="p-2.5 bg-indigo-600 text-white rounded-lg shadow-sm shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-semibold text-indigo-900 text-sm leading-6">
                {title}
              </h4>
              <span className="text-[10px] bg-indigo-200/60 text-indigo-800 px-1.5 py-0.5 rounded-full font-mono font-medium">
                Active Agent
              </span>
            </div>
            <p className="text-indigo-950 text-xs md:text-sm mt-1 leading-relaxed max-w-4xl">
              {insight}
            </p>
            {actionText && (
              <button
                onClick={onActionClick}
                className="mt-3 inline-flex items-center gap-1.5 text-xs text-indigo-700 font-medium hover:text-indigo-950 hover:underline transition-all"
              >
                {actionText}
                <ArrowUpRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </button>
            )}
          </div>
        </div>

        {visualSrc && (
          <div className="lg:w-64 w-full shrink-0 rounded-lg overflow-hidden border border-white/70 bg-white/60 shadow-xs">
            <img
              src={visualSrc}
              alt={visualAlt}
              className="h-32 w-full object-cover"
              loading="lazy"
            />
          </div>
        )}
      </div>
    </div>
  );
}
