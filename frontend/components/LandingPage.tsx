import React, { useRef, useState } from 'react';
import { Upload, Camera, Zap, AlertCircle, CheckCircle2 } from 'lucide-react';

interface LandingPageProps {
  onImageSelect: (imageSrc: string, file: File) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onImageSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  // Helper to convert dataURL to File
  const dataURLtoFile = (dataurl: string, filename: string) => {
    let arr = dataurl.split(','), mime = arr[0].match(/:(.*?);/)?.[1];
    let bstr = atob(arr[1]), n = bstr.length, u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onImageSelect(event.target.result as string, file);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          onImageSelect(event.target.result as string, file);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please ensure you have granted permission.");
      setIsCameraOpen(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        const file = dataURLtoFile(dataUrl, 'camera-capture.jpg');
        
        // Stop stream
        const stream = videoRef.current.srcObject as MediaStream;
        stream?.getTracks().forEach(track => track.stop());
        
        onImageSelect(dataUrl, file);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden">
      {/* Abstract Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-lime/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-400/20 rounded-full blur-[120px]" />

      <div className="max-w-4xl w-full bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-white p-12 flex flex-col md:flex-row gap-12 relative z-10">
        
        {/* Left Content */}
        <div className="flex-1 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 w-fit mb-6">
            <Zap className="w-4 h-4 text-neon-lime fill-current" />
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">AI-Powered Inspection</span>
          </div>
          
          <h1 className="text-5xl font-bold text-text-main leading-tight mb-6">
            Vehicle Damage <br/> 
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-500">Detection System</span>
          </h1>
          
          <p className="text-gray-500 text-lg mb-8 leading-relaxed">
            Instantly analyze vehicle body damage using our YOLOv8 architecture. Detect scratches, dents, cracks, and shattered glass with real-time severity assessment.
          </p>

          <div className="flex flex-wrap gap-3">
             {['Dent', 'Scratch', 'Crack', 'Shattered Glass', 'Flat Tire'].map((tag) => (
               <span key={tag} className="px-3 py-1 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-500 shadow-sm">
                 {tag}
               </span>
             ))}
          </div>
        </div>

        {/* Right Action Area */}
        <div className="flex-1 flex flex-col gap-6">
            
            {/* Camera View */}
            {isCameraOpen ? (
                <div className="bg-black rounded-3xl overflow-hidden relative aspect-video shadow-lg">
                    <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                    <button 
                        onClick={capturePhoto}
                        className="absolute bottom-4 left-1/2 -translate-x-1/2 w-16 h-16 bg-white rounded-full border-4 border-gray-300 shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
                    >
                        <div className="w-12 h-12 bg-red-500 rounded-full" />
                    </button>
                    <button 
                        onClick={() => setIsCameraOpen(false)}
                        className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full"
                    >
                        ✕
                    </button>
                </div>
            ) : (
                <>
                    {/* Drag & Drop Zone */}
                    <div 
                        className={`flex-1 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-8 transition-all cursor-pointer group ${isDragOver ? 'border-neon-lime bg-neon-lime/5' : 'border-gray-300 hover:border-gray-400 bg-gray-50'}`}
                        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
                        onDragLeave={() => setIsDragOver(false)}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
                        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Upload className="w-8 h-8 text-gray-700" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Upload Vehicle Image</h3>
                        <p className="text-sm text-gray-500 text-center">Drag and drop or click to browse files</p>
                    </div>

                    {/* Camera Button */}
                    <button 
                        onClick={startCamera}
                        className="bg-black text-white p-6 rounded-3xl flex items-center justify-between hover:bg-gray-900 transition-colors shadow-lg group"
                    >
                        <div className="flex flex-col items-start">
                            <span className="font-bold text-lg">Use Camera</span>
                            <span className="text-sm text-gray-400">Take a photo instantly</span>
                        </div>
                        <Camera className="w-8 h-8 text-neon-lime group-hover:rotate-12 transition-transform" />
                    </button>
                </>
            )}
        </div>
      </div>
    </div>
  );
};

export default LandingPage;