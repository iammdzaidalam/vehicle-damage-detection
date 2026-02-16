import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import TopNavigation from './components/TopNavigation';
import CarInspectionPanel from './components/CarInspectionPanel';
import ReportPanel from './components/ReportPanel';
import LandingPage from './components/LandingPage';

const App: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleImageSelect = async (imageSrc: string, file?: File) => {
    setUploadedImage(imageSrc);
    setIsProcessing(true);
    setAnalysisResult(null);

    if (file) {
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('http://localhost:8000/predict', {
                method: 'POST',
                body: formData,
            });
            
            if (response.ok) {
                const data = await response.json();
                setAnalysisResult(data);
            } else {
                console.error("API Error:", response.statusText);
            }
        } catch (error) {
            console.error("Fetch Error:", error);
        } finally {
            setIsProcessing(false);
        }
    } else {
        // If imageSrc comes from drag-drop but we don't have the File object easily exposed 
        // (LandingPage might need update to pass File), we might need to fetch blob.
        // For now, assuming LandingPage passes File.
        setIsProcessing(false); 
    }
  };

  const handleReset = () => {
    setUploadedImage(null);
    setAnalysisResult(null);
  };

  if (!uploadedImage) {
    return <LandingPage onImageSelect={handleImageSelect} />;
  }

  return (
    <div className="min-h-screen bg-[#ECECEC] font-sans text-text-main flex overflow-hidden">
      {/* Main Content Area */}
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col px-2 md:px-6 py-4 h-screen overflow-hidden">
        <TopNavigation onReset={handleReset} />
        
        <div className="flex flex-col lg:flex-row flex-1 gap-4 lg:gap-6 overflow-y-auto px-2 md:px-4 pb-4 scroll-smooth">
            {/* Center Section: Car View & AI */}
            <section className="flex flex-col min-w-0 w-full flex-1 shrink-0">
                <CarInspectionPanel 
                    imageSrc={uploadedImage} 
                    analysisResult={analysisResult}
                    isProcessing={isProcessing}
                />
            </section>

            {/* Right Section: Reports */}
            <aside className="w-full lg:w-[400px] shrink-0 h-auto lg:h-full pb-6 lg:pb-0">
                <ReportPanel analysisResult={analysisResult} />
            </aside>
        </div>
      </main>
    </div>
  );
};

export default App;