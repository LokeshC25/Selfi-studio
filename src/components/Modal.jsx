import React, { useEffect } from 'react';

const Modal = ({ item, onClose, onDownload }) => {
  useEffect(() => {
    const handleKey = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!item) return null;

  return (
    <div style={styles.backdrop} onClick={onClose}>
      <div style={styles.modal} onClick={e => e.stopPropagation()}>
        <div style={styles.topbar}>
          <span style={styles.brand}>FRAME</span>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        <div style={styles.imgWrap}>
          <img src={item.dataURL} alt="Preview" style={styles.img} />
        </div>

        {item.aiCaption && (
          <div style={styles.caption}>
            <div style={styles.captionLabel}>Director's Cut</div>
            <p style={styles.captionText}>{item.aiCaption}</p>
          </div>
        )}

        <div style={styles.footer}>
          <button style={styles.actionBtn} onClick={onClose}>✕ Close</button>
          <button style={{ ...styles.actionBtn, ...styles.actionGold }} onClick={onDownload}>
            ↓ Save Frame
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  backdrop: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.97)',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modal: {
    width: '100%', maxWidth: 430,
    height: '100%',
    display: 'flex', flexDirection: 'column',
  },
  topbar: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '16px 18px',
    borderBottom: '1px solid rgba(201,168,76,0.15)',
    flexShrink: 0,
  },
  brand: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 22, letterSpacing: 6,
    color: '#c9a84c',
  },
  closeBtn: {
    border: '1px solid rgba(201,168,76,0.18)',
    background: 'transparent',
    color: '#f0ead8',
    width: 36, height: 36,
    borderRadius: '50%',
    fontSize: 14, cursor: 'pointer',
  },
  imgWrap: {
    flex: 1,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 16,
    overflow: 'hidden',
    minHeight: 0,
  },
  img: {
    maxWidth: '100%', maxHeight: '100%',
    objectFit: 'contain',
    borderRadius: 2,
  },
  caption: {
    padding: '10px 18px',
    borderTop: '1px solid rgba(201,168,76,0.12)',
    flexShrink: 0,
    maxHeight: 130,
    overflowY: 'auto',
  },
  captionLabel: {
    fontSize: 8, letterSpacing: 3,
    textTransform: 'uppercase',
    color: '#c9a84c',
    marginBottom: 6,
  },
  captionText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 14, fontWeight: 300, fontStyle: 'italic',
    lineHeight: 1.6, color: '#b0a898',
  },
  footer: {
    display: 'flex', gap: 10,
    padding: '14px 18px',
    borderTop: '1px solid rgba(201,168,76,0.15)',
    flexShrink: 0,
  },
  actionBtn: {
    flex: 1, padding: '13px',
    borderRadius: 3,
    border: '1px solid rgba(201,168,76,0.18)',
    background: 'transparent',
    color: '#f0ead8',
    fontSize: 13, cursor: 'pointer',
    fontFamily: "'Instrument Sans', sans-serif",
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    transition: 'all 0.2s',
  },
  actionGold: {
    borderColor: '#c9a84c',
    background: '#c9a84c',
    color: '#0d0c0a',
    fontWeight: 500,
  },
};

export default Modal;
