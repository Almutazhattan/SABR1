import React, { useState, useEffect } from 'react';
import { ICONS } from '../constants';
import { Person, CaseAnalysis, Roadmap } from '../types';
import { generateInvestigationRoadmap, analyzeRelationships } from '../services/geminiService';
import LiveBriefing from '../components/LiveBriefing';

interface AnalysisProps {
  person: Person | null;
  analysis: CaseAnalysis | null;
  onGenerateRoadmap: (roadmap: Roadmap) => void;
  onBack: () => void;
}

const statusStyles = {
  verified: { text: 'موثق', textColor: 'text-[#00C49E]', bgColor: 'bg-[#00C49E]/10', icon: ICONS.CheckCircle },
  unverified: { text: 'غير موثق', textColor: 'text-yellow-400', bgColor: 'bg-yellow-400/10', icon: ICONS.QuestionMarkCircle },
  suspicious: { text: 'مشتبه به', textColor: 'text-red-500', bgColor: 'bg-red-500/10', icon: ICONS.ExclamationCircle },
  default: { text: 'غير محدد', textColor: 'text-gray-400', bgColor: 'bg-gray-400/10', icon: ICONS.QuestionMarkCircle },
};

type RelationshipData = {
  connections: {
    person1: string;
    person2: string;
    relationship: string;
    evidence: string;
  }[];
} | null;

const EmptyState: React.FC<{ icon: React.FC<any>; title: string; message: string }> = ({ icon: Icon, title, message }) => (
    <div className="flex flex-col items-center justify-center text-center text-gray-500 py-20 animate-fadeIn">
        <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
            <Icon className="w-10 h-10 text-gray-600" />
        </div>
        <h3 className="text-lg font-bold text-gray-400 mb-2">{title}</h3>
        <p className="max-w-sm">{message}</p>
    </div>
);

