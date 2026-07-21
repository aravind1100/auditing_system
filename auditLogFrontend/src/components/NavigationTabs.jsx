import { LayoutDashboard, UploadCloud } from 'lucide-react';

export default function NavigationTabs({ activeTab, setActiveTab }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-800 pb-3 w-full">
      <div className="flex items-center gap-1.5 sm:gap-2 bg-slate-900/80 p-1 sm:p-1.5 rounded-2xl border border-slate-800 w-full sm:w-auto">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`flex-1 sm:flex-initial px-3 sm:px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 sm:gap-2 ${
            activeTab === 'dashboard'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <LayoutDashboard className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">Audit Logs & Explorer</span>
        </button>
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 sm:flex-initial px-3 sm:px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 sm:gap-2 ${
            activeTab === 'upload'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
          }`}
        >
          <UploadCloud className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="truncate">Bulk Ingestion</span>
        </button>
      </div>
    </div>
  );
}
