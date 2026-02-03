import React, { useEffect, useState, useRef } from 'react';
import { ICONS } from '../constants';
import { generateBriefing } from '../services/geminiService';

interface LiveBriefingProps {
  caseSummary: string;
  onClose: () => void;
}

const LiveBriefing: React.FC<LiveBriefingProps> = ({ caseSummary, onClose }) => {
  const [isActive, setIsActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [script, setScript] = useState<string[]>([]);
  const [displayedTranscript, setDisplayedTranscript] = useState('');
  const [transcriptIndex, setTranscriptIndex] = useState(0);

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const fetchBriefingScript = async () => {
      try {
        const briefingScript = await generateBriefing(caseSummary);
        setScript(briefingScript);
        setIsConnecting(false);
      } catch (err) {
        console.error(err);
        setError("فشل في توليد نص الإحاطة. يرجى المحاولة مرة أخرى.");
        setIsConnecting(false);
      }
    };
    fetchBriefingScript();
  }, [caseSummary]);

  const startBriefing = () => {
    setIsActive(true);
  };

  useEffect(() => {
    if (isActive && script.length > 0) {
      intervalRef.current = window.setInterval(() => {
        setTranscriptIndex(prevIndex => {
          if (prevIndex < script.length) {
            setDisplayedTranscript(script.slice(0, prevIndex + 1).join(' '));
            return prevIndex + 1;
          } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setIsActive(false);
            return prevIndex;
          }
        });
      }, 2500);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive, script]);

  const handleClose = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    onClose();
  };

  const getStatusText = () => {
      if (isConnecting) return 'جاري الاتصال بمحرك التحليل...';
      if (isActive) return 'جاري بث التحليل الصوتي...';
      if (error) return error;
      return 'جاهز لبدء الإحاطة التحليلية';
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center animate-fadeIn">
      <div className="max-w-md w-full">
        <div className={`w-32 h-32 rounded-full mx-auto mb-8 flex items-center justify-center transition-all duration-500 ${isActive ? 'bg-[#C8FF00] shadow-[0_0_50px_rgba(200,255,0,0.5)] scale-110' : 'bg-white/10'}`}>
          {isConnecting ? (
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-[#1A1A1A] border-t-transparent"></div>
          ) : (
            <div className={`flex gap-1 items-end h-10`}>
               {[1,2,3,4,5].map(i => (
                 <div key={i} className={`w-1.5 bg-[#1A1A1A] rounded-full transition-all duration-300`} style={{ animation: isActive ? `soundwave 1.5s ease-in-out infinite ${i * 0.1}s` : 'none', height: '20%' }}></div>
               ))}
               <style>{`
                @keyframes soundwave {
                  0%, 100% { height: 20%; }
                  50% { height: 100%; }
                }
               `}</style>
            </div>
          )}
        </div>

        <h2 className="text-3xl font-black mb-2">إحاطة سَبْر الصوتية</h2>
        <p className={`mb-8 ${error ? 'text-red-400' : 'text-gray-400'}`}>
          {getStatusText()}
        </p>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 min-h-[120px] mb-8 text-right font-medium text-lg leading-relaxed overflow-y-auto max-h-48 relative">
          {displayedTranscript ? (
            <p className="text-[#C8FF00]">{displayedTranscript}</p>
          ) : (
            <p className="text-gray-600">{isConnecting ? 'جاري تحميل النص...' : 'سيظهر النص المباشر هنا أثناء التحدث...'}</p>
          )}
          <div className="absolute bottom-0 right-0 left-0 h-8 bg-gradient-to-t from-black/50 to-transparent pointer-events-none"></div>
        </div>

        <div className="flex gap-4">
          {!isActive && !isConnecting && !error && (
            <button 
              onClick={startBriefing}
              disabled={script.length === 0}
              className="flex-grow bg-[#C8FF00] text-[#1A1A1A] py-4 rounded-2xl font-black shadow-xl hover:scale-105 transition-all disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed"
            >
              بدء الإحاطة
            </button>
          )}
          <button 
            onClick={handleClose}
            className="flex-grow bg-white/10 text-white py-4 rounded-2xl font-black hover:bg-white/20 transition-all"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};

export default LiveBriefing;
