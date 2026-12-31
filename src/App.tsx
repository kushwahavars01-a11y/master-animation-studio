import { useState } from 'react';
import { vectorDirection } from '../assets/easing';
import { SpringLab } from './components/SpringLab';
import { AuditorPanel } from './components/AuditorPanel';
import { DocsBrowser } from './components/DocsBrowser';
import { LoudnormPanel } from './components/LoudnormPanel';

type TabId = 'spring' | 'auditor' | 'docs' | 'loudnorm';

const TABS: { id: TabId; label: string }[] = [
  { id: 'spring', label: 'Spring & Tokens' },
  { id: 'auditor', label: 'Motion Auditor' },
  { id: 'docs', label: 'Skill Reference' },
  { id: 'loudnorm', label: 'Loudnorm Helper' },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('spring');
  const [direction, setDirection] = useState<1 | -1>(1);

  const selectTab = (nextId: TabId) => {
    if (nextId === activeTab) return;
    const fromIdx = TABS.findIndex((t) => t.id === activeTab);
    const toIdx = TABS.findIndex((t) => t.id === nextId);
    setDirection(vectorDirection(fromIdx, toIdx));
    setActiveTab(nextId);
  };

  return (
    <div className="min-h-screen bg-[#0c0d10] text-[#eceef2]">
      <header className="border-b border-[#252933] bg-[#0c0d10]/95 backdrop-blur-sm sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 pt-4 sm:flex-row sm:items-end sm:justify-between sm:px-8 sm:pt-5">
          <div className="pb-1 sm:pb-4">
            <h1 className="font-display text-lg font-semibold tracking-tight text-[#f4f6fa]">
              Master Animation Studio
            </h1>
            <p className="text-xs text-[#98a0b0]">
              Skill Pack v1.0.0 · Motion Engineering &amp; QA Workbench
            </p>
          </div>

          <nav aria-label="Primary sections" className="flex items-center gap-6 overflow-x-auto">
            {TABS.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative shrink-0 whitespace-nowrap pb-3.5 text-sm font-medium transition-colors ${
                    active ? 'text-[#f4f6fa]' : 'text-[#98a0b0] hover:text-[#eceef2]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span
                      className="absolute inset-x-0 bottom-0 h-[2px] bg-[#e8b84b]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
        <div
          key={activeTab}
          className={direction === 1 ? 'mas-enter-fwd' : 'mas-enter-bwd'}
        >
          {activeTab === 'spring' && <SpringLab />}
          {activeTab === 'auditor' && <AuditorPanel />}
          {activeTab === 'docs' && <DocsBrowser />}
          {activeTab === 'loudnorm' && <LoudnormPanel />}
        </div>
      </main>

      <footer className="border-t border-[#1e222b] py-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 text-xs text-[#8d95a6] sm:px-8">
          <span>Master Animation Studio · MIT License</span>
          <span>14 adapted animation domains · 31-skill routing atlas</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
