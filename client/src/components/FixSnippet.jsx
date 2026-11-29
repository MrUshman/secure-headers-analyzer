import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

const TABS = [
  { key: 'nginx', label: 'Nginx' },
  { key: 'apache', label: 'Apache' },
  { key: 'iis', label: 'IIS' },
  { key: 'express', label: 'Express (Helmet)' },
  { key: 'cloudflare', label: 'Cloudflare' }
];

export default function FixSnippet({ snippets = {} }) {
  const [activeTab, setActiveTab] = useState('nginx');
  const [copied, setCopied] = useState(false);
  const code = snippets[activeTab] || '# No snippet available';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  };

  return (
    <div className="mt-3 border border-slate-200 rounded-lg overflow-hidden bg-slate-900 text-slate-100">
      <div className="flex items-center justify-between bg-slate-800 px-3 py-2 border-b border-slate-700">
        <div className="flex items-center gap-1 flex-wrap">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition ${
                activeTab === tab.key
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white px-2 py-1 rounded hover:bg-slate-700"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="p-3 text-xs font-mono overflow-x-auto whitespace-pre-wrap">{code}</pre>
    </div>
  );
}