const Analysis: React.FC<AnalysisProps> = ({ person, analysis, onGenerateRoadmap, onBack }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'network' | 'timeline' | 'news'>('overview');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showBriefing, setShowBriefing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [relationshipAnalysis, setRelationshipAnalysis] = useState<RelationshipData>(null);
  const [isNetworkLoading, setIsNetworkLoading] = useState(false);
  const [networkError, setNetworkError] = useState<string | null>(null);

  const currentStatusStyle = person?.verificationStatus ? statusStyles[person.verificationStatus] : statusStyles.default;
  const PersonStatusIndicator = currentStatusStyle.icon;

  const handleCreateRoadmap = async () => {
    setIsGenerating(true);
    setError(null);
    try {
        const context = analysis?.mainTopic || `Investigation into ${person?.name}`;
        const persons = analysis ? analysis.persons.map(p => p.name) : [person?.name || ''];
        const roadmap = await generateInvestigationRoadmap(context, persons);
        onGenerateRoadmap(roadmap);
    } catch(e) {
        console.error(e);
        setError("فشل توليد خارطة الطريق. يرجى المحاولة مرة أخرى.");
    } finally {
        setIsGenerating(false);
    }
  };
  
  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return name.substring(0, 2);
  }

  useEffect(() => {
    const fetchRelationships = async () => {
      if (activeTab === 'network' && !relationshipAnalysis && analysis && analysis.persons.length > 1) {
        setIsNetworkLoading(true);
        setNetworkError(null);
        try {
          const context = analysis.summary;
          const persons = analysis.persons;
          const result = await analyzeRelationships(context, persons);
          setRelationshipAnalysis(result);
        } catch (err) {
          console.error(err);
          setNetworkError("فشل في تحليل العلاقات. يرجى المحاولة مرة أخرى.");
        } finally {
          setIsNetworkLoading(false);
        }
      }
    };
    fetchRelationships();
  }, [activeTab, analysis, relationshipAnalysis]);

  const tabs = [
    { id: 'overview', label: 'نظرة عامة', icon: ICONS.User },
    { id: 'network', label: 'خارطة العلاقات', icon: ICONS.Search },
    { id: 'timeline', label: 'الخط الزمني', icon: ICONS.FileText },
    { id: 'news', label: 'الأرشيف والمصادر', icon: ICONS.Alert }
  ];

  return (
    <div className="animate-fadeIn">
      {showBriefing && (
        <LiveBriefing 
          caseSummary={analysis?.summary || person?.biography || ""} 
          onClose={() => setShowBriefing(false)} 
        />
      )}

      {/* Top section with actions and back button */}
      <div className="flex justify-between items-center mb-6">
        <button onClick={onBack} className="text-gray-500 hover:text-white flex items-center gap-2">
            <ICONS.ChevronLeft className="w-4 h-4" />
            رجوع
        </button>
        <div className="flex gap-3">
             <button 
                onClick={() => setShowBriefing(true)}
                className="bg-white/10 text-white px-6 py-3 rounded-2xl font-bold border border-white/10 hover:bg-white/20 transition-all flex items-center gap-3"
            >
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                بدء إحاطة صوتية
            </button>
            <button 
                onClick={handleCreateRoadmap}
                disabled={isGenerating}
                className="bg-[#005a46] text-white px-6 py-3 rounded-2xl font-bold border border-white/10 hover:bg-[#007a5f] transition-all flex items-center gap-3"
            >
                {isGenerating ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                ) : (
                <ICONS.FileText className="w-5 h-5" />
                )}
                توليد خارطة الاستقصاء
            </button>
             {error && <p className="text-red-500 text-xs text-right">{error}</p>}
        </div>
      </div>
      
      {/* Person Info */}
      <div className="mb-8 text-right">
        <h1 className="text-4xl font-black mb-2">
            {person ? person.name : analysis?.mainTopic}
        </h1>
        {person && (
            <div className="flex items-center justify-end gap-4 text-lg">
              <p className="text-gray-400">{person.role}</p>
              <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${currentStatusStyle.bgColor} ${currentStatusStyle.textColor}`}>
                  <PersonStatusIndicator className="w-4 h-4" />
                  <span>{currentStatusStyle.text}</span>
              </div>
            </div>
        )}
      </div>

      {/* Horizontal Tabs */}
      <div className="flex gap-2 mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold ${
              activeTab === tab.id 
                ? 'bg-[#005a46] text-white shadow-lg' 
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      
      <div className="card-dark p-8 rounded-3xl min-h-[400px]">
        {activeTab === 'overview' && (
          <div className="animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                <p className="text-gray-500 text-xs mb-1 uppercase">مستوى الثقة</p>
                <p className={`text-3xl font-black ${person ? currentStatusStyle.textColor : 'text-[#C8FF00]'}`}>
                  {person ? `${Math.round((person.confidence || 0) * 100)}%` : 'N/A'}
                </p>
              </div>
              <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                <p className="text-gray-500 text-xs mb-1 uppercase">المصادر المتصلة</p>
                <p className="text-3xl font-black text-[#00C49E]">{analysis?.groundingSources?.length || 0}</p>
              </div>
              <div className="bg-white/5 p-6 rounded-2xl border border-white/5">
                <p className="text-gray-500 text-xs mb-1 uppercase">الارتباطات المباشرة</p>
                <p className="text-3xl font-black text-[#9F5FE8]">{analysis?.persons.length || 0}</p>
              </div>
            </div>

            <div className="space-y-8">
              <section>
                <h3 className="text-xl font-bold mb-4 border-r-4 border-[#C8FF00] pr-4">الملخص الاستقصائي</h3>
                <p className="text-gray-300 leading-relaxed text-lg">
                  {analysis?.summary || person?.biography || "لا يوجد ملخص متوفر."}
                </p>
              </section>

              {analysis && (
                <section>
                  <h3 className="text-xl font-bold mb-4 border-r-4 border-[#9F5FE8] pr-4">الشخصيات والكيانات المستخرجة</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.persons.map((p, idx) => (
                      <div key={idx} className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/5">
                        <div className="w-10 h-10 rounded-full bg-[#9F5FE8]/20 flex items-center justify-center font-bold text-[#9F5FE8]">
                          {getInitials(p.name)}
                        </div>
                        <div>
                          <p className="font-bold text-sm">{p.name}</p>
                          <p className="text-xs text-gray-500">{p.role} • {p.relevance}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        )}

        {activeTab === 'network' && (
            <div className="animate-fadeIn space-y-6">
            {isNetworkLoading && (
              <div className="flex flex-col items-center justify-center h-full py-20">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#00C49E]"></div>
                <p className="mt-4 text-gray-400">جاري تحليل الروابط...</p>
              </div>
            )}
            {networkError && (
              <EmptyState icon={ICONS.Alert} title="خطأ في التحليل" message={networkError} />
            )}
            {!isNetworkLoading && !networkError && (
              !relationshipAnalysis?.connections || relationshipAnalysis.connections.length === 0 ? (
                 analysis && analysis.persons.length <= 1 ? (
                    <EmptyState 
                        icon={ICONS.User} 
                        title="تحليل العلاقات غير ممكن" 
                        message="يجب وجود شخصيتين على الأقل في القضية لتتمكن من تحليل الروابط بينهما." 
                    />
                 ) : (
                    <EmptyState 
                        icon={ICONS.Search} 
                        title="لم يتم العثور على علاقات" 
                        message="بناءً على المعلومات المتاحة، لم يتمكن النظام من تحديد علاقات واضحة بين الشخصيات." 
                    />
                 )
              ) : (
              <div>
                <h3 className="text-xl font-bold border-r-4 border-[#00C49E] pr-4 mb-6">شبكة العلاقات المستخرجة</h3>
                <div className="space-y-4">
                    {relationshipAnalysis.connections.map((conn, idx) => (
                    <div key={idx} className="bg-white/5 p-6 rounded-2xl border border-white/10">
                        <div className="flex items-center justify-between gap-4 mb-3">
                            <div className="flex items-center gap-2 text-right">
                                <div className="w-10 h-10 rounded-full bg-[#9F5FE8]/20 flex items-center justify-center font-bold text-[#9F5FE8] text-sm flex-shrink-0">
                                    {getInitials(conn.person1)}
                                </div>
                                <span className="font-bold">{conn.person1}</span>
                            </div>
                            <div className="flex-grow border-t-2 border-dashed border-white/20 mx-4"></div>
                            <div className="flex items-center gap-2 text-left">
                                <span className="font-bold">{conn.person2}</span>
                                <div className="w-10 h-10 rounded-full bg-[#9F5FE8]/20 flex items-center justify-center font-bold text-[#9F5FE8] text-sm flex-shrink-0">
                                    {getInitials(conn.person2)}
                                </div>
                            </div>
                        </div>
                        <div className="bg-black/20 p-4 rounded-xl mt-4">
                            <p className="text-gray-300 mb-2 leading-relaxed"><strong className="text-white">طبيعة العلاقة:</strong> {conn.relationship}</p>
                            <p className="text-gray-400 text-sm"><strong className="text-gray-300">الدليل:</strong> {conn.evidence}</p>
                        </div>
                    </div>
                    ))}
                </div>
              </div>
              )
            )}
          </div>
        )}

        {activeTab === 'timeline' && (
          <div className="animate-fadeIn space-y-8">
            {analysis?.dates && analysis.dates.length > 0 ? (
                <div>
                    <h3 className="text-xl font-bold border-r-4 border-[#C8FF00] pr-4 mb-8">الخط الزمني للأحداث</h3>
                    <div className="relative pl-8 border-l-2 border-white/10 space-y-12 py-4">
                    {analysis.dates.map((item, idx) => (
                        <div key={idx} className="relative">
                        <div className="absolute -left-[41px] top-0 w-5 h-5 rounded-full bg-[#C8FF00] border-4 border-[#1A1A1A]"></div>
                        <div>
                            <p className="text-[#C8FF00] font-bold text-sm mb-1">{item.date}</p>
                            <p className="text-gray-300">{item.event}</p>
                        </div>
                        </div>
                    ))}
                    </div>
                </div>
            ) : (
                <EmptyState 
                    icon={ICONS.FileText} 
                    title="لا يوجد خط زمني" 
                    message="لم يتم استخلاص أي تواريخ أو أحداث رئيسية من وصف القضية. جرب إضافة تفاصيل زمنية للتحليل." 
                />
            )}
          </div>
        )}

        {activeTab === 'news' && (
          <div className="animate-fadeIn space-y-6">
            {analysis?.groundingSources && analysis.groundingSources.length > 0 ? (
              <div>
                <h3 className="text-xl font-bold border-r-4 border-[#00C49E] pr-4 mb-6">الأرشيف والمصادر</h3>
                <div className="grid gap-3">
                  {analysis.groundingSources.map((source, idx) => (
                    <a 
                      key={idx} 
                      href={source.uri} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-white/5 p-4 rounded-xl border border-white/10 hover:border-[#00C49E] hover:bg-[#00C49E]/5 transition-all flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <ICONS.Search className="w-4 h-4 text-gray-500 flex-shrink-0" />
                        <span className="font-bold text-sm truncate">{source.title}</span>
                      </div>
                      <ICONS.ChevronLeft className="w-4 h-4 -rotate-180 group-hover:translate-x-[-4px] transition-transform flex-shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            ) : (
                 <EmptyState 
                    icon={ICONS.Alert} 
                    title="لا توجد مصادر" 
                    message="لم يتم العثور على مصادر داعمة. يتم إرفاق المصادر تلقائيًا عند استخدام ميزة البحث عبر الإنترنت لتحليل القضية."
                />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Analysis;