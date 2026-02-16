import React, { useState, useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

interface CarInspectionPanelProps {
  imageSrc: string;
  analysisResult?: any;
  isProcessing: boolean;
}

const CarInspectionPanel: React.FC<CarInspectionPanelProps> = ({ imageSrc, analysisResult, isProcessing }) => {
  const [activeHotspot, setActiveHotspot] = useState<number | null>(null);
  const [imgDimensions, setImgDimensions] = useState({ width: 0, height: 0 });

  const handleImageLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = event.currentTarget;
    setImgDimensions({ width: naturalWidth, height: naturalHeight });
  };

  // Process detections from API
  const detections = analysisResult?.detections.map((det: any, index: number) => {
    // Convert xyxy to percentages
    const { bbox } = det;
    const width = bbox.x2 - bbox.x1;
    const height = bbox.y2 - bbox.y1;
    
    // Safety check for dimensions
    if (imgDimensions.width === 0) return null;

    return {
        id: index,
        top: `${(bbox.y1 / imgDimensions.height) * 100}%`,
        left: `${(bbox.x1 / imgDimensions.width) * 100}%`,
        width: `${(width / imgDimensions.width) * 100}%`,
        height: `${(height / imgDimensions.height) * 100}%`,
        label: `${det.class_name} (${det.confidence.toFixed(2)}) - ${det.damage_type}`,
        confidence: `${(det.confidence * 100).toFixed(0)}%`,
        type: det.damage_type.toLowerCase(),
        severity: det.severity
    };
  }).filter(Boolean) || [];

  const defectCount = detections.length;
  const isFuncDamage = detections.some((d: any) => d.type === 'functional');
  const maxConfidence = detections.length > 0 ? Math.max(...analysisResult.detections.map((d:any) => d.confidence)) : 0;

  return (
    <div className="flex flex-col h-full w-full px-0 lg:pr-2"> 
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4 md:gap-0">
        <div>
           <div className="flex items-center gap-2 text-gray-400 mb-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-neon-lime">AI Inference V8.3</span>
           </div>
           <h1 className="text-3xl md:text-4xl font-medium text-gray-900 tracking-tight">Damage Assessment</h1>
        </div>

        {/* Status Pills */}
        <div className="flex gap-2">
            <div className="px-4 py-2 bg-white rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.05)] border border-gray-100 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isProcessing ? 'bg-yellow-400 animate-pulse' : 'bg-green-500'}`}></div>
                <span className="text-sm font-semibold text-gray-700">{isProcessing ? 'Processing...' : 'Ready'}</span>
            </div>
        </div>
      </div>

      {/* Main Car Card */}
      <div className="bg-white rounded-[2rem] p-4 md:p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 mb-6 flex flex-col items-center w-full h-[calc(100vh-220px)] min-h-[400px]">
        {/* Car Header Info */}
        <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-end mb-4 border-b border-gray-100 pb-3 shrink-0 gap-3 md:gap-0">
            <div>
                <h2 className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">Vehicle Analysis</h2>
                <div className="flex flex-wrap gap-2 mt-2">
                    {analysisResult && (
                        <>
                            <div className="flex items-center gap-2 px-3 py-1 bg-gray-900 text-white rounded-full text-[10px] md:text-xs font-medium shadow-sm">
                                <span className="w-1.5 h-1.5 bg-neon-lime rounded-full shadow-[0_0_8px_rgba(200,255,100,0.6)]"></span>
                                {(maxConfidence * 100).toFixed(0)}% Confidence
                            </div>
                            <div className="px-3 py-1 bg-gray-50 text-gray-600 rounded-full text-[10px] md:text-xs font-medium border border-gray-100">
                                {defectCount} Issues Detailed
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>

        {/* Car Image Area - Flex Growth to Fit */}
        <div className="relative w-full flex-1 min-h-0 flex items-center justify-center bg-gray-50/50 rounded-xl border border-gray-100/50 p-2">
            <img 
                src={imageSrc} 
                alt="Inspected Vehicle"
                className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl shadow-sm border border-gray-100 bg-gray-50 block"
                onLoad={handleImageLoad}
            />
            
            {/* Scanning Effect Overlay */}
            {isProcessing && (
                <div className="absolute inset-0 bg-black/10 z-20 rounded-xl overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-neon-lime shadow-[0_0_20px_rgba(50,255,100,0.8)] animate-scan"></div>
                </div>
            )}

            {/* Bounding Boxes */}
            {!isProcessing && detections.map((det: any) => (
                <div 
                    key={det.id}
                    className={`absolute border-2 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,0,0,0.3)] z-10 box-border
                        ${det.severity === 'Critical' ? 'border-red-600 shadow-[0_0_15px_rgba(220,38,38,0.4)]' : 
                          det.severity === 'High' ? 'border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.4)]' : 
                          'border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.3)]'}`}
                    style={{ 
                        top: det.top, 
                        left: det.left, 
                        width: det.width, 
                        height: det.height,
                        backgroundColor: det.severity === 'Critical' ? 'rgba(220, 38, 38, 0.15)' : 
                                         det.severity === 'High' ? 'rgba(249, 115, 22, 0.15)' : 
                                         'rgba(250, 204, 21, 0.15)'
                    }}
                    onMouseEnter={() => setActiveHotspot(det.id)}
                    onMouseLeave={() => setActiveHotspot(null)}
                >
                    {/* Label Tag - Clear and Visible */}
                    <div className={`
                        absolute -top-10 left-1/2 -translate-x-1/2 px-3 py-2 rounded-md shadow-md whitespace-nowrap flex flex-col items-center gap-0.5
                        z-20
                        ${det.severity === 'Critical' ? 'bg-red-600 text-white border-red-700' : 
                          det.severity === 'High' ? 'bg-orange-500 text-white border-orange-600' : 
                          'bg-yellow-400 text-black border-yellow-500'}
                        border
                        transition-transform duration-200 ${activeHotspot === det.id ? 'scale-110 z-30' : 'scale-100'}
                    `}>
                        <div className="flex items-center gap-1.5 font-bold text-xs uppercase tracking-wide">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {det.label.split('(')[0]}
                        </div>
                        <span className={`text-[10px] font-semibold ${det.severity === 'Medium' || det.severity === 'Low' ? 'text-black/70' : 'text-white/90'}`}>
                            {det.severity} • {det.confidence}
                        </span>
                        
                        {/* Triangle pointing down */}
                        <div className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 border-b border-r
                            ${det.severity === 'Critical' ? 'bg-red-600 border-red-700' : 
                              det.severity === 'High' ? 'bg-orange-500 border-orange-600' : 
                              'bg-yellow-400 border-yellow-500'}
                        `}></div>
                    </div>
                </div>
            ))}
        </div>
      </div>
      
       <style>{`
        @keyframes scan {
            0% { top: 0%; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
            animation: scan 3s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        /* Custom Scrollbar Hide */
        .no-scrollbar::-webkit-scrollbar {
            display: none;
        }
        .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

// Helper Components
const Badge = ({ text, transparent }: { text: string; transparent?: boolean }) => (
    <span className={`px-3 py-1.5 rounded-lg text-[10px] font-medium tracking-wide ${transparent ? 'bg-transparent text-gray-500 border border-gray-200' : 'bg-gray-100 text-gray-600'}`}>
        {text}
    </span>
);

const FloatingButton = ({ icon, active }: { icon: React.ReactNode; active?: boolean }) => (
    <button className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${active ? 'bg-black text-white shadow-lg scale-110' : 'bg-white/80 text-gray-600 hover:bg-white hover:shadow-md backdrop-blur-sm'}`}>
        {icon}
    </button>
);

const FilterPill = ({ text, active }: { text: string; active?: boolean }) => (
    <button className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors border ${active ? 'bg-black text-white border-black' : 'bg-transparent text-gray-500 border-gray-200 hover:border-gray-300'}`}>
        {text}
    </button>
);

const ArrowLeftIcon = ({ className }: { className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>
)

export default CarInspectionPanel;