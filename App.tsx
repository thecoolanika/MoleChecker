
import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { MoleScanner } from './components/MoleScanner';
import { MoleHistory } from './components/MoleHistory';
import { Disclaimer } from './components/Disclaimer';
import type { MoleScan } from './types';
import { analyzeMoleImage } from './services/geminiService';

const App: React.FC = () => {
  const [scans, setScans] = useState<MoleScan[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const storedScans = localStorage.getItem('moleScans');
      if (storedScans) {
        setScans(JSON.parse(storedScans));
      }
    } catch (e) {
      console.error("Failed to load scans from local storage", e);
      setError("Could not load your saved scans.");
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('moleScans', JSON.stringify(scans));
    } catch (e) {
      console.error("Failed to save scans to local storage", e);
      setError("Could not save your new scan.");
    }
  }, [scans]);

  const handleScan = useCallback(async (imageBase64: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await analyzeMoleImage(imageBase64);
      const newScan: MoleScan = {
        id: new Date().toISOString(),
        date: new Date().toLocaleDateString(),
        image: imageBase64,
        ...result,
      };
      setScans(prevScans => [newScan, ...prevScans]);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteScan = (id: string) => {
    setScans(prevScans => prevScans.filter(scan => scan.id !== id));
  };


  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <MoleScanner onScan={handleScan} isLoading={isLoading} error={error} />
          </div>
          <div className="lg:col-span-2">
            <MoleHistory scans={scans} onDelete={deleteScan} />
          </div>
        </div>
      </main>
      <Disclaimer />
    </div>
  );
};

export default App;
