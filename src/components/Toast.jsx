import React, { useEffect, useState } from 'react';

const Toast = ({ message, onDone }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!message) return;
    setVisible(true);
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(onDone, 300);
    }, 2500);
    return () => clearTimeout(t);
  }, [message, onDone]);

  if (!message) return null;

  return (
    <div style={{
      ...styles.toast,
      opacity: visible ? 1 : 0,
      transform: visible
        ? 'translateX(-50%) translateY(0)'
        : 'translateX(-50%) translateY(10px)',
    }}>
      {message}
    </div>
  );
};

const styles = {
  toast: {
    position: 'fixed',
    bottom: 90,
    left: '50%',
    background: '#1e1b17',
    border: '1px solid rgba(201,168,76,0.2)',
    padding: '8px 20px',
    borderRadius: 2,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#f0ead8',
    whiteSpace: 'nowrap',
    zIndex: 800,
    transition: 'opacity 0.3s ease, transform 0.3s ease',
    pointerEvents: 'none',
  },
};

export default Toast;
