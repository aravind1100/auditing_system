import { useState } from 'react';
import Navbar from './components/Navbar';
import NavigationTabs from './components/NavigationTabs';
import LogDashboard from './components/LogDashboard';
import BulkUpload from './components/BulkUpload';
import UploadHistory from './components/UploadHistory';
import Footer from './components/Footer';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'upload'
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [uploadHistory, setUploadHistory] = useState([]);

  const handleUploadSuccess = (data) => {
    setUploadHistory((prev) => [
      {
        id: Date.now(),
        time: new Date().toLocaleTimeString(),
        count: data.count,
        timeTaken: data.timeTakenSeconds,
      },
      ...prev,
    ]);

    // Automatically trigger dashboard refresh & switch tab after success
    setRefreshTrigger((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navbar Header */}
      <Navbar />

      {/* Main Content View */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8 flex flex-col gap-6 sm:gap-8">
        {/* Navigation Tabs */}
        <NavigationTabs activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Tab 1: Log Dashboard (Table, Search, Filter, Pagination, Stats) */}
        {activeTab === 'dashboard' && (
          <LogDashboard refreshTrigger={refreshTrigger} />
        )}

        {/* Tab 2: Bulk Upload Ingestion */}
        {activeTab === 'upload' && (
          <div className="space-y-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-2xl font-extrabold text-white tracking-tight sm:text-3xl">
                System Audit Log Bulk Ingestion
              </h2>
              <p className="mt-2 text-slate-400 text-xs leading-relaxed">
                Upload JSON audit log datasets directly into MongoDB. Accepts array files containing up to 10,000 records per upload batch.
              </p>
            </div>

            <BulkUpload onUploadSuccess={handleUploadSuccess} />

            {/* Ingestion Batch Activity History */}
            <UploadHistory history={uploadHistory} />
          </div>
        )}
      </main>

      {/* Application Footer */}
      <Footer />
    </div>
  );
}
