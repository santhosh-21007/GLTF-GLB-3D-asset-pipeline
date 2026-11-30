import React, { useEffect, useState } from 'react';
import ParticleText from '../components/ParticleText';
import heroBg from '../assets/hero-bg.png';

export default function WelcomeLanding({ onEnter }) {
  const [isExiting, setIsExiting] = useState(false);

  const handleTriggerEnter = () => {
    if (isExiting) return;
    setIsExiting(true);
    // Smooth cinematic hyperspace transition
    setTimeout(() => {
      onEnter();
    }, 750);
  };

  // Listen for keyboard Enter key to quickly start the process
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        handleTriggerEnter();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExiting]);

  return (
    <div
      onClick={handleTriggerEnter}
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        minHeight: '100vh',
        backgroundColor: '#000000',
        backgroundImage: `radial-gradient(circle at center, rgba(0, 0, 0, 0.4) 0%, rgba(0, 0, 0, 0.78) 100%), url(${heroBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center center',
        backgroundRepeat: 'no-repeat',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        margin: 0,
        padding: 0,
        cursor: isExiting ? 'default' : 'pointer',
      }}
    >
      {/* High-End Quantum Hyperspace Transition on Enter */}
      {isExiting && (
        <>
          {/* Dual Holographic Ripple Waves */}
          <div className="warp-ripple-1" />
          <div className="warp-ripple-2" />

          {/* Central Hypergate Luminous Iris Bloom */}
          <div className="warp-iris-bloom" />

          {/* 16 Radial Hyperspace Speed Streaks */}
          <div className="hyperspace-rays-container">
            {[...Array(16)].map((_, i) => (
              <div
                key={i}
                className="warp-streak-ray"
                style={{
                  transform: `rotate(${i * 22.5}deg)`,
                  animationDelay: `${(i % 4) * 0.03}s`,
                }}
              />
            ))}
          </div>

          {/* Smooth Deep Space Fade Curtain */}
          <div className="warp-fade-curtain" />
        </>
      )}

      {/* Atmospheric subtle all-side blinking glow */}
      <div
        className="logo-pulse-glow"
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, rgba(0, 217, 255, 0.06) 40%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />

      {/* Centered Particle Animation with Photon Sublimation exit */}
      <div
        style={{
          width: '100%',
          maxWidth: '1300px',
          height: '340px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 2,
          animation: isExiting ? 'photonDisperse 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards' : 'none',
        }}
      >
        <ParticleText
          text="3D Asset Pipeline & DevOps"
          particleSize={2.4}
          density={4}
          color="#ffffff"
          highlightColor="#ffffff"
          scatter={190}
          gatherDuration={1600}
          stagger={420}
          pointerRepel={42}
          repelRadius={120}
          idleDrift={0.8}
          trigger="mount"
          fontSize="clamp(2.4rem, 6.2vw, 5.2rem)"
          fontWeight={800}
          fontFamily="inherit"
          glow
        />
      </div>

      {/* Enter / Start Action Button */}
      <div
        style={{
          marginTop: '24px',
          zIndex: 50,
          textAlign: 'center',
          pointerEvents: 'auto',
          animation: isExiting ? 'buttonDisperse 0.75s cubic-bezier(0.16, 1, 0.3, 1) forwards' : 'none',
        }}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleTriggerEnter();
          }}
          disabled={isExiting}
          style={{
            background: 'rgba(0, 0, 0, 0.55)',
            border: isExiting ? '1px solid #ffffff' : '1px solid rgba(255, 255, 255, 0.4)',
            borderRadius: '12px',
            outline: 'none',
            color: '#ffffff',
            fontSize: '14px',
            fontFamily: 'inherit',
            letterSpacing: isExiting ? '0.35em' : '0.25em',
            textTransform: 'lowercase',
            cursor: isExiting ? 'default' : 'pointer',
            padding: '13px 40px',
            opacity: 1,
            textShadow: isExiting ? '0 0 20px #ffffff' : 'none',
            boxShadow: isExiting
              ? '0 0 30px rgba(255, 255, 255, 0.8)'
              : '0 8px 24px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
            transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            userSelect: 'none',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
          onMouseEnter={(e) => {
            if (!isExiting) {
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = '#ffffff';
              e.currentTarget.style.boxShadow = '0 0 28px rgba(255, 255, 255, 0.55), 0 6px 24px rgba(0, 0, 0, 0.6)';
              e.currentTarget.style.letterSpacing = '0.32em';
              e.currentTarget.style.transform = 'scale(1.05) translateY(-2px)';
            }
          }}
          onMouseLeave={(e) => {
            if (!isExiting) {
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.4)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.2)';
              e.currentTarget.style.letterSpacing = '0.25em';
              e.currentTarget.style.transform = 'scale(1) translateY(0)';
            }
          }}
        >
          {isExiting ? 'starting...' : 'enter to start'}
        </button>
      </div>
    </div>
  );
}
