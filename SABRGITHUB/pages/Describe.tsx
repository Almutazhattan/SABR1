

import React, { useState } from 'react';
import { ICONS } from '../constants';
import { analyzeCase } from '../services/geminiService';
import { CaseAnalysis } from '../types';

interface DescribeProps {
  onAnalysisComplete: (analysis: CaseAnalysis) => void;
  onBack: () => void;
}

const Describe: React.FC<DescribeProps> = ({ onAnalysisComplete, onBack }) => {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (description.length < 20) {
      setError("يرجى كتابة وصف أكثر تفصيلاً (على الأقل 20 حرفاً).");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await analyzeCase(description);
      onAnalysisComplete(result);
    } catch (e) {
      console.error(e);
      setError("حدث خطأ أثناء تحليل القضية. يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 animate-slideUp">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8">
        <ICONS.ChevronLeft className="w-5 h-5 rotate-180" />
        العودة للرئيسية
      </button>

      <div className="mb-12">
        <h2 className="text-3xl font-bold mb-4">وصف القضية الاستقصائية</h2>
        <p className="text-gray-400">
          اكتب كل ما تعرفه عن الحدث، الشخصيات المشتبه بها، التواريخ، والمؤسسات المعنية. سيقوم محرك "سَبْر" برسم الخيوط الأولية لك.
        </p>
      </div>

      <div className="card-dark p-6 rounded-3xl relative">
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="مثال: هناك شبهات حول تعاقدات توريد المعدات الطبية في عام 2023 بين شركة (أ) ومسؤولين في وزارة الصحة..."
          className="w-full h-64 bg-transparent resize-none focus:outline-none text-lg leading-relaxed p-4"
          disabled={loading}
        />
        
        <div className="flex justify-between items-center mt-6 pt-6 border-t border-white/10">
          <div className="text-xs text-gray-500">
            {description.length} / 2000 حرف
          </div>
          
          <button
            onClick={handleAnalyze}
            disabled={loading || description.length < 20}
            className={`px-10 py-3 rounded-xl font-bold flex items-center gap-3 transition-all ${
              loading || description.length < 20 
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed' 
                : 'bg-[#C8FF00] text-[#1A1A1A] hover:scale-105 shadow-lg shadow-[#C8FF00]/20'
            }`}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#1A1A1A]"></div>
                جاري التحليل الذكي...
              </>
            ) : (
              <>
                تحليل الخيوط
                <ICONS.Search className="w-5 h-5" />
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="absolute -bottom-16 left-0 right-0 text-center text-red-400 text-sm">
            {error}
          </div>
        )}
      </div>

      <div className="mt-20">
        <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
          <ICONS.Alert className="w-5 h-5 text-[#C8FF00]" />
          قوالب جاهزة للبدء
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { title: "قضية فساد إداري", desc: "نموذج لتحليل الفساد المالي والإداري.", color: "border-red-500/20" },
            { title: "صفقة تجارية مشبوهة", desc: "تتبع مسار الأموال والعلاقات في الصفقات.", color: "border-yellow-500/20" },
            { title: "تحقيق في سيرة مسؤول", desc: "جمع وتحليل معلومات حول شخصية عامة.", color: "border-blue-500/20" }
          ].map((template, idx) => (
            <button 
              key={idx}
              className={`p-4 bg-white/5 rounded-2xl border ${template.color} hover:bg-white/10 transition-colors text-right`}
              onClick={() => setDescription(`وصف مقترح لـ ${template.title}... `)}
            >
              <p className="font-bold text-sm mb-1">{template.title}</p>
              <p className="text-xs text-gray-500">{template.desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Describe;