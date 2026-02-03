

import React, { useState, useEffect } from 'react';
import { Person, CaseAnalysis, Roadmap } from './types';
import Home from './pages/Home';
import Upload from './pages/Upload';
import Describe from './pages/Describe';
import Analysis from './pages/Analysis';
import RoadmapPage from './pages/Roadmap';
import Header from './components/layout/Header';
import { ICONS } from './constants';

type View = 'home' | 'upload' | 'describe' | 'analysis' | 'roadmap';

const App: React.FC = () => {
  const [view, setView] = useState<View>('home');
  const [currentPerson, setCurrentPerson] = useState<Person | null>(null);
  const [currentAnalysis, setCurrentAnalysis] = useState<CaseAnalysis | null>(null);
  const [currentRoadmap, setCurrentRoadmap] = useState<Roadmap | null>(null);

  const navigateTo = (newView: View) => {
    window.scrollTo(0, 0);
    setView(newView);
  };
  
  return (
    <div className="min-h-screen flex flex-col transition-all duration-300">
      <Header onHome={() => navigateTo('home')} />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {view === 'home' && (
          <Home 
            onStartPerson={() => navigateTo('upload')} 
            onStartCase={() => navigateTo('describe')}
          />
        )}

        {view === 'upload' && (
          <Upload 
            onPersonFound={(person) => {
              setCurrentPerson(person);
              setCurrentAnalysis(null); // Clear case analysis when focusing on a person
              navigateTo('analysis');
            }}
            onBack={() => navigateTo('home')}
          />
        )}

        {view === 'describe' && (
          <Describe 
            onAnalysisComplete={(analysis) => {
              setCurrentAnalysis(analysis);
              setCurrentPerson(null); // Clear person when focusing on a case
              navigateTo('analysis');
            }}
            onBack={() => navigateTo('home')}
          />
        )}
        
        {view === 'analysis' && (
          <Analysis 
            person={currentPerson} 
            analysis={currentAnalysis}
            onGenerateRoadmap={(roadmap) => {
              setCurrentRoadmap(roadmap);
              navigateTo('roadmap');
            }}
            onBack={() => navigateTo(currentPerson ? 'upload' : 'describe')}
          />
        )}

        {view === 'roadmap' && (
          <RoadmapPage 
            roadmap={currentRoadmap} 
            analysis={currentAnalysis}
            onBack={() => navigateTo('analysis')}
          />
        )}
      </main>

      <footer className="py-6 border-t border-white/10 text-center text-gray-400 text-sm">
        <p>© {new Date().getFullYear()} سَبْر | SABR - منصة الاستقصاء الذكية</p>
      </footer>
    </div>
  );
};

export default App;