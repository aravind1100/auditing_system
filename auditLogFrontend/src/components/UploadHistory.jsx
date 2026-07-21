import { FileText, Server } from 'lucide-react';

export default function UploadHistory({ history }) {
  if (!history || history.length === 0) return null;

  return (
    <div className="w-full max-w-4xl mx-auto glass-card rounded-xl p-4 sm:p-6 border border-slate-800">
      <h3 className="text-xs sm:text-sm font-semibold text-white mb-3 sm:mb-4 flex items-center gap-2">
        <FileText className="w-4 h-4 text-indigo-400" /> Recent Bulk Ingestion Batches
      </h3>
      <div className="space-y-2">
        {history.map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between text-xs p-3 rounded-lg bg-slate-900/60 border border-slate-800/80 gap-2"
          >
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="text-slate-300">Batch Upload at {item.time}</span>
            </div>
            <div className="flex items-center gap-3 sm:gap-4 text-[11px] sm:text-xs justify-between sm:justify-end">
              <span className="text-indigo-400 font-semibold">{item.count.toLocaleString()} logs</span>
              <span className="text-slate-500">Duration: {item.timeTaken}s</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
