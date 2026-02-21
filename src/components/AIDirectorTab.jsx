import React, { useState } from 'react';
import { AI_DIRECTORS } from '../constants';

const AIDirectorTab = ({ gallery, onCaptionSaved }) => {
  const [selectedDirector, setSelectedDirector] = useState('kubrick');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (gallery.length === 0) {
      setError('Capture a photo first, then direct it.');
      return;
    }
    setError('');
    setResult('');
    setLoading(true);

    const director = AI_DIRECTORS.find(d => d.id === selectedDirector);
    const latestPhoto = gallery[0].dataURL;
    const base64Data = latestPhoto.split(',')[1];

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: [
              {
                type: 'image',
                source: { type: 'base64', media_type: 'image/jpeg', data: base64Data },
              },
              { type: 'text', text: director.prompt },
            ],
          }],
        }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      const text = data.content?.map(b => b.text || '').join('') || '';
      setResult(text);
      onCaptionSaved(0, text);
    } catch (e) {
      setError('Could not reach AI. Check network or API key configuration.');
    }

    setLoading(false);
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.intro}>
        <strong style={{ color: '#c9a84c' }}>AI Director Mode</strong>
        {' '}— Capture a photo, choose a director's style, and Claude AI will describe your shot as a cinematic scene from their filmography.
      </div>

      <div style={styles.grid}>
        {AI_DIRECTORS.map(d => (
          <button
            key={d.id}
            onClick={() => setSelectedDirector(d.id)}
            style={{
              ...styles.dirBtn,
              ...(selectedDirector === d.id ? styles.dirBtnActive : {}),
            }}
          >
            <span style={styles.dirIcon}>{d.icon}</span>
            <span style={{
              ...styles.dirTitle,
              color: selectedDirector === d.id ? '#c9a84c' : '#f0ead8',
            }}>
              {d.name}
            </span>
            <span style={styles.dirSub}>{d.sub}</span>
          </button>
        ))}
      </div>

      {error && <p style={styles.errorText}>{error}</p>}

      <button
        onClick={handleGenerate}
        disabled={loading}
        style={{
          ...styles.genBtn,
          opacity: loading ? 0.5 : 1,
          cursor: loading ? 'not-allowed' : 'pointer',
        }}
      >
        {loading ? 'DEVELOPING SCENE...' : '✦ DIRECT MY SHOT'}
      </button>

      {(loading || result) && (
        <div style={styles.resultBox}>
          <div style={styles.resultLabel}>Director's Cut</div>
          {loading ? (
            <div style={styles.loadingRow}>
              <div style={styles.bars}>
                {[0, 0.15, 0.3, 0.45].map((delay, i) => (
                  <div key={i} style={{ ...styles.bar, animationDelay: `${delay}s` }} />
                ))}
              </div>
              <span style={{ color: '#6b6258', fontSize: 12, letterSpacing: 1 }}>Consulting the director...</span>
            </div>
          ) : (
            <p style={styles.resultText}>{result}</p>
          )}
        </div>
      )}
    </div>
  );
};

const styles = {
  wrap: { padding: '14px 14px 20px' },
  intro: {
    background: '#1e1b17',
    border: '1px solid rgba(201,168,76,0.18)',
    borderRadius: 3,
    padding: '12px 14px',
    fontSize: 12,
    color: '#6b6258',
    lineHeight: 1.65,
    marginBottom: 14,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: 8,
    marginBottom: 14,
  },
  dirBtn: {
    padding: '11px 10px',
    border: '1px solid rgba(201,168,76,0.18)',
    borderRadius: 3,
    background: '#1e1b17',
    color: '#6b6258',
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.2s',
    display: 'flex',
    flexDirection: 'column',
  },
  dirBtnActive: {
    borderColor: '#c9a84c',
    background: 'rgba(201,168,76,0.08)',
  },
  dirIcon: { fontSize: 20, display: 'block', marginBottom: 6 },
  dirTitle: {
    display: 'block',
    fontFamily: "'Instrument Sans', sans-serif",
    fontSize: 12,
    fontWeight: 500,
    marginBottom: 2,
    transition: 'color 0.2s',
  },
  dirSub: { display: 'block', fontSize: 9, color: '#6b6258' },
  genBtn: {
    width: '100%',
    padding: '16px',
    border: 'none',
    borderRadius: 3,
    background: 'linear-gradient(135deg, #8b6914, #c9a84c, #e8c97e, #c9a84c, #8b6914)',
    backgroundSize: '200% 200%',
    animation: 'shimmer 3s ease infinite',
    color: '#0d0c0a',
    fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 18,
    letterSpacing: 4,
    transition: 'opacity 0.2s',
  },
  errorText: {
    color: '#c0392b',
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 10,
    textAlign: 'center',
  },
  resultBox: {
    marginTop: 14,
    background: '#1e1b17',
    border: '1px solid rgba(201,168,76,0.18)',
    borderRadius: 3,
    padding: '14px',
    animation: 'fadeInUp 0.4s ease',
  },
  resultLabel: {
    fontSize: 9,
    letterSpacing: 3,
    textTransform: 'uppercase',
    color: '#c9a84c',
    marginBottom: 10,
  },
  resultText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 16,
    fontWeight: 300,
    lineHeight: 1.7,
    color: '#f0ead8',
    fontStyle: 'italic',
  },
  loadingRow: {
    display: 'flex', alignItems: 'center', gap: 12,
  },
  bars: { display: 'flex', gap: 3 },
  bar: {
    width: 4, height: 20,
    background: '#c9a84c',
    borderRadius: 1,
    animation: 'filmLoad 1.2s ease-in-out infinite',
  },
};

export default AIDirectorTab;
