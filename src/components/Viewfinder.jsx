import React, { useEffect, useRef } from 'react';

const Viewfinder = ({ videoRef, snapCanvasRef, filterString, isLive, activeLutName, facingMode }) => {
  const clockRef = useRef(null);

  useEffect(() => {
    const tick = () => {
      if (clockRef.current) {
        const now = new Date();
        clockRef.current.textContent = [now.getHours(), now.getMinutes(), now.getSeconds()]
          .map(n => String(n).padStart(2, '0')).join(':');
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.style.filter = filterString;
      videoRef.current.style.transform = facingMode === 'user' ? 'scaleX(-1)' : 'none';
    }
  }, [filterString, facingMode, videoRef]);

  return (
    <div style={styles.wrap}>
      {/* letterbox bars */}
      <div style={styles.barTop} />
      <div style={styles.barBottom} />

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{ ...styles.video, display: isLive ? 'block' : 'none' }}
      />
      <canvas ref={snapCanvasRef} style={{ display: 'none' }} />

      {!isLive && (
        <div style={styles.placeholder}>
          <div style={styles.circle}>🎬</div>
          <p style={styles.placeholderText}>LOAD CAMERA</p>
        </div>
      )}

      {/* HUD */}
      <div style={styles.hud} aria-hidden="true">
        {/* corners */}
        <div style={{ ...styles.corner, top: 46, left: 12, borderWidth: '1px 0 0 1px' }} />
        <div style={{ ...styles.corner, top: 46, right: 12, borderWidth: '1px 1px 0 0' }} />
        <div style={{ ...styles.corner, bottom: 46, left: 12, borderWidth: '0 0 1px 1px' }} />
        <div style={{ ...styles.corner, bottom: 46, right: 12, borderWidth: '0 1px 1px 0' }} />

        <div style={styles.hudTop}>
          <span style={styles.hudText}>
            <span style={styles.recDot} />
            LIVE
          </span>
          <span style={styles.hudText}>{activeLutName.toUpperCase()}</span>
        </div>

        <div style={styles.hudBottom}>
          <span ref={clockRef} style={styles.hudText}>00:00:00</span>
          <span style={styles.hudText}>FRAME · 24fps</span>
          <span style={styles.hudText}>f/1.8</span>
        </div>
      </div>
    </div>
  );
};

const C = { gold: '#c9a84c', surface2: '#1e1b17', text: '#f0ead8', muted: '#6b6258', filmRed: '#c0392b' };

const styles = {
  wrap: {
    position: 'relative',
    margin: '14px 14px 0',
    borderRadius: 4,
    overflow: 'hidden',
    background: '#000',
    aspectRatio: '4/5',
  },
  barTop: {
    position: 'absolute', top: 0, left: 0, right: 0, height: 36,
    background: 'rgba(0,0,0,0.85)', zIndex: 10, pointerEvents: 'none',
  },
  barBottom: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: 36,
    background: 'rgba(0,0,0,0.85)', zIndex: 10, pointerEvents: 'none',
  },
  video: {
    width: '100%', height: '100%', objectFit: 'cover', display: 'block',
    transition: 'filter 0.3s ease',
  },
  placeholder: {
    position: 'absolute', inset: 0,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    gap: 12, zIndex: 5,
  },
  circle: {
    width: 72, height: 72,
    border: `1px solid ${C.gold}`,
    borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 30, opacity: 0.6,
  },
  placeholderText: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 13, letterSpacing: 5,
    color: C.muted,
  },
  hud: {
    position: 'absolute', inset: 0, zIndex: 11, pointerEvents: 'none',
  },
  corner: {
    position: 'absolute',
    width: 18, height: 18,
    borderColor: C.gold,
    borderStyle: 'solid',
    opacity: 0.7,
  },
  hudTop: {
    position: 'absolute', top: 8, left: 0, right: 0,
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '0 14px',
  },
  hudBottom: {
    position: 'absolute', bottom: 8, left: 0, right: 0,
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '0 14px',
  },
  hudText: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 10, letterSpacing: 2.5,
    color: C.gold, opacity: 0.8,
  },
  recDot: {
    display: 'inline-block',
    width: 6, height: 6, borderRadius: '50%',
    background: '#c0392b',
    marginRight: 5,
    animation: 'blink 2s ease-in-out infinite',
  },
};

export default Viewfinder;
