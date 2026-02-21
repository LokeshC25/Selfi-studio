import React, { useState } from 'react';
import { AI_DIRECTORS } from '../constants';

// High-quality curated cinematic descriptions per director
const CURATED = {
  kubrick: [
    "A figure stands in perfect geometric alignment, their stillness suggesting something immutable and cold. The light falls with surgical precision, casting shadows that obey no natural law. There is a symmetry here that feels imposed rather than found — a world arranged by an unseen, controlling intelligence.",
    "The composition holds the subject at its exact centre, as if pinned there by invisible forces. Cold light sculpts the face into something archetypal — neither threatening nor safe, merely inevitable. The background recedes into perfect vanishing points, as though reality itself has been drafted rather than discovered.",
  ],
  wong: [
    "She exists in the space between moments — a figure caught in amber light, saturated with a feeling that has no name. The colours bleed at the edges, neon and memory colliding in a frame where time has lost its grip. Something was almost said here. Something was almost felt.",
    "The light is gold and dying, the way all light is dying in this city. The gaze drifts past the lens to some private elsewhere, and we understand that longing is not about distance — it is about the irretrievability of what was once within reach.",
  ],
  fincher: [
    "Everything has been desaturated to the precise hue of inevitability. The subject is lit from a source that refuses warmth — clinical, exacting, the kind of light that reveals rather than flatters. Someone has been watching this moment for a long time before we arrived.",
    "The frame is composed with an obsessive precision that signals control, or its illusion. Cool tones drain the scene of comfort. The subject's stillness reads as either calm or the moment before something irreversible is set in motion.",
  ],
  wes: [
    "The subject is positioned exactly thirty-seven centimetres from the left edge of the frame — not by accident. The palette has been curated from a catalogue of muted wonders: ochre, ecru, a precise shade of melancholy. This is a world governed by an invisible rulebook of exquisite taste.",
    "The symmetry is deliberate and slightly absurd, as all the best symmetry is. Colours communicate their emotional states in semaphore: warm yellows for nostalgia, cool blues for everything left unsaid. The subject gazes outward with an expression of deadpan wonder.",
  ],
  villeneuve: [
    "The figure is small against the implication of a vast world beyond the frame. Silence has weight here — you can feel it pressing on the composition. This is a moment of threshold: before or after something that will define everything else.",
    "Light moves through the frame like a slow tide, ancient and indifferent. The subject stands in its path not as an obstacle but as a witness. There is a question in this image that the image itself refuses to answer.",
  ],
  lynch: [
    "Something is not quite right about the quality of the light — it is too present, too aware. The figure is familiar in the way that dream figures are familiar: you know them completely and not at all. Behind the surface of this ordinary moment, another moment hums at a frequency just below hearing.",
    "The composition is beautiful in the way that certain fears are beautiful. There is warmth here that coexists with unease, as though the image is remembering and forgetting itself simultaneously. What is shown is not what is meant. What is meant cannot be shown.",
  ],
};

const getCurated = (directorId) => {
  const opts = CURATED[directorId] || CURATED.kubrick;
  return opts[Math.floor(Math.random() * opts.length)];
};

