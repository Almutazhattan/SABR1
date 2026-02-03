
import React from 'react';
import { ICONS } from '../constants';
import { Roadmap, CaseAnalysis } from '../types';

interface RoadmapProps {
  roadmap: Roadmap | null;
  analysis: CaseAnalysis | null;
  onBack: () => void;
}

const RoadmapPage: React.FC<RoadmapProps> = ({ roadmap, analysis, onBack }) => {
  if (!roadmap) return null;

  return (
    <div className="animate-fadeIn max-w-5xl mx-auto">
       <button onClick={onBack} className="mb-8 text-gray-500 hover:text-white flex items-center gap-2">
        <ICONS.ChevronLeft className="w-4 h-4 rotate-180" />
        العودة للتحليل
      </button>

      <div className="mb-12 text-center">
        <h1 className="text-4xl font-black mb-4">خارطة التحقيق الاستقصائية</h1>
        <p className="text-gray-400 max-w-2xl mx-auto">
          تم توليد هذه الخطة بناءً على تحليل الذكاء الاصطناعي للبيانات المتوفرة. استخدمها كدليل استرشادي لمسار تحقيقك.
        </p>
      </div>

      <div className="space-y-16">
        {/* Story Angles */}
        <section>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-[#00C49E]/20 rounded-2xl flex items-center justify-center text-[#00C49E]">
              <ICONS.Alert className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black">محاور القصة (Story Angles)</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {roadmap.angles.map((angle, idx) => (
              <div key={idx} className="card-dark p-8 rounded-3xl border-r-4 border-[#00C49E]">
                <h3 className="text-xl font-bold mb-3">{angle.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{angle.description}</p>
                <div className="mt-4 flex items-center gap-2">
                   <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                     angle.priority === 'high' ? 'bg-red-500/20 text-red-500' : 'bg-yellow-500/20 text-yellow-500'
                   }`}>
                     الأولوية: {angle.priority === 'high' ? 'عالية' : 'متوسطة'}
                   </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Investigative Questions */}
        <section>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-[#9F5FE8]/20 rounded-2xl flex items-center justify-center text-[#9F5FE8]">
              <ICONS.Search className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black">الأسئلة الاستقصائية</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-[#9F5FE8] bg-[#9F5FE8]/10 p-3 rounded-xl text-center">أسئلة عامة</h3>
              {roadmap.questions.general.map((q, idx) => (
                <div key={idx} className="bg-white/5 p-4 rounded-xl text-sm border border-white/5">{q}</div>
              ))}
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-[#C8FF00] bg-[#C8FF00]/10 p-3 rounded-xl text-center">أسئلة استفزازية</h3>
              {roadmap.questions.provocative.map((q, idx) => (
                <div key={idx} className="bg-white/5 p-4 rounded-xl text-sm border border-white/5">{q}</div>
              ))}
            </div>
            <div className="space-y-4">
              <h3 className="font-bold text-red-400 bg-red-400/10 p-3 rounded-xl text-center">أسئلة عميقة</h3>
              {roadmap.questions.deep.map((q, idx) => (
                <div key={idx} className="bg-white/5 p-4 rounded-xl text-sm border border-white/5">{q}</div>
              ))}
            </div>
          </div>
        </section>

        {/* Interview Script */}
        <section>
           <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-[#C8FF00]/20 rounded-2xl flex items-center justify-center text-[#C8FF00]">
              <ICONS.FileText className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black">سيناريو المقابلة المقترح</h2>
          </div>
          <div className="card-dark p-10 rounded-3xl leading-loose">
            <div className="mb-6 pb-6 border-b border-white/5">
              <span className="text-[#C8FF00] font-bold text-sm block mb-2 underline decoration-wavy">المقدمة:</span>
              <p className="text-gray-300 italic">"{roadmap.script.intro}"</p>
            </div>
            <div className="mb-6 pb-6 border-b border-white/5">
              <span className="text-[#C8FF00] font-bold text-sm block mb-2 underline decoration-wavy">جوهر الحوار:</span>
              <p className="text-gray-300 whitespace-pre-wrap">{roadmap.script.body}</p>
            </div>
            <div>
              <span className="text-[#C8FF00] font-bold text-sm block mb-2 underline decoration-wavy">الخاتمة:</span>
              <p className="text-gray-300">"{roadmap.script.conclusion}"</p>
            </div>
          </div>
        </section>

        {/* Sources */}
        <section>
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-white">
              <ICONS.Search className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black">مصادر إضافية للتحقق</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            {roadmap.sources.map((source, idx) => (
              <div key={idx} className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl font-bold text-sm hover:border-[#00C49E] transition-all cursor-pointer">
                {source}
              </div>
            ))}
          </div>
        </section>

        <div className="py-12 flex justify-center gap-4">
          <button className="bg-[#C8FF00] text-[#1A1A1A] px-12 py-4 rounded-2xl font-black hover:scale-105 transition-all">تصدير الخطة (PDF)</button>
          <button className="bg-white/10 text-white px-12 py-4 rounded-2xl font-black hover:bg-white/20 transition-all">مشاركة الخطة مع الفريق</button>
        </div>
      </div>
    </div>
  );
};

export default RoadmapPage;
