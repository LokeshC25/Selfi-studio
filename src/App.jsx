import React, { useRef, useState, useCallback, useEffect } from 'react';
import Viewfinder from './components/Viewfinder';
import FiltersTab from './components/FiltersTab';
import AIDirectorTab from './components/AIDirectorTab';
import Gallery from './components/Gallery';
import Modal from './components/Modal';
import Toast from './components/Toast';
import { LUTS } from './constants';

const DEFAULT_ADJ = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hue: 0,
  vignette: 0,
};

const TABS = ['filters', 'ai', 'gallery'];

export default function App() {
  const videoRef = useRef(null);
  const snapCanvasRef = useRef(null);
  const offscreenRef = useRef(document.createElement('canvas'));
  const flashRef = useRef(null);
  const streamRef = useRef(null);

  const [isLive, setIsLive] = useState(false);
  const [facingMode, setFacingMode] = useState('user');
  const [activeLut, setActiveLut] = useState('none');
  const [adjustments, setAdjustments] = useState(DEFAULT_ADJ);
  const [activeTab, setActiveTab] = useState('filters');
  const [gallery, setGallery] = useState([]);
  const [modalItem, setModalItem] = useState(null);
  const [modalIdx, setModalIdx] = useState(-1);
  const [toast, setToast] = useState('');
  const [frameCount, setFrameCount] = useState(0);

  // Build CSS filter string
  const buildFilterString = useCallback((adj = adjustments, lut = activeLut) => {
    const lutDef = LUTS.find(l => l.id === lut) || LUTS[0];
    return [
      lutDef.filter,
      `brightness(${adj.brightness}%)`,
      `contrast(${adj.contrast}%)`,
      `saturate(${adj.saturation}%)`,
      `hue-rotate(${adj.hue}deg)`,
    ].filter(Boolean).join(' ');
  }, [adjustments, activeLut]);

  const activeLutName = LUTS.find(l => l.id === activeLut)?.name || 'Raw';

  // Toast helper
  const showToast = useCallback((msg) => {
    setToast('');
    setTimeout(() => setToast(msg), 10);
  }, []);

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = s;
      if (videoRef.current) {
        videoRef.current.srcObject = s;
      }
      setIsLive(true);
      showToast('🎬 Camera loaded');
    } catch {
      showToast('Camera permission denied');
    }
  }, [facingMode, showToast]);

  const flipCamera = useCallback(async () => {
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      try {
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: next, width: { ideal: 1280 }, height: { ideal: 1280 } },
          audio: false,
        });
        streamRef.current = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.style.transform = next === 'user' ? 'scaleX(-1)' : 'none';
        }
      } catch {
        showToast('Could not flip camera');
      }
    }
  }, [facingMode, showToast]);

  // Apply pixel-level filter manipulation (works on all mobile browsers)
  const applyPixelFilter = useCallback((ctx, w, h, lut, adj) => {
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;

    // Precompute LUT color shifts
    let rShift = 0, gShift = 0, bShift = 0;
    let grayAmount = 0, sepiaAmount = 0;
    let contrastMult = 1, satMult = 1, brightMult = 1;

    switch (lut) {
      case 'kodak':
        sepiaAmount = 0.15; satMult = 1.2; contrastMult = 1.12; brightMult = 1.05; break;
      case 'teal-orange':
        rShift = 30; gShift = -10; bShift = -20; contrastMult = 1.2; satMult = 1.3; brightMult = 0.95; break;
      case 'noir':
        grayAmount = 1; contrastMult = 1.5; brightMult = 0.85; break;
      case 'bleach':
        grayAmount = 0.5; contrastMult = 1.4; satMult = 0.6; brightMult = 0.9; break;
      case 'neon-night':
        rShift = -30; gShift = -20; bShift = 40; contrastMult = 1.3; satMult = 1.8; brightMult = 0.85; break;
      case 'golden-reel':
        sepiaAmount = 0.4; satMult = 1.6; brightMult = 1.1; contrastMult = 1.1; break;
      case 'arctic':
        rShift = -20; gShift = 0; bShift = 30; satMult = 0.5; brightMult = 1.15; contrastMult = 1.1; break;
      case 'dreamstate':
        sepiaAmount = 0.2; satMult = 0.7; contrastMult = 0.85; brightMult = 1.15; break;
      case 'hard-boiled':
        sepiaAmount = 0.3; contrastMult = 1.6; satMult = 0.5; brightMult = 0.8; break;
      default: break;
    }

    // Apply adjustments on top
    brightMult *= adj.brightness / 100;
    contrastMult *= adj.contrast / 100;
    satMult *= adj.saturation / 100;

    const contrastFactor = (259 * (contrastMult * 255 - 255)) / (255 * (259 - (contrastMult * 255 - 255)));

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i], g = data[i+1], b = data[i+2];

      // Brightness
      r *= brightMult; g *= brightMult; b *= brightMult;

      // Grayscale
      if (grayAmount > 0) {
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = r + (gray - r) * grayAmount;
        g = g + (gray - g) * grayAmount;
        b = b + (gray - b) * grayAmount;
      }

      // Sepia
      if (sepiaAmount > 0) {
        const sr = r * 0.393 + g * 0.769 + b * 0.189;
        const sg = r * 0.349 + g * 0.686 + b * 0.168;
        const sb = r * 0.272 + g * 0.534 + b * 0.131;
        r = r + (sr - r) * sepiaAmount;
        g = g + (sg - g) * sepiaAmount;
        b = b + (sb - b) * sepiaAmount;
      }

      // Saturation
      if (satMult !== 1) {
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = gray + (r - gray) * satMult;
        g = gray + (g - gray) * satMult;
        b = gray + (b - gray) * satMult;
      }

      // Contrast
      if (contrastMult !== 1) {
        r = contrastFactor * (r - 128) + 128;
        g = contrastFactor * (g - 128) + 128;
        b = contrastFactor * (b - 128) + 128;
      }

      // Color shifts (for teal-orange, neon, etc.)
      r += rShift; g += gShift; b += bShift;

      // Hue rotation (warmth)
      if (adj.hue !== 0) {
        const angle = (adj.hue * Math.PI) / 180;
        const cos = Math.cos(angle), sin = Math.sin(angle);
        const nr = r * (0.213 + cos*0.787 - sin*0.213) + g * (0.715 - cos*0.715 - sin*0.715) + b * (0.072 - cos*0.072 + sin*0.928);
        const ng = r * (0.213 - cos*0.213 + sin*0.143) + g * (0.715 + cos*0.285 + sin*0.140) + b * (0.072 - cos*0.072 - sin*0.283);
        const nb = r * (0.213 - cos*0.213 - sin*0.787) + g * (0.715 - cos*0.715 + sin*0.715) + b * (0.072 + cos*0.928 + sin*0.072);
        r = nr; g = ng; b = nb;
      }

      data[i]   = Math.min(255, Math.max(0, r));
      data[i+1] = Math.min(255, Math.max(0, g));
      data[i+2] = Math.min(255, Math.max(0, b));
    }

    ctx.putImageData(imageData, 0, 0);

    // Vignette overlay
    if (adj.vignette > 0) {
      const v = adj.vignette / 100;
      const grad = ctx.createRadialGradient(w/2, h/2, h*0.25, w/2, h/2, h*0.80);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${v * 0.85})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
  }, []);

  // Capture photo
  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    if (!isLive || !video) { showToast('Load camera first!'); return; }

    // Flash
    if (flashRef.current) {
      flashRef.current.style.animation = 'none';
      void flashRef.current.offsetWidth;
      flashRef.current.style.animation = 'flashGo 0.35s ease-out';
    }

    const vw = video.videoWidth || 480;
    const vh = video.videoHeight || 640;

    // Draw video frame to canvas
    const canvas = document.createElement('canvas');
    canvas.width = vw;
    canvas.height = vh;
    const ctx = canvas.getContext('2d');

    // Mirror for selfie cam
    if (facingMode === 'user') {
      ctx.save();
      ctx.translate(vw, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, vw, vh);
      ctx.restore();
    } else {
      ctx.drawImage(video, 0, 0, vw, vh);
    }

    // Apply pixel-level filter (cross-browser safe)
    applyPixelFilter(ctx, vw, vh, activeLut, adjustments);

    const dataURL = canvas.toDataURL('image/jpeg', 0.93);
    const newItem = { dataURL, lut: activeLut, aiCaption: null };

    setGallery(prev => [newItem, ...prev]);
    setFrameCount(c => c + 1);
    showToast('✦ Frame captured');
  }, [isLive, facingMode, activeLut, adjustments, applyPixelFilter, showToast]);

  // Adjustments
  const handleAdjustChange = useCallback((key, val) => {
    setAdjustments(prev => ({ ...prev, [key]: val }));
  }, []);

  const resetAll = useCallback(() => {
    setActiveLut('none');
    setAdjustments(DEFAULT_ADJ);
  }, []);

  // AI caption callback
  const handleCaptionSaved = useCallback((idx, caption) => {
    setGallery(prev => prev.map((item, i) => i === idx ? { ...item, aiCaption: caption } : item));
  }, []);

  // Gallery actions
  const openModal = useCallback((i) => {
    setModalIdx(i);
    setModalItem(gallery[i]);
  }, [gallery]);

  const closeModal = useCallback(() => {
    setModalItem(null);
    setModalIdx(-1);
  }, []);

  const downloadModal = useCallback(() => {
    if (!modalItem) return;
    const a = document.createElement('a');
    a.href = modalItem.dataURL;
    a.download = `frame-${Date.now()}.jpg`;
    a.click();
    showToast('Saving frame...');
  }, [modalItem, showToast]);

  const deleteFrame = useCallback((i) => {
    setGallery(prev => prev.filter((_, idx) => idx !== i));
    setFrameCount(c => Math.max(0, c - 1));
    showToast('Frame removed');
  }, [showToast]);

  // Sync gallery -> modal when gallery changes
  useEffect(() => {
    if (modalIdx >= 0 && gallery[modalIdx]) {
      setModalItem(gallery[modalIdx]);
    }
  }, [gallery, modalIdx]);

  return (
    <div style={styles.app}>
      {/* Flash overlay */}
      <div ref={flashRef} style={styles.flash} />

      {/* Modal */}
      {modalItem && (
        <Modal item={modalItem} onClose={closeModal} onDownload={downloadModal} />
      )}

      {/* Toast */}
      <Toast message={toast} onDone={() => setToast('')} />

      {/* Header */}
      <header style={styles.header}>
        <div>
          <div style={styles.brandName}>FRAME</div>
          <div style={styles.brandTagline}>Cinematic Selfie Studio</div>
        </div>
        <div style={styles.counter}>
          <div style={styles.counterLabel}>ROLL 01 · EXP</div>
          <div style={styles.counterNum}>{String(frameCount).padStart(2, '0')}</div>
        </div>
      </header>

      {/* Viewfinder */}
      <Viewfinder
        videoRef={videoRef}
        snapCanvasRef={snapCanvasRef}
        filterString={buildFilterString()}
        isLive={isLive}
        activeLutName={activeLutName}
        facingMode={facingMode}
      />

      {/* Controls */}
      <div style={styles.controls}>
        <button style={styles.ctrlBtn} onClick={flipCamera} aria-label="Flip camera">🔄</button>
        <button style={styles.shutter} onClick={capturePhoto} aria-label="Capture">
          <div style={styles.shutterInner} />
        </button>
        <button style={styles.ctrlBtn} onClick={resetAll} aria-label="Reset">↺</button>
      </div>

      {!isLive && (
        <div style={styles.startWrap}>
          <button style={styles.startBtn} onClick={startCamera}>▶ LOAD CAMERA</button>
        </div>
      )}

      {/* Tabs */}
      <div style={styles.tabs}>
        {[
          { id: 'filters', label: 'CSS Filters' },
          { id: 'ai',      label: '✦ AI Director' },
          { id: 'gallery', label: `Gallery (${gallery.length})` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              ...styles.tabBtn,
              color: activeTab === tab.id ? '#c9a84c' : '#6b6258',
            }}
          >
            {tab.label}
            {activeTab === tab.id && <div style={styles.tabUnderline} />}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      {activeTab === 'filters' && (
        <FiltersTab
          activeLut={activeLut}
          onLutChange={setActiveLut}
          adjustments={adjustments}
          onAdjustChange={handleAdjustChange}
        />
      )}

      {activeTab === 'ai' && (
        <AIDirectorTab
          gallery={gallery}
          onCaptionSaved={handleCaptionSaved}
        />
      )}

      {activeTab === 'gallery' && (
        <Gallery
          gallery={gallery}
          onOpen={openModal}
          onDelete={deleteFrame}
        />
      )}
    </div>
  );
}

