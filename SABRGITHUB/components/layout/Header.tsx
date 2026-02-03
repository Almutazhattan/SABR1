
import React from 'react';

interface HeaderProps {
  onHome: () => void;
}

const Header: React.FC<HeaderProps> = ({ onHome }) => {
  return (
    <header className="sticky top-0 z-50 bg-[#1A1A1A]/80 backdrop-blur-md border-b border-white/10">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <div 
          onClick={onHome}
          className="cursor-pointer flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-lg flex items-center justify-center border-2 border-[#00C49E] bg-[#00C49E]/10">
            <span className="font-bold text-2xl text-[#00C49E]">س</span>
          </div>
          <span className="text-xl font-bold tracking-tight" style={{direction: 'ltr'}}>
            <span className="font-sans text-white">SABR</span>
            <span className="text-[#00C49E]"> | سَبْر</span>
          </span>
        </div>
        
        <nav className="flex items-center gap-8">
          <button onClick={onHome} className="text-sm font-bold text-white relative pb-1 after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-0.5 after:bg-[#C8FF00] after:rounded-full">الرئيسية</button>
          <button className="text-sm font-medium text-gray-600 cursor-not-allowed" disabled>أرشيف القضايا</button>
          <button className="bg-[#C8FF00] text-[#1A1A1A] px-5 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-opacity">
            طلب عرض تجريبي
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;