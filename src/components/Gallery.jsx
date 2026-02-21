import React from 'react';

const Gallery = ({ gallery, onOpen, onDelete }) => {
  if (gallery.length === 0) {
    return (
      <div style={styles.empty}>
        <div style={{ fontSize: 36 }}>🎞</div>
        <p style={styles.emptyText}>Roll is empty</p>
        <p style={styles.emptyHint}>Capture your first frame</p>
      </div>
    );
  }

  return (
    <div style={styles.grid}>
      {gallery.map((item, i) => (
        <div key={i} style={styles.item} onClick={() => onOpen(i)}>
          <img src={item.dataURL} alt={`Frame ${i + 1}`} style={styles.img} loading="lazy" />
          <div style={styles.overlay}>
            <span style={styles.tag}>{item.lut === 'none' ? 'RAW' : item.lut.toUpperCase()}</span>
            <button
              style={styles.delBtn}
              onClick={e => { e.stopPropagation(); onDelete(i); }}
              aria-label="Delete"
            >✕</button>
          </div>
          {item.aiCaption && (
            <div style={styles.aiDot} title="Has AI caption">✦</div>
          )}
        </div>
      ))}
    </div>
  );
};

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 5,
    padding: '12px 14px 20px',
  },
  item: {
    aspectRatio: '4/5',
    position: 'relative',
    borderRadius: 2,
    overflow: 'hidden',
    background: '#1e1b17',
    cursor: 'pointer',
  },
  img: {
    width: '100%', height: '100%',
    objectFit: 'cover', display: 'block',
  },
  overlay: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    padding: '22px 8px 7px',
    background: 'linear-gradient(transparent, rgba(0,0,0,0.72))',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  tag: {
    fontSize: 8,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#c9a84c',
    fontFamily: "'Bebas Neue', sans-serif",
  },
  delBtn: {
    border: 'none',
    background: 'rgba(192,57,43,0.85)',
    color: 'white',
    width: 20, height: 20,
    borderRadius: '50%',
    fontSize: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
  },
  aiDot: {
    position: 'absolute',
    top: 6, right: 6,
    fontSize: 10,
    color: '#c9a84c',
    textShadow: '0 0 6px rgba(201,168,76,0.8)',
  },
  empty: {
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    padding: '50px 20px',
    gap: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 16, letterSpacing: 4,
    color: '#6b6258',
    marginTop: 6,
  },
  emptyHint: {
    fontSize: 10, letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#3a3530',
  },
};

export default Gallery;
