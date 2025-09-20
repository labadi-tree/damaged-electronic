
import React, { useState, useCallback, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { AnalysisCard } from './components/AnalysisCard';
import { Button } from './components/Button';
import { analyzeCircuitBoard } from './services/geminiService';
import type { AnalysisResponse } from './types';
import { CircuitIcon, InfoIcon, WarningIcon, LoadingIcon, TrashIcon, CheckCircleIcon } from './components/Icons';

const App: React.FC = () => {
  const [frontImageFile, setFrontImageFile] = useState<File | null>(null);
  const [backImageFile, setBackImageFile] = useState<File | null>(null);
  const [circuitName, setCircuitName] = useState<string>('');

  const [frontImagePreview, setFrontImagePreview] = useState<string | null>(null);
  const [backImagePreview, setBackImagePreview] = useState<string | null>(null);

  const [analysisResult, setAnalysisResult] = useState<AnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setter: React.Dispatch<React.SetStateAction<File | null>>,
    previewSetter: React.Dispatch<React.SetStateAction<string | null>>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      setter(file);
      previewSetter(URL.createObjectURL(file));
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleAnalyze = useCallback(async () => {
    if (!frontImageFile) {
      setError('The front face image of the circuit is mandatory.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const frontImageBase64 = await fileToBase64(frontImageFile);
      const frontImageMimeType = frontImageFile.type;
      
      let backImagePayload: { data: string; mimeType: string } | null = null;
      if (backImageFile) {
        const backImageBase64 = await fileToBase64(backImageFile);
        backImagePayload = { data: backImageBase64, mimeType: backImageFile.type };
      }

      const result = await analyzeCircuitBoard(
        { data: frontImageBase64, mimeType: frontImageMimeType },
        backImagePayload,
        circuitName
      );
      setAnalysisResult(result);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze the circuit board. The API key might be invalid or the service is unavailable. Please check the console for more details.');
    } finally {
      setIsLoading(false);
    }
  }, [frontImageFile, backImageFile, circuitName]);

  const handleReset = () => {
    setFrontImageFile(null);
    setBackImageFile(null);
    setCircuitName('');
    if(frontImagePreview) URL.revokeObjectURL(frontImagePreview);
    if(backImagePreview) URL.revokeObjectURL(backImagePreview);
    setFrontImagePreview(null);
    setBackImagePreview(null);
    setAnalysisResult(null);
    setIsLoading(false);
    setError(null);
  };
  
  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      if(frontImagePreview) URL.revokeObjectURL(frontImagePreview);
      if(backImagePreview) URL.revokeObjectURL(backImagePreview);
    }
  }, [frontImagePreview, backImagePreview]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-cyan-400 mb-2 flex items-center justify-center gap-3">
            <CircuitIcon /> Circuit Damage Analyzer
          </h1>
          <p className="text-lg text-gray-400">
            Upload circuit board images to identify components and detect damages with AI.
          </p>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Column 1: Inputs */}
          <div className="lg:col-span-1 bg-gray-800/50 p-6 rounded-lg border border-gray-700 space-y-6">
            <h2 className="text-2xl font-semibold text-white border-b-2 border-cyan-500 pb-2">Inputs</h2>
            <ImageUploader
              id="front-image"
              label="Circuit Face (Mandatory)"
              imagePreviewUrl={frontImagePreview}
              onChange={(e) => handleFileChange(e, setFrontImageFile, setFrontImagePreview)}
              isMandatory={true}
            />
            <ImageUploader
              id="back-image"
              label="Circuit Back (Optional)"
              imagePreviewUrl={backImagePreview}
              onChange={(e) => handleFileChange(e, setBackImageFile, setBackImagePreview)}
            />
            <div>
              <label htmlFor="circuit-name" className="block text-sm font-medium text-gray-300 mb-2">
                Circuit Name (Optional)
              </label>
              <input
                id="circuit-name"
                type="text"
                value={circuitName}
                onChange={(e) => setCircuitName(e.target.value)}
                placeholder="e.g., Raspberry Pi 4 Model B"
                className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-white placeholder-gray-400 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button onClick={handleAnalyze} disabled={!frontImageFile || isLoading} fullWidth>
                {isLoading ? <><LoadingIcon /> Analyzing...</> : 'Analyze Circuit'}
              </Button>
              <Button onClick={handleReset} variant="secondary" fullWidth>
                <TrashIcon /> Reset
              </Button>
            </div>
            {error && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-md flex items-start gap-3">
                <WarningIcon className="mt-1 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Column 2: Board Info */}
          <AnalysisCard
            title="Board Information"
            icon={<InfoIcon />}
            isLoading={isLoading}
          >
            {analysisResult?.boardInfo ? (
              <div className="space-y-4 text-gray-300">
                <div>
                  <h4 className="font-semibold text-cyan-400">Board Name:</h4>
                  <p>{analysisResult.boardInfo.name}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-cyan-400">Function:</h4>
                  <p>{analysisResult.boardInfo.function}</p>
                </div>
              </div>
            ) : (
               <p className="text-gray-500">Board name and function will be displayed here after analysis.</p>
            )}
          </AnalysisCard>
          
          {/* Column 3: Damage Report */}
          <AnalysisCard
            title="Damaged Components"
            icon={<WarningIcon />}
            isLoading={isLoading}
          >
             {analysisResult?.damagedComponents && analysisResult.damagedComponents.length > 0 ? (
              <ul className="space-y-2 list-inside">
                {analysisResult.damagedComponents.map((component, index) => (
                  <li key={index} className="flex items-start gap-2 text-yellow-400">
                     <CheckCircleIcon className="text-yellow-500 mt-1 flex-shrink-0" />
                     <span>{component}</span>
                  </li>
                ))}
              </ul>
            ) : analysisResult ? (
                 <p className="text-green-400">No damaged components were detected.</p>
            ) : (
                <p className="text-gray-500">Detected damages and component names will appear here.</p>
            )}
          </AnalysisCard>
        </main>
      </div>
    </div>
  );
};

export default App;
