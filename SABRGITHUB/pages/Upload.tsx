import React, { useState, useCallback } from 'react';
import { ICONS } from '../constants';
import { identifyPersonByName } from '../services/geminiService';
import { Person } from '../types';

interface UploadProps {
  onPersonFound: (person: Person) => void;
  onBack: () => void;
}

const getVerificationStatus = (confidence: number): 'verified' | 'unverified' | 'suspicious' => {
  if (confidence > 0.8) return 'verified';
  if (confidence > 0.5) return 'unverified';
  return 'suspicious';
};

const Upload: React.FC<UploadProps> = ({ onPersonFound, onBack }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [personName, setPersonName] = useState('');
  const [searchResult, setSearchResult] = useState<Person | null>(null);

  const handleSearch = async () => {
    if (!personName.trim()) {
      setError("يرجى إدخال اسم للبحث.");
      return;
    }
    setLoading(true);
    setError(null);
    setSearchResult(null);

    try {
      const result = await identifyPersonByName(personName);
      if (result.identified) {
        setSearchResult({
          ...result,
          id: Math.random().toString(36).substr(2, 9),
          verificationStatus: getVerificationStatus(result.confidence),
        });
      } else {
        setError(`لم نتمكن من التعرف على الشخصية. يرجى المحاولة مرة أخرى باسم مختلف.`);
      }
    } catch (e) {
      console.error(e);
      setError("حدث خطأ أثناء البحث. يرجى التحقق من اتصالك والمحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (searchResult) onPersonFound(searchResult);
  };

  const handleReset = () => {
    setSearchResult(null);
    setPersonName('');
    setError(null);
  };

  const renderConfirmation = () => (
    searchResult && (
      <div className="w-full flex flex-col items-center animate-fadeIn text-center">
        <h2 className="text-2xl font-bold mb-6">هل هذه هي الشخصية المقصودة؟</h2>
        <div className="my-8">
            <h3 className="text-3xl font-bold">{searchResult.name}</h3>
            <p className="text-gray-400 mt-2 max-w-md">{searchResult.role}</p>
        </div>
        <div className="flex gap-4 w-full max-w-sm">
          <button onClick={handleReset} className="flex-1 bg-white/10 py-3 rounded-xl font-bold hover:bg-white/20 transition-colors">
            بحث مرة أخرى
          </button>
          <button onClick={handleConfirm} className="flex-1 bg-[#C8FF00] text-[#1A1A1A] py-3 rounded-xl font-bold hover:bg-[#C8FF00]/90 transition-colors">
            تأكيد والبدء بالتحليل
          </button>
        </div>
      </div>
    )
  );
  
  const renderNameSearch = () => (
    <div className="w-full flex flex-col items-center">
        <div className="w-20 h-20 bg-[#9F5FE8]/10 rounded-full flex items-center justify-center mb-6">
            <ICONS.User className="w-10 h-10 text-[#9F5FE8]" />
        </div>
        <h2 className="text-2xl font-bold mb-2">البحث عن شخصية بالاسم</h2>
        <p className="text-gray-400 mb-8 text-center">
            اكتب اسم الشخصية، وسيقوم "سَبْر" بالبحث في بياناته لتحديد هويتها ومعلوماتها الأساسية.
        </p>
        <div className="flex gap-2 w-full max-w-md">
            <input 
            type="text" 
            placeholder="اكتب اسم الشخصية هنا..." 
            value={personName}
            onChange={(e) => setPersonName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
            disabled={loading}
            className="flex-grow bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-[#C8FF00] transition-colors disabled:opacity-50"
            />
            <button 
            onClick={handleSearch}
            disabled={loading || !personName.trim()}
            className="bg-[#C8FF00] text-[#1A1A1A] px-6 py-3 rounded-xl font-bold hover:bg-[#C8FF00]/90 disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed flex items-center justify-center w-[120px]"
            >
            {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#1A1A1A]"></div> : 'بحث'}
            </button>
        </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto py-12 animate-slideUp">
      <button onClick={onBack} className="flex items-center gap-2 text-gray-400 hover:text-white mb-8">
        <ICONS.ChevronLeft className="w-5 h-5 rotate-180" />
        العودة للرئيسية
      </button>

      <div className="card-dark p-8 rounded-3xl flex flex-col items-center min-h-[400px] justify-center">
        {searchResult ? renderConfirmation() : renderNameSearch()}
        
        {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-sm mt-8 w-full max-w-md text-center mx-auto">
            {error}
            </div>
        )}
      </div>
    </div>
  );
};

export default Upload;