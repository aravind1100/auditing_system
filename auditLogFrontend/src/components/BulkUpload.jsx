import React, { useState, useRef } from 'react';
import { UploadCloud, FileJson, CheckCircle2, AlertCircle, Loader2, RefreshCw, Database, Download } from 'lucide-react';
import { bulkUploadLogs } from '../services/api';

export default function BulkUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [parsedData, setParsedData] = useState(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'parsing' | 'ready' | 'uploading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [uploadResult, setUploadResult] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith('.json')) {
      setStatus('error');
      setErrorMessage('Please select a valid JSON file (.json).');
      return;
    }

    setFile(selectedFile);
    setStatus('parsing');
    setErrorMessage('');
    setUploadResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        if (!Array.isArray(json)) {
          throw new Error('JSON file must contain an array of log records.');
        }
        setParsedData(json);
        setStatus('ready');
      } catch (err) {
        setStatus('error');
        setErrorMessage(`JSON Parsing Error: ${err.message}`);
      }
    };
    reader.onerror = () => {
      setStatus('error');
      setErrorMessage('Failed to read file from disk.');
    };
    reader.readAsText(selectedFile);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!parsedData || parsedData.length === 0) return;

    setStatus('uploading');
    setErrorMessage('');

    try {
      const data = await bulkUploadLogs(parsedData);

      if (data && data.success) {
        setStatus('success');
        setUploadResult(data);
        if (onUploadSuccess) {
          onUploadSuccess(data);
        }
      } else {
        throw new Error(data.message || 'Bulk upload failed');
      }
    } catch (err) {
      console.error('Upload Error:', err);
      setStatus('error');
      setErrorMessage(
        err.response?.data?.message || err.message || 'Server error while performing bulk upload.'
      );
    }
  };

  const resetUpload = () => {
    setFile(null);
    setParsedData(null);
    setStatus('idle');
    setErrorMessage('');
    setUploadResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="glass-panel rounded-2xl p-6 shadow-2xl border border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-400" />
              Bulk Log Ingestion
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Upload up to 10,000 JSON system audit logs in a single request
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/logs.json"
              download="logs.json"
              className="px-3.5 py-1.5 text-xs font-semibold text-indigo-300 hover:text-white bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-500/40 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" /> Download logs.json
            </a>
            {status !== 'idle' && (
              <button
                onClick={resetUpload}
                className="px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Reset
              </button>
            )}
          </div>
        </div>

        {/* Dropzone Area */}
        {status === 'idle' || status === 'error' ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all duration-200 ${
              isDragOver
                ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]'
                : status === 'error'
                ? 'border-red-500/50 bg-red-500/5 hover:border-red-500'
                : 'border-slate-700 bg-slate-900/40 hover:border-indigo-500/50 hover:bg-slate-900/80'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => handleFileSelect(e.target.files[0])}
              accept=".json"
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-4 ring-1 ring-indigo-500/20">
                <UploadCloud className="w-7 h-7" />
              </div>
              <p className="text-base font-medium text-slate-200">
                Click to upload or drag & drop JSON log file
              </p>
              <p className="text-xs text-slate-500 mt-2">
                Supports arrays up to 10,000 JSON log records (`logs.json`)
              </p>
            </div>
          </div>
        ) : null}

        {/* Parsing state */}
        {status === 'parsing' && (
          <div className="border border-slate-800 bg-slate-900/60 rounded-xl p-8 text-center flex flex-col items-center">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin mb-3" />
            <p className="text-sm font-medium text-slate-300">Reading and validating JSON file...</p>
          </div>
        )}

        {/* File Ready to Upload State */}
        {(status === 'ready' || status === 'uploading') && parsedData && (
          <div className="border border-indigo-500/30 bg-indigo-950/20 rounded-xl p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0">
                  <FileJson className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white truncate max-w-[200px] sm:max-w-xs">{file?.name}</h4>
                  <p className="text-xs text-slate-400">
                    {(file?.size / (1024 * 1024)).toFixed(2)} MB •{' '}
                    <span className="text-indigo-400 font-medium">{parsedData.length.toLocaleString()} records</span> detected
                  </p>
                </div>
              </div>
              <button
                onClick={handleUpload}
                disabled={status === 'uploading'}
                className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-sm rounded-lg transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2"
              >
                {status === 'uploading' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Ingesting to DB...
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-4 h-4" /> Start Bulk Upload
                  </>
                )}
              </button>
            </div>

            {/* Preview snippet */}
            <div className="mt-4 pt-4 border-t border-slate-800">
              <p className="text-xs font-semibold text-slate-400 mb-2">Payload Sample Preview (Record #1):</p>
              <pre className="text-xs font-mono bg-slate-950 p-3 rounded-lg text-slate-300 overflow-x-auto max-h-32 border border-slate-800">
                {JSON.stringify(parsedData[0], null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* Success State */}
        {status === 'success' && uploadResult && (
          <div className="border border-emerald-500/30 bg-emerald-950/20 rounded-xl p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3 ring-1 ring-emerald-500/40">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Bulk Ingestion Complete!</h3>
            <p className="text-sm text-emerald-300/90 mb-4">{uploadResult.message}</p>
            <div className="inline-flex items-center gap-6 px-4 py-2 bg-slate-900/80 rounded-lg text-xs border border-slate-800">
              <div>
                <span className="text-slate-400">Total Inserted:</span>{' '}
                <strong className="text-white font-semibold">{uploadResult.count?.toLocaleString()}</strong>
              </div>
              <div className="h-3 w-px bg-slate-700"></div>
              <div>
                <span className="text-slate-400">Time Taken:</span>{' '}
                <strong className="text-emerald-400 font-semibold">{uploadResult.timeTakenSeconds}s</strong>
              </div>
            </div>
          </div>
        )}

        {/* Error Notification */}
        {status === 'error' && errorMessage && (
          <div className="mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="text-xs text-red-300">
              <strong className="font-semibold block text-red-200">Upload Failure</strong>
              {errorMessage}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
