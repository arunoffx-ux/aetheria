import React from 'react';
import { 
  Wind, 
  Droplets, 
  Gauge, 
  Sun, 
  CloudRain, 
  Compass, 
  CloudAlert, 
  Sparkles,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudLightning,
  Snowflake,
  AlertCircle
} from 'lucide-react';

// Unified SVG animated icon component
const WeatherIconFX = ({ type, size = 110 }) => {
  const getFX = () => {
    switch (type) {
      case 'clear':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100" className="spinning-weather pulse-glow">
            <defs>
              <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="60%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="50" cy="50" r="30" fill="url(#sunGlow)" />
            <circle cx="50" cy="50" r="16" fill="#f59e0b" stroke="#fef08a" strokeWidth="2" />
            {/* Sun Rays */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, idx) => (
              <line
                key={idx}
                x1="50"
                y1="14"
                x2="50"
                y2="2"
                stroke="#fbbf24"
                strokeWidth="4"
                strokeLinecap="round"
                transform={`rotate(${angle} 50 50)`}
              />
            ))}
          </svg>
        );
      case 'cloudy':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100" className="drift-clouds">
            <defs>
              <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>
            </defs>
            {/* Subtle Sun behind */}
            <circle cx="36" cy="36" r="12" fill="#fbbf24" opacity="0.8" className="spinning-weather" />
            {/* Back Cloud */}
            <path d="M50 55 a12 12 0 0 1 22 -6 a15 15 0 0 1 10 25 h-38 z" fill="rgba(148,163,184,0.4)" />
            {/* Front Cloud */}
            <path d="M25 65 a15 15 0 0 1 28 -8 a18 18 0 0 1 20 22 h-52 z" fill="url(#cloudGrad)" filter="drop-shadow(0 4px 6px rgba(0,0,0,0.15))" />
          </svg>
        );
      case 'drizzle':
      case 'rainy':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            <defs>
              <linearGradient id="rainCloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>
            </defs>
            {/* Cloud */}
            <path d="M25 55 a15 15 0 0 1 28 -8 a18 18 0 0 1 20 22 h-52 z" fill="url(#rainCloudGrad)" />
            {/* Raindrops with animated dashes */}
            <g stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" opacity="0.85">
              <line x1="35" y1="72" x2="30" y2="84" className="rain-drop-anim-1" />
              <line x1="50" y1="75" x2="45" y2="87" className="rain-drop-anim-2" />
              <line x1="65" y1="72" x2="60" y2="84" className="rain-drop-anim-3" />
            </g>
            <style>{`
              .rain-drop-anim-1 { animation: rain-fall-css 0.8s linear infinite; }
              .rain-drop-anim-2 { animation: rain-fall-css 0.8s linear infinite 0.25s; }
              .rain-drop-anim-3 { animation: rain-fall-css 0.8s linear infinite 0.5s; }
              @keyframes rain-fall-css {
                0% { transform: translateY(-5px); opacity: 0; }
                50% { opacity: 1; }
                100% { transform: translateY(8px); opacity: 0; }
              }
            `}</style>
          </svg>
        );
      case 'stormy':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            <defs>
              <linearGradient id="stormCloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#475569" />
                <stop offset="100%" stopColor="#1e293b" />
              </linearGradient>
            </defs>
            {/* Cloud */}
            <path d="M25 55 a15 15 0 0 1 28 -8 a18 18 0 0 1 20 22 h-52 z" fill="url(#stormCloudGrad)" />
            {/* Lightning */}
            <polygon
              points="48,68 38,82 46,82 42,96 56,78 48,78"
              fill="#fbbf24"
              stroke="#f59e0b"
              strokeWidth="1"
              className="lightning-anim"
              filter="drop-shadow(0 0 8px #fbbf24)"
            />
            <style>{`
              .lightning-anim { animation: lightning-pulse 2.5s infinite; }
              @keyframes lightning-pulse {
                0%, 90%, 94%, 98%, 100% { opacity: 0.2; }
                92%, 96% { opacity: 1; }
              }
            `}</style>
          </svg>
        );
      case 'snowy':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            <defs>
              <linearGradient id="snowCloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#64748b" />
              </linearGradient>
            </defs>
            <path d="M25 55 a15 15 0 0 1 28 -8 a18 18 0 0 1 20 22 h-52 z" fill="url(#snowCloudGrad)" />
            {/* Falling Snowflakes */}
            <g fill="#e2e8f0" className="snowflake-anim">
              <circle cx="35" cy="74" r="2.5" className="snow-flake-1" />
              <circle cx="50" cy="78" r="3" className="snow-flake-2" />
              <circle cx="65" cy="74" r="2" className="snow-flake-3" />
            </g>
            <style>{`
              .snow-flake-1 { animation: snow-fall-css 1.6s linear infinite; }
              .snow-flake-2 { animation: snow-fall-css 1.6s linear infinite 0.5s; }
              .snow-flake-3 { animation: snow-fall-css 1.6s linear infinite 1s; }
              @keyframes snow-fall-css {
                0% { transform: translateY(-3px) translateX(0); opacity: 0; }
                50% { opacity: 1; transform: translateY(4px) translateX(2px); }
                100% { transform: translateY(12px) translateX(-2px); opacity: 0; }
              }
            `}</style>
          </svg>
        );
      case 'fog':
        return (
          <svg width={size} height={size} viewBox="0 0 100 100">
            <defs>
              <linearGradient id="fogCloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#cbd5e1" />
                <stop offset="100%" stopColor="#94a3b8" />
              </linearGradient>
            </defs>
            <path d="M30 48 a12 12 0 0 1 22 -6 a15 15 0 0 1 18 20 h-40 z" fill="url(#fogCloudGrad)" opacity="0.7" />
            {/* Fog Lines */}
            <g stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" opacity="0.8">
              <line x1="25" y1="68" x2="75" y2="68" className="fog-line-1" />
              <line x1="18" y1="76" x2="68" y2="76" className="fog-line-2" />
              <line x1="30" y1="84" x2="80" y2="84" className="fog-line-1" />
            </g>
            <style>{`
              .fog-line-1 { animation: fog-drift-1 4s ease-in-out infinite alternate; }
              .fog-line-2 { animation: fog-drift-2 4s ease-in-out infinite alternate; }
              @keyframes fog-drift-1 {
                0% { transform: translateX(-4px); }
                100% { transform: translateX(4px); }
              }
              @keyframes fog-drift-2 {
                0% { transform: translateX(4px); }
                100% { transform: translateX(-4px); }
              }
            `}</style>
          </svg>
        );
      default:
        return <Sun size={size} className="text-yellow-400 spinning-weather" />;
    }
  };

  return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>{getFX()}</div>;
};

