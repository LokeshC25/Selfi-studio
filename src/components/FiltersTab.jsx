import React from 'react';
import { LUTS } from '../constants';

const FiltersTab = ({ activeLut, onLutChange, adjustments, onAdjustChange }) => {
  const adjs = [
    { id: 'brightness', label: 'Exposure',   min: 60, max: 160, default: 100, offset: 100 },
    { id: 'contrast',   label: 'Contrast',   min: 50, max: 200, default: 100, offset: 100 },
    { id: 'saturation', label: 'Saturation', min: 0,  max: 200, default: 100, offset: 100 },
    { id: 'hue',        label: 'Warmth',     min: -30, max: 30, default: 0,   offset: 0 },
    { id: 'vignette',   label: 'Vignette',   min: 0,  max: 100, default: 0,   offset: 0 },
  ];

  return (
    <div style={styles.wrap}>
      {/* LUT Strip */}
      <div style={styles.strip}>
        {LUTS.map(lut => (
          <button
            key={lut.id}
            onClick={() => onLutChange(lut.id)}
            style={{
              ...styles.lutCard,
              ...(activeLut === lut.id ? styles.lutCardActive : {}),
            }}
          >
            <div
              style={{
                ...styles.lutThumb,
                filter: lut.filter,
                borderColor: activeLut === lut.id ? '#c9a84c' : 'transparent',
                boxShadow: activeLut === lut.id ? '0 0 0 1px #c9a84c' : 'none',
              }}
            >
              <span style={{ fontSize: 28 }}>{lut.icon}</span>
            </div>
            <div style={{
              ...styles.lutName,
              color: activeLut === lut.id ? '#c9a84c' : '#6b6258',
            }}>
              {lut.name}
            </div>
          </button>
        ))}
      </div>

      <div style={styles.rule} />

      {/* Adjustments */}
      <div style={styles.adjWrap}>
        {adjs.map(adj => (
          <div key={adj.id} style={styles.adjRow}>
            <span style={styles.adjLabel}>{adj.label}</span>
            <div style={styles.trackWrap}>
              <input
                type="range"
                min={adj.min}
                max={adj.max}
                value={adjustments[adj.id]}
                onChange={e => onAdjustChange(adj.id, Number(e.target.value))}
                style={styles.slider}
              />
              <div
                style={{
                  ...styles.trackFill,
                  width: `${((adjustments[adj.id] - adj.min) / (adj.max - adj.min)) * 100}%`,
                }}
              />
            </div>
            <span style={styles.adjVal}>
              {adjustments[adj.id] - adj.offset}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = {
  wrap: { paddingBottom: 8 },
  strip: {
    display: 'flex', gap: 8,
    padding: '14px 14px',
    overflowX: 'auto',
    scrollbarWidth: 'none',
    WebkitOverflowScrolling: 'touch',
  },
  lutCard: {
    flexShrink: 0, width: 88,
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    transition: 'transform 0.15s',
  },
  lutCardActive: {},
  lutThumb: {
    width: 88, height: 88,
    borderRadius: 3,
    border: '2px solid transparent',
    background: '#1e1b17',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    overflow: 'hidden',
  },
  lutName: {
    fontSize: 9, letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginTop: 5, textAlign: 'center',
    fontFamily: "'Instrument Sans', sans-serif",
    transition: 'color 0.2s',
  },
  rule: {
    height: 1, background: 'rgba(201,168,76,0.12)',
    margin: '0 14px',
  },
  adjWrap: { padding: '12px 14px 8px' },
  adjRow: {
    display: 'flex', alignItems: 'center', gap: 10,
    marginBottom: 13,
  },
  adjLabel: {
    fontSize: 9, letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#6b6258',
    width: 68, flexShrink: 0,
  },
  trackWrap: {
    flex: 1, position: 'relative', height: 20,
    display: 'flex', alignItems: 'center',
  },
  slider: {
    position: 'absolute', inset: 0,
    width: '100%', height: '100%',
    background: 'transparent',
    zIndex: 2,
    cursor: 'pointer',
    outline: 'none',
    margin: 0,
  },
  trackFill: {
    position: 'absolute',
    left: 0, top: '50%',
    transform: 'translateY(-50%)',
    height: 2,
    background: '#c9a84c',
    borderRadius: 2,
    pointerEvents: 'none',
    zIndex: 1,
  },
  adjVal: {
    fontSize: 11, color: '#c9a84c',
    width: 28, textAlign: 'right',
    fontVariantNumeric: 'tabular-nums',
    flexShrink: 0,
  },
};

export default FiltersTab;
