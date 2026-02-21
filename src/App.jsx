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
    const offscreen = offscreenRef.current;
    offscreen.width = vw;
    offscreen.height = vh;
    const ctx = offscreen.getContext('2d');

    // Mirror for selfie
    if (facingMode === 'user') {
      ctx.save();
      ctx.translate(vw, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, vw, vh);
      ctx.restore();
    } else {
      ctx.drawImage(video, 0, 0, vw, vh);
    }

    // Bake filter
    const filterStr = buildFilterString();
    const tmp = document.createElement('canvas');
    tmp.width = vw; tmp.height = vh;
    const tmpCtx = tmp.getContext('2d');
    tmpCtx.filter = filterStr;
    tmpCtx.drawImage(offscreen, 0, 0, vw, vh);

    // Vignette
    if (adjustments.vignette > 0) {
      tmpCtx.filter = 'none';
      const v = adjustments.vignette / 100;
      const grad = tmpCtx.createRadialGradient(vw/2, vh/2, vh*0.3, vw/2, vh/2, vh*0.78);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${v * 0.82})`);
      tmpCtx.fillStyle = grad;
      tmpCtx.fillRect(0, 0, vw, vh);
    }

    const dataURL = tmp.toDataURL('image/jpeg', 0.93);
    const newItem = { dataURL, lut: activeLut, aiCaption: null };

    setGallery(prev => [newItem, ...prev]);
    setFrameCount(c => c + 1);
    showToast('✦ Frame captured');
  }, [isLive, facingMode, buildFilterString, activeLut, adjustments, showToast]);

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
