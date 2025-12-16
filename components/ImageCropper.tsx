import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { X, Check, ZoomIn, RotateCw } from 'lucide-react';
import getCroppedImg from '../utils/cropImage';

interface ImageCropperProps {
  imageSrc: string;
  aspect: number; // 16/9 or 1
  onCropComplete: (croppedBlob: Blob) => void;
  onCancel: () => void;
  title?: string;
}

export const ImageCropper: React.FC<ImageCropperProps> = ({ imageSrc, aspect, onCropComplete, onCancel, title }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const onCropChange = (crop: { x: number; y: number }) => {
    setCrop(crop);
  };

  const onZoomChange = (zoom: number) => {
    setZoom(zoom);
  };

  const onCropCompleteHandler = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
      onCropComplete(croppedBlob);
    } catch (e) {
      console.error(e);
      alert("Erro ao recortar imagem");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-lg rounded-2xl overflow-hidden flex flex-col h-[80vh] md:h-auto shadow-2xl animate-fade-in-up">
        
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-white z-10">
          <div>
              <h3 className="font-bold text-gray-800 text-lg">{title || 'Ajustar Imagem'}</h3>
              <p className="text-xs text-gray-500">Arraste e zoom para enquadrar</p>
          </div>
          <button onClick={onCancel} className="text-gray-400 hover:text-gray-600 p-1 bg-gray-100 rounded-full">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cropper Area */}
        <div className="relative flex-1 min-h-[300px] bg-gray-900">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={onCropChange}
            onCropComplete={onCropCompleteHandler}
            onZoomChange={onZoomChange}
            showGrid={true}
          />
        </div>

        {/* Controls */}
        <div className="p-4 md:p-6 bg-white border-t border-gray-100 space-y-4">
            <div className="flex items-center gap-3">
                <ZoomIn className="w-4 h-4 text-gray-400" />
                <input
                    type="range"
                    value={zoom}
                    min={1}
                    max={3}
                    step={0.1}
                    aria-labelledby="Zoom"
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
            </div>

            <div className="flex gap-3">
                <button 
                    onClick={onCancel}
                    className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                >
                    Cancelar
                </button>
                <button 
                    onClick={handleSave}
                    disabled={loading}
                    className="flex-1 py-2.5 rounded-xl bg-[#fc709f] text-white font-bold hover:bg-[#e05080] shadow-md hover:shadow-lg transition-all flex justify-center items-center gap-2"
                >
                    {loading ? 'Processando...' : <><Check className="w-4 h-4" /> Confirmar</>}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};