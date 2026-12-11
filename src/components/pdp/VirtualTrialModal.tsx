import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { m } from 'framer-motion';
import { Camera, CameraOff, RotateCcw, Sparkles, Upload } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import type { VtonMode, VtonResult, VtonStatus } from '../../types/ai';
import { mockVirtualTryOnService } from '../../services/aiVirtualTryOn';
import { useAuthStore } from '../../store/useAuthStore';
import { useUiStore } from '../../store/useUiStore';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface VirtualTrialModalProps {
  open: boolean;
  onClose: () => void;
  initialProductId: string;
}

export function VirtualTrialModal({
  open,
  onClose,
  initialProductId,
}: VirtualTrialModalProps) {
  const [mode, setMode] = useState<VtonMode>('upload');
  const [selectedProductId, setSelectedProductId] = useState(initialProductId);
  const [garmentImageIdx, setGarmentImageIdx] = useState(2);
  const [status, setStatus] = useState<VtonStatus>('idle');
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string>('');
  const [result, setResult] = useState<VtonResult | null>(null);
  const [compareSplitPct, setCompareSplitPct] = useState(50);
  const [consentToSave, setConsentToSave] = useState(false);

  // Live Camera AR prototype state
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraSnapshotUrl, setCameraSnapshotUrl] = useState<string>('');
  const [cameraAiResultUrl, setCameraAiResultUrl] = useState<string>('');
  const [overlayScale, setOverlayScale] = useState(52);
  const [overlayTopPct, setOverlayTopPct] = useState(32);
  const [cameraError, setCameraError] = useState('');

  const saveLookbookSnapshot = useAuthStore((s) => s.saveLookbookSnapshot);
  const pushToast = useUiStore((s) => s.pushToast);

  const selectedProduct =
    PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0];
  const activeGarmentUrl = selectedProduct.images[garmentImageIdx] ?? selectedProduct.images[0];

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (status === 'capturing') {
      setStatus('idle');
    }
  };

  useEffect(() => {
    setSelectedProductId(initialProductId);
  }, [initialProductId]);

  useEffect(() => {
    if (!open) {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [open]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('Please select a valid image file.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPhotoUrl(reader.result);
        setResult(null);
        setConsentToSave(false);
        setStatus('idle');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRunUploadSimulation = async () => {
    if (!uploadedPhotoUrl) return;
    setStatus('processing');
    try {
      const sim = await mockVirtualTryOnService.runSimulation({
        mode: 'upload',
        productId: selectedProduct.id,
        sourceDataUrl: uploadedPhotoUrl,
        garmentImageUrl: activeGarmentUrl,
        garmentDescription: `${selectedProduct.colorName} oversized crew-neck cotton t-shirt (${selectedProduct.name})`,
      });
      setResult(sim);
      setCompareSplitPct(0);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  const handleResetPhoto = () => {
    setUploadedPhotoUrl('');
    setResult(null);
    setConsentToSave(false);
    setStatus('idle');
  };

  const handleStartCamera = async () => {
    setCameraError('');
    setCameraSnapshotUrl('');
    setCameraAiResultUrl('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('permission_denied');
      setCameraError('Camera API is unavailable in this browser.');
      return;
    }
    setStatus('permission_prompt');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await Promise.resolve(videoRef.current.play?.()).catch(() => {});
      }
      setStatus('capturing');
    } catch {
      setStatus('permission_denied');
      setCameraError('Camera permission was denied or no camera device was found.');
    }
  };

  const captureCameraFrame = (): string | null => {
    const video = videoRef.current;
    if (!video) return null;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.9);
  };

  const handleTakeSnapshot = () => {
    const dataUrl = captureCameraFrame();
    if (!dataUrl) return;
    stopCamera();
    setCameraSnapshotUrl(dataUrl);
    setStatus('ready');
    pushToast('Snapshot captured. You can now run AI Try-On on it.', 'info');
  };

  const handleCameraAiTryOn = async () => {
    const frame = cameraSnapshotUrl || captureCameraFrame();
    if (!frame) return;
    stopCamera();
    setCameraSnapshotUrl(frame);
    setStatus('processing');
    try {
      const sim = await mockVirtualTryOnService.runSimulation({
        mode: 'camera',
        productId: selectedProduct.id,
        sourceDataUrl: frame,
        garmentImageUrl: activeGarmentUrl,
        garmentDescription: `${selectedProduct.colorName} oversized crew-neck cotton t-shirt (${selectedProduct.name})`,
      });
      setCameraAiResultUrl(sim.isSimulatedDemo ? '' : sim.previewUrl);
      if (sim.notice) {
        pushToast(sim.notice, 'error');
      }
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  };

  const handleSaveToLookbook = (previewDataUrl: string, saveMode: 'upload' | 'camera') => {
    if (!consentToSave) {
      pushToast('Please check the consent box before saving.', 'error');
      return;
    }
    saveLookbookSnapshot({
      id: `vton-${Date.now()}`,
      productId: selectedProduct.id,
      productName: selectedProduct.name,
      mode: saveMode,
      previewDataUrl,
      createdAt: new Date().toISOString(),
    });
    pushToast(`Saved ${selectedProduct.name} preview to Demo Lookbook.`, 'success');
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        stopCamera();
        onClose();
      }}
      title="Virtual Trial Room (Standardized Studio)"
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start text-xs">
        {/* LEFT COLUMN: Controls (Fixed structure, never jumps) */}
        <div className="md:col-span-5 space-y-4">
          <div className="grid grid-cols-2 border border-[#163A34]/20 rounded-lg overflow-hidden" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'upload'}
              onClick={() => {
                stopCamera();
                setMode('upload');
              }}
              className={`py-2.5 px-2 font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 text-[11px] whitespace-nowrap ${
                mode === 'upload' ? 'bg-[#163A34] text-[#F6F3EC]' : 'bg-[#EDE7DB] text-[#163A34]'
              }`}
            >
              <Upload className="h-3.5 w-3.5 shrink-0" /> Upload Photo
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'camera'}
              onClick={() => setMode('camera')}
              className={`py-2.5 px-2 font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 text-[11px] whitespace-nowrap ${
                mode === 'camera' ? 'bg-[#163A34] text-[#F6F3EC]' : 'bg-[#EDE7DB] text-[#163A34]'
              }`}
            >
              <Camera className="h-3.5 w-3.5 shrink-0" /> Live Camera
            </button>
          </div>

          {/* Product Switcher */}
          <div className="space-y-2">
            <p className="font-bold uppercase tracking-wider text-[11px]">
              Select Verified MADVIRA Tee:{' '}
              <span className="text-[#A88B4A]">{selectedProduct.name}</span>
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {PRODUCTS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setSelectedProductId(p.id);
                    setGarmentImageIdx(2);
                  }}
                  className={`p-1 border text-left transition-colors ${
                    p.id === selectedProduct.id
                      ? 'border-black bg-[#FAFAFA]'
                      : 'border-black/10 hover:border-black/40'
                  }`}
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="aspect-[3/4] w-full object-cover mb-1"
                  />
                  <p className="text-[9px] font-bold uppercase truncate">{p.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Garment Angle */}
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#525252]">
              Angle:{' '}
              {garmentImageIdx === 2
                ? 'Front View'
                : garmentImageIdx === 0
                  ? 'Back Print'
                  : `View ${garmentImageIdx + 1}`}{' '}
              · {selectedProduct.colorName}
            </p>
            <div className="grid grid-cols-6 gap-1.5">
              {selectedProduct.images.map((imgUrl, idx) => (
                <button
                  key={imgUrl}
                  type="button"
                  onClick={() => setGarmentImageIdx(idx)}
                  aria-label={`Use garment view ${idx + 1}`}
                  className={`aspect-[3/4] overflow-hidden border ${
                    garmentImageIdx === idx
                      ? 'border-[#A88B4A] ring-1 ring-[#A88B4A]'
                      : 'border-black/15 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Mode Controls */}
          {mode === 'upload' ? (
            <div className="space-y-3 border-t border-black/10 pt-3">
              <p className="text-[11px] text-[#525252]">
                Uses <strong>Leffa / IDM-VTON</strong> (free tier).{' '}
                <strong>Best results:</strong> upload a waist-up or full-body photo showing
                shoulders &amp; torso (close-up headshots only show the collar).
              </p>

              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center justify-center gap-2 rounded-full font-bold uppercase tracking-[0.12em] border border-black/30 hover:border-black min-h-[38px] px-4 text-[11px] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadedPhotoUrl ? 'Change Photo' : 'Choose Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {uploadedPhotoUrl && (
                  <>
                    <Button
                      size="sm"
                      disabled={status === 'processing'}
                      onClick={handleRunUploadSimulation}
                    >
                      {result ? 'Re-Run Try-On' : 'Run Try-On'}
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleResetPhoto}>
                      <RotateCcw className="h-3.5 w-3.5" /> Remove
                    </Button>
                  </>
                )}
              </div>

              {result && (
                <div className="border border-black/15 bg-[#FAFAFA] p-3 space-y-2">
                  <p className="font-bold uppercase text-[11px] text-[#A88B4A]">
                    {result.isSimulatedDemo
                      ? 'Demo Fallback (AI Queue Busy)'
                      : `Virtual Try-On Ready — ${selectedProduct.name}`}
                  </p>
                  {!result.isSimulatedDemo && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {(
                        [
                          { pct: 0, label: 'Try-On Result' },
                          { pct: 50, label: '50-50 Compare' },
                          { pct: 100, label: 'Original' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setCompareSplitPct(opt.pct)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border transition-colors ${
                            compareSplitPct === opt.pct
                              ? 'bg-[#163A34] text-[#F6F3EC] border-[#163A34]'
                              : 'bg-white text-[#163A34] border-[#163A34]/20 hover:border-[#163A34]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                  {result.notice && <p className="text-[11px] text-[#525252]">{result.notice}</p>}
                  <label className="flex items-center gap-2 cursor-pointer text-[11px]">
                    <input
                      type="checkbox"
                      checked={consentToSave}
                      onChange={(e) => setConsentToSave(e.target.checked)}
                      className="h-4 w-4 accent-black"
                    />
                    <span>Save this preview to my Lookbook</span>
                  </label>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!consentToSave}
                    onClick={() => handleSaveToLookbook(result.previewUrl, 'upload')}
                  >
                    Save to Lookbook
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3 border-t border-black/10 pt-3">
              <p className="text-[11px] text-[#525252]">
                <strong>Live Camera AR Prototype:</strong> 2D alignment guide + 1-tap AI snapshot
                conversion. Camera frames stay local.
              </p>

              {status === 'permission_denied' && (
                <div role="alert" className="border border-red-300 bg-red-50 p-3 space-y-2 text-red-900">
                  <p className="font-bold uppercase">{cameraError}</p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={handleStartCamera}>
                      Retry Camera
                    </Button>
                    <Button size="sm" onClick={() => setMode('upload')}>
                      Switch to Upload Photo
                    </Button>
                  </div>
                </div>
              )}

              {status === 'capturing' && (
                <div className="space-y-2 bg-[#FAFAFA] p-3 border border-black/10">
                  <div>
                    <label htmlFor="ar-scale" className="block font-bold uppercase text-[10px]">
                      Overlay Size: {overlayScale}%
                    </label>
                    <input
                      id="ar-scale"
                      type="range"
                      min={30}
                      max={85}
                      value={overlayScale}
                      onChange={(e) => setOverlayScale(Number(e.target.value))}
                      className="w-full accent-black"
                    />
                  </div>
                  <div>
                    <label htmlFor="ar-pos" className="block font-bold uppercase text-[10px]">
                      Vertical Position: {overlayTopPct}%
                    </label>
                    <input
                      id="ar-pos"
                      type="range"
                      min={10}
                      max={60}
                      value={overlayTopPct}
                      onChange={(e) => setOverlayTopPct(Number(e.target.value))}
                      className="w-full accent-black"
                    />
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {status === 'capturing' ? (
                  <>
                    <Button variant="outline" size="sm" onClick={stopCamera}>
                      <CameraOff className="h-3.5 w-3.5" /> Stop Camera
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleTakeSnapshot}>
                      Take Snapshot
                    </Button>
                    <Button size="sm" onClick={handleCameraAiTryOn}>
                      <Sparkles className="h-3.5 w-3.5" /> Capture &amp; AI Try-On
                    </Button>
                  </>
                ) : (
                  <>
                    <Button size="sm" onClick={handleStartCamera}>
                      <Camera className="h-3.5 w-3.5" />{' '}
                      {cameraSnapshotUrl ? 'Retake / Start Camera' : 'Start Camera'}
                    </Button>
                    {cameraSnapshotUrl && status !== 'processing' && (
                      <Button size="sm" variant="gold" onClick={handleCameraAiTryOn}>
                        <Sparkles className="h-3.5 w-3.5" /> Run AI Try-On on Snapshot
                      </Button>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Fixed-Height Studio Preview Canvas (Never jumps!) */}
        <div className="md:col-span-7">
          <div className="relative h-[380px] md:h-[460px] w-full bg-[#FAFAFA] border border-black/15 overflow-hidden flex items-center justify-center select-none">
            {mode === 'upload' ? (
              !uploadedPhotoUrl ? (
                <label className="flex flex-col items-center justify-center h-full w-full p-8 cursor-pointer hover:bg-black/[0.02] transition-colors text-center space-y-2">
                  <Upload className="h-7 w-7 text-[#A88B4A]" />
                  <span className="font-bold uppercase tracking-wider">
                    Upload Waist-Up or Full-Body Photo
                  </span>
                  <span className="text-[11px] text-[#525252]">
                    JPG, PNG or WebP · Show shoulders &amp; torso for full tee fit
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              ) : result && !result.isSimulatedDemo ? (
                <>
                  <img
                    src={result.previewUrl}
                    alt={`${selectedProduct.name} AI try-on result`}
                    className="h-full w-full object-contain"
                  />
                  <div
                    className="absolute inset-0 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - compareSplitPct}% 0 0)` }}
                  >
                    <img
                      src={uploadedPhotoUrl}
                      alt="Original uploaded photo"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div
                    className="absolute inset-y-0 w-0.5 bg-[#A88B4A] pointer-events-none"
                    style={{ left: `${compareSplitPct}%` }}
                  >
                    <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-7 w-7 rounded-full bg-black text-[#A88B4A] border border-[#A88B4A] text-[10px] font-black flex items-center justify-center shadow-lg">
                      ↔
                    </span>
                  </div>
                  <span className="absolute top-2 left-2 bg-black/75 text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Original
                  </span>
                  <span className="absolute top-2 right-2 bg-[#A88B4A] text-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    MADVIRA Fit
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={compareSplitPct}
                    onChange={(e) => setCompareSplitPct(Number(e.target.value))}
                    aria-label="Before and after comparison slider"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-10"
                  />
                </>
              ) : (
                <>
                  <img
                    src={uploadedPhotoUrl}
                    alt="Uploaded user preview"
                    className="h-full w-full object-contain"
                  />
                  {result && result.isSimulatedDemo && (
                    <img
                      src={activeGarmentUrl}
                      alt={`${selectedProduct.name} demo preview`}
                      className="absolute bottom-2 right-2 w-24 border-2 border-white shadow-lg"
                    />
                  )}
                </>
              )
            ) : (
              <div className="relative h-full w-full bg-black flex items-center justify-center">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`h-full w-full object-cover -scale-x-100 ${status === 'capturing' ? 'block' : 'hidden'}`}
                />
                {status !== 'capturing' && !cameraSnapshotUrl && !cameraAiResultUrl && (
                  <div className="text-center text-white/80 p-6 space-y-3">
                    <Camera className="h-8 w-8 mx-auto text-[#A88B4A]" />
                    <p className="text-xs uppercase tracking-wider">Camera is currently off</p>
                    <Button size="sm" variant="secondary" onClick={handleStartCamera}>
                      Allow Camera Access
                    </Button>
                  </div>
                )}
                {(cameraAiResultUrl || (cameraSnapshotUrl && status !== 'capturing')) && (
                  <img
                    src={cameraAiResultUrl || cameraSnapshotUrl}
                    alt={
                      cameraAiResultUrl
                        ? `${selectedProduct.name} AI try-on result`
                        : 'Captured camera snapshot'
                    }
                    className="h-full w-full object-contain bg-black"
                  />
                )}
                {status === 'capturing' && (
                  <img
                    src={activeGarmentUrl}
                    alt={`${selectedProduct.name} AR overlay`}
                    style={{
                      width: `${overlayScale}%`,
                      top: `${overlayTopPct}%`,
                    }}
                    className="absolute left-1/2 -translate-x-1/2 opacity-70 mix-blend-screen pointer-events-none rounded-lg"
                  />
                )}
              </div>
            )}

            {status === 'processing' && (
              <div className="absolute inset-0 bg-black/65 text-white flex flex-col items-center justify-center gap-2 p-4 text-center overflow-hidden z-20">
                <m.div
                  animate={{ y: ['-120%', '460%'] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#A88B4A] to-transparent shadow-[0_0_16px_#A88B4A]"
                />
                <Sparkles className="h-5 w-5 text-[#A88B4A] animate-pulse" />
                <p className="font-bold uppercase tracking-wider">
                  Detecting Pose → Fitting {selectedProduct.name} → Preserving Face &amp; Color
                </p>
                <p className="text-[11px] text-white/75">AI Virtual Try-On Pipeline</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