const styles = {
  app: {
    maxWidth: 430,
    margin: '0 auto',
    paddingBottom: 40,
    position: 'relative',
    minHeight: '100vh',
  },
  flash: {
    position: 'fixed', inset: 0,
    background: '#fff8f0',
    zIndex: 500,
    pointerEvents: 'none',
    opacity: 0,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    padding: '22px 16px 12px',
    borderBottom: '1px solid rgba(201,168,76,0.15)',
  },
  brandName: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 36, letterSpacing: 8,
    color: '#c9a84c', lineHeight: 1,
  },
  brandTagline: {
    fontSize: 9, letterSpacing: 4,
    textTransform: 'uppercase',
    color: '#6b6258', marginTop: 2,
  },
  counter: { textAlign: 'right' },
  counterLabel: {
    fontSize: 9, letterSpacing: 2,
    textTransform: 'uppercase', color: '#6b6258',
  },
  counterNum: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 30, color: '#c9a84c', lineHeight: 1,
  },
  controls: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: 22, padding: '12px 16px 8px',
  },
  ctrlBtn: {
    width: 44, height: 44,
    borderRadius: '50%',
    border: '1px solid rgba(201,168,76,0.18)',
    background: '#1e1b17',
    color: '#f0ead8',
    fontSize: 18,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
    transition: 'transform 0.15s',
  },
  shutter: {
    width: 74, height: 74,
    borderRadius: '50%',
    border: '2px solid #c9a84c',
    background: 'transparent',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
    transition: 'transform 0.15s',
  },
  shutterInner: {
    width: 56, height: 56,
    borderRadius: '50%',
    background: '#c9a84c',
    transition: 'all 0.15s',
  },
  startWrap: {
    padding: '2px 14px 10px',
  },
  startBtn: {
    width: '100%', padding: '15px',
    border: '1px solid #c9a84c',
    borderRadius: 3,
    background: 'transparent',
    color: '#c9a84c',
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 17, letterSpacing: 5,
    transition: 'all 0.2s',
  },
  tabs: {
    display: 'flex',
    borderBottom: '1px solid rgba(201,168,76,0.12)',
    margin: '4px 0 0',
  },
  tabBtn: {
    flex: 1, padding: '10px 4px',
    border: 'none', background: 'transparent',
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 13, letterSpacing: 2,
    position: 'relative',
    transition: 'color 0.2s',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: -1, left: 0, right: 0,
    height: 1, background: '#c9a84c',
  },
};