const WeatherCard = ({ weather, isCelsius }) => {
  const { current, locationName, isMock, errorFallback } = weather;
  
  // Dynamic conversions
  const tempDisplay = isCelsius ? current.temp : Math.round((current.temp * 9) / 5 + 32);
  const feelsLikeDisplay = isCelsius ? current.feelsLike : Math.round((current.feelsLike * 9) / 5 + 32);
  const unitStr = isCelsius ? '°C' : '°F';
  
  const windSpeedDisplay = isCelsius ? `${current.windSpeed} km/h` : `${Math.round(current.windSpeed * 0.621371)} mph`;
  
  // Date and Time calculation
  const getFormattedDate = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric'
    });
  };

  // Get UV Index Badge Info
  const getUVBadgeClass = (uv) => {
    if (uv <= 2) return { text: 'Low', color: '#10b981', bg: 'rgba(16, 185, 129, 0.15)' };
    if (uv <= 5) return { text: 'Moderate', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)' };
    if (uv <= 7) return { text: 'High', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)' };
    return { text: 'Very High', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.15)' };
  };
  
  const uvBadge = getUVBadgeClass(current.uvIndex);

  return (
    <div 
      className="glass-panel" 
      style={{ 
        padding: '1.75rem', 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '1.25rem',
        boxShadow: `0 8px 32px 0 rgba(0, 0, 0, 0.35), var(--weather-glow-${current.type || 'clear'})` 
      }}
    >
      {/* Fallback/Mock alerts */}
      {errorFallback && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '10px',
          padding: '0.65rem 0.85rem',
          fontSize: '0.8rem',
          color: '#fca5a5'
        }}>
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>API limits exceeded. Using offline backup data.</span>
        </div>
      )}

      {!errorFallback && isMock && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          background: 'rgba(139, 92, 246, 0.12)',
          border: '1px solid rgba(139, 92, 246, 0.25)',
          borderRadius: '10px',
          padding: '0.5rem 0.75rem',
          fontSize: '0.75rem',
          color: '#c084fc'
        }}>
          <Sparkles size={14} style={{ flexShrink: 0 }} />
          <span>Demonstration Data Mode</span>
        </div>
      )}

      {/* Main Header Info */}
      <div>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 700, lineHeight: 1.2, wordBreak: 'break-word' }}>
          {locationName}
        </h2>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginTop: '0.25rem' }}>
          {getFormattedDate()}
        </p>
      </div>

      {/* Hero Temperature Presentation */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'flex-start' }}>
            <span style={{ fontSize: '4.8rem', fontWeight: 800, fontFamily: 'var(--font-display)', lineHeight: 0.95 }}>
              {tempDisplay}
            </span>
            <span style={{ fontSize: '1.8rem', fontWeight: 600, color: 'var(--color-primary)', marginTop: '0.5rem' }}>
              {unitStr}
            </span>
          </div>
          <p style={{ fontSize: '1.1rem', fontWeight: 600, textTransform: 'capitalize', marginTop: '0.5rem' }}>
            {current.condition}
          </p>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginTop: '0.15rem' }}>
            Feels like: <strong>{feelsLikeDisplay}{unitStr}</strong>
          </p>
        </div>

        {/* Dynamic weather animation graphic */}
        <WeatherIconFX type={current.type} size={110} />
      </div>

      <hr style={{ border: '0', borderTop: '1px solid rgba(255,255,255,0.06)' }} />

      {/* Detailed Index Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        
        {/* Wind Speed and Direction with Spinning Compass */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Wind size={16} style={{ color: 'var(--color-text-muted)' }} />
            <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Wind Speed</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{windSpeedDisplay}</span>
            <div 
              style={{ 
                transform: `rotate(${current.windDirection}deg)`,
                display: 'inline-flex',
                transition: 'transform 1s ease'
              }}
              title={`Heading ${current.windDirection}°`}
            >
              <Compass size={14} style={{ color: 'var(--color-primary)' }} />
            </div>
          </div>
        </div>

        {/* Humidity */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Droplets size={16} style={{ color: 'var(--color-text-muted)' }} />
            <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Humidity</span>
          </div>
          <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{current.humidity}%</span>
        </div>

        {/* Pressure */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Gauge size={16} style={{ color: 'var(--color-text-muted)' }} />
            <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Pressure</span>
          </div>
          <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{current.pressure} hPa</span>
        </div>

        {/* UV Index with Badge */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sun size={16} style={{ color: 'var(--color-text-muted)' }} />
            <span style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>UV Index</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>{current.uvIndex}</span>
            <span 
              style={{ 
                fontSize: '0.7rem', 
                fontWeight: 700, 
                color: uvBadge.color,
                background: uvBadge.bg, 
                padding: '0.15rem 0.45rem', 
                borderRadius: '6px',
                border: `1px solid rgba(255,255,255,0.02)`
              }}
            >
              {uvBadge.text}
            </span>
          </div>
        </div>

        {/* Sunrise & Sunset */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
          <div>Sunrise: <strong style={{ color: '#fff' }}>{current.sunrise}</strong></div>
          <div>Sunset: <strong style={{ color: '#fff' }}>{current.sunset}</strong></div>
        </div>

      </div>
    </div>
  );
};

export default WeatherCard;