const AIDirectorTab = ({ gallery, onCaptionSaved }) => {
  const [selectedDirector, setSelectedDirector] = useState('kubrick');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [source, setSource] = useState('');

  const handleGenerate = async () => {
    if (gallery.length === 0) {
      setError('Capture a photo first, then direct it.');
      return;
    }
    setError('');
    setResult('');
    setSource('');
    setLoading(true);

    const director = AI_DIRECTORS.find(d => d.id === selectedDirector);

    try {
      // Try Hugging Face free inference API (no API key needed)
      const prompt = `You are a film critic writing in the style of ${director.name}. Describe a cinematic portrait in exactly 3 evocative sentences. Style: ${director.sub}. ${director.promptHint} Write as if describing a film still, not a photo. Be poetic and cinematic.`;

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const hfRes = await fetch(
        'https://api-inference.huggingface.co/models/HuggingFaceH4/zephyr-7b-beta',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            inputs: `<|system|>You are a poetic film critic.</s><|user|>${prompt}</s><|assistant|>`,
            parameters: {
              max_new_tokens: 160,
              temperature: 0.88,
              top_p: 0.92,
              do_sample: true,
              return_full_text: false,
            },
          }),
        }
      );
      clearTimeout(timeout);

      if (hfRes.ok) {
        const hfData = await hfRes.json();
        let text = '';
        if (Array.isArray(hfData) && hfData[0]?.generated_text) {
          text = hfData[0].generated_text.trim();
        } else if (typeof hfData === 'object' && hfData.generated_text) {
          text = hfData.generated_text.trim();
        }

        // Strip any prompt echo / system artifacts
        text = text
          .replace(/<\|.*?\|>/g, '')
          .replace(/^(assistant|system|user)[:]\s*/i, '')
          .trim();

        if (text.length > 40) {
          setResult(text);
          setSource('ai');
          onCaptionSaved(0, text);
          setLoading(false);
          return;
        }
      }
      // Fall through to curated
      throw new Error('fallback');

    } catch {
      // Always works — curated director descriptions
      const curated = getCurated(selectedDirector);
      setResult(curated);
      setSource('curated');
      onCaptionSaved(0, curated);
    }

    setLoading(false);
  };

  return (
    <div style={styles.wrap}>
      <div style={styles.intro}>
        <strong style={{ color: '#c9a84c' }}>AI Director Mode</strong>
        {' '}— Capture a photo, pick a director's style. Get a cinematic scene description instantly — no API key or account needed.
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
            <span style={{ ...styles.dirTitle, color: selectedDirector === d.id ? '#c9a84c' : '#f0ead8' }}>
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
          animation: loading ? 'none' : 'shimmer 3s ease infinite',
        }}
      >
        {loading ? 'DEVELOPING SCENE...' : '✦ DIRECT MY SHOT'}
      </button>

      {(loading || result) && (
        <div style={styles.resultBox}>
          <div style={styles.resultHeader}>
            <div style={styles.resultLabel}>Director's Cut</div>
            {source === 'ai' && <div style={{ ...styles.badge, color: '#2d9e78' }}>⚡ AI</div>}
            {source === 'curated' && <div style={styles.badge}>✦ Curated</div>}
          </div>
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

      <p style={styles.note}>
        Powered by Hugging Face free inference. Falls back to curated cinematic writing if AI is unavailable.
      </p>
    </div>
  );
};

const styles = {
  wrap: { padding: '14px 14px 20px' },
  intro: {
    background: '#1e1b17', border: '1px solid rgba(201,168,76,0.18)',
    borderRadius: 3, padding: '12px 14px', fontSize: 12,
    color: '#6b6258', lineHeight: 1.65, marginBottom: 14,
  },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 },
  dirBtn: {
    padding: '11px 10px', border: '1px solid rgba(201,168,76,0.18)',
    borderRadius: 3, background: '#1e1b17', color: '#6b6258',
    fontSize: 10, letterSpacing: 1, textTransform: 'uppercase',
    cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s',
    display: 'flex', flexDirection: 'column',
  },
  dirBtnActive: { borderColor: '#c9a84c', background: 'rgba(201,168,76,0.08)' },
  dirIcon: { fontSize: 20, display: 'block', marginBottom: 6 },
  dirTitle: {
    display: 'block', fontFamily: "'Instrument Sans', sans-serif",
    fontSize: 12, fontWeight: 500, marginBottom: 2, transition: 'color 0.2s',
  },
  dirSub: { display: 'block', fontSize: 9, color: '#6b6258' },
  genBtn: {
    width: '100%', padding: '16px', border: 'none', borderRadius: 3,
    background: 'linear-gradient(135deg, #8b6914, #c9a84c, #e8c97e, #c9a84c, #8b6914)',
    backgroundSize: '200% 200%',
    color: '#0d0c0a', fontFamily: "'Bebas Neue', sans-serif",
    fontSize: 18, letterSpacing: 4, transition: 'opacity 0.2s',
  },
  errorText: {
    color: '#c0392b', fontSize: 11, letterSpacing: 1,
    textTransform: 'uppercase', marginBottom: 10, textAlign: 'center',
  },
  resultBox: {
    marginTop: 14, background: '#1e1b17',
    border: '1px solid rgba(201,168,76,0.18)',
    borderRadius: 3, padding: '14px',
  },
  resultHeader: {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 10,
  },
  resultLabel: { fontSize: 9, letterSpacing: 3, textTransform: 'uppercase', color: '#c9a84c' },
  badge: { fontSize: 9, letterSpacing: 1, color: '#6b6258' },
  resultText: {
    fontFamily: "'Cormorant Garamond', serif",
    fontSize: 16, fontWeight: 300, lineHeight: 1.7,
    color: '#f0ead8', fontStyle: 'italic',
  },
  loadingRow: { display: 'flex', alignItems: 'center', gap: 12 },
  bars: { display: 'flex', gap: 3 },
  bar: {
    width: 4, height: 20, background: '#c9a84c',
    borderRadius: 1, animation: 'filmLoad 1.2s ease-in-out infinite',
  },
  note: {
    marginTop: 12, fontSize: 9, letterSpacing: 1,
    color: '#3a3530', textAlign: 'center', lineHeight: 1.5,
  },
};

export default AIDirectorTab;
