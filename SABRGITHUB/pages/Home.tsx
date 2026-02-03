import React from 'react';
import { ICONS } from '../constants';

interface HomeProps {
  onStartPerson: () => void;
  onStartCase: () => void;
}

const Home: React.FC<HomeProps> = ({ onStartPerson, onStartCase }) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 md:py-24 animate-fadeIn">
      <div className="text-center mb-16">
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
          نغوص في <span className="relative inline-block px-2">
            <span className="absolute inset-0 bg-gradient-to-r from-[#00c49e4d] to-[#7be3844d] rounded-xl transform -skew-y-2 z-0"></span>
            <span className="relative z-10">عمق الحقيقة</span>
          </span>
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          المنصة الاستقصائية الأولى المدعومة بالذكاء الاصطناعي لربط الخيوط وكشف الحقائق المخفية.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <div 
          onClick={onStartCase}
          className="card-dark group cursor-pointer p-8 rounded-3xl hover:-translate-y-2 transition-all duration-300 flex flex-col items-center text-center relative overflow-hidden"
        >
           <div className="absolute -top-4 -right-4 opacity-5">
            <ICONS.FileText className="w-40 h-40" />
          </div>
          <div className="w-20 h-20 bg-[#C8FF00]/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <ICONS.DocumentSolid className="w-10 h-10 text-[#C8FF00]" />
          </div>
          <h2 className="text-2xl font-bold mb-3">ابدأ من القضية</h2>
          <p className="text-gray-400 mb-6 text-sm">
            صف القضية أو الحدث، وسنقوم باستخراج الشخصيات المتورطة، الخطوط الزمنية، والمنظمات.
          </p>
          <button className="mt-auto px-8 py-3 bg-[#C8FF00] text-[#1A1A1A] rounded-lg font-bold shadow-lg shadow-[#C8FF00]/20 group-hover:brightness-110 transition-all">
            تحليل وصف القضية
          </button>
        </div>
        
        <div 
          onClick={onStartPerson}
          className="card-dark group cursor-pointer p-8 rounded-3xl hover:-translate-y-2 transition-all duration-300 flex flex-col items-center text-center relative overflow-hidden"
        >
          <div className="absolute -top-4 -right-4 opacity-5">
            <ICONS.User className="w-40 h-40" />
          </div>
          <div className="w-20 h-20 bg-[#9F5FE8]/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <ICONS.UserSolid className="w-10 h-10 text-[#9F5FE8]" />
          </div>
          <h2 className="text-2xl font-bold mb-3">ابدأ من الشخصية</h2>
          <p className="text-gray-400 mb-6 text-sm">
            استخدم بحث جوجل المتقدم للتعرف على الشخصيات عبر الاسم بدقة عالية.
          </p>
          <button className="mt-auto px-8 py-3 bg-[#9F5FE8] text-white rounded-lg font-bold shadow-lg shadow-[#9F5FE8]/20 group-hover:brightness-110 transition-all">
            البحث عن شخصية
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;