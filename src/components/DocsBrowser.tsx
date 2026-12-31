import { useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Search } from 'lucide-react';
import { SKILL_DOCS } from '../lib/docs';

export function DocsBrowser() {
  const [selectedId, setSelectedId] = useState<string>(SKILL_DOCS[0].id);
  const [query, setQuery] = useState<string>('');

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SKILL_DOCS;
    return SKILL_DOCS.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.domain.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q),
    );
  }, [query]);

  const activeDoc =
    filteredDocs.find((d) => d.id === selectedId) ??
    SKILL_DOCS.find((d) => d.id === selectedId) ??
    SKILL_DOCS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <aside className="space-y-4 lg:col-span-4 xl:col-span-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#6c7385]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search docs & rules..."
            aria-label="Search documentation"
            className="w-full rounded-md border border-[#252933] bg-[#13151a] py-2 pr-3 pl-9 text-sm text-[#eceef2] placeholder:text-[#6c7385] focus:border-[#e8b84b] focus:outline-none"
          />
        </div>

        <nav aria-label="Skill reference documents" className="divide-y divide-[#1f232c] rounded-lg border border-[#252933] bg-[#13151a]">
          {filteredDocs.length === 0 ? (
            <p className="p-4 text-xs text-[#98a0b0]">No matching documents found.</p>
          ) : (
            filteredDocs.map((doc) => {
              const active = doc.id === activeDoc.id;
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedId(doc.id)}
                  className={`block w-full px-4 py-3 text-left transition-colors ${
                    active
                      ? 'bg-[#1a1d24] text-[#f4f6fa]'
                      : 'text-[#d6dae3] hover:bg-[#171a21]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#98a0b0]">
                    <span>{doc.domain}</span>
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-[#e8b84b]" aria-hidden="true" />}
                  </div>
                  <div className="mt-0.5 text-sm font-medium leading-snug">{doc.title}</div>
                  <div className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#8d95a6]">
                    {doc.summary}
                  </div>
                </button>
              );
            })
          )}
        </nav>
      </aside>

      <article className="min-w-0 rounded-lg border border-[#252933] bg-[#13151a] p-6 lg:col-span-8 xl:col-span-9">
        <div className="mb-5 border-b border-[#252933] pb-4 text-xs text-[#98a0b0]">
          <span className="font-mono text-[#f5d88e]">{activeDoc.path}</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>{activeDoc.domain}</span>
        </div>
        <div className="studio-prose">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{activeDoc.content}</ReactMarkdown>
        </div>
      </article>
    </div>
  );
}
