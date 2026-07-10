import React from 'react';
import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  Snowflake, 
  CloudLightning,
  Droplet
} from 'lucide-react';
import { mapWMOCodeToCondition } from '../services/weatherService';

const getLucideIcon = (code) => {
  const cond = mapWMOCodeToCondition(code);
  const size = 20;
  
  switch (cond.icon) {
    case 'Sun':
      return <Sun size={size} style={{ color: '#fbbf24' }} />;
    case 'CloudSun':
      return <CloudSun size={size} style={{ color: '#cbd5e1' }} />;
    case 'Cloud':
      return <Cloud size={size} style={{ color: '#94a3b8' }} />;
    case 'CloudFog':
      return <CloudFog size={size} style={{ color: '#94a3b8' }} />;
    case 'CloudDrizzle':
      return <CloudDrizzle size={size} style={{ color: '#38bdf8' }} />;
    case 'CloudRain':
    case 'CloudRainWind':
      return <CloudRain size={size} style={{ color: '#3b82f6' }} />;
    case 'Snowflake':
    case 'CloudSnow':
      return <Snowflake size={size} style={{ color: '#93c5fd' }} />;
    case 'CloudLightning':
      return <CloudLightning size={size} style={{ color: '#a855f7' }} />;
    default:
      return <Sun size={size} style={{ color: '#fbbf24' }} />;
  }
};

const DailyForecast = ({ dailyData, isCelsius }) => {
  // Find global min and max of the week to size the range bars
  const tempsMin = dailyData.map(d => d.minTemp);
  const tempsMax = dailyData.map(d => d.maxTemp);
  const weekMin = Math.min(...tempsMin);
  const weekMax = Math.max(...tempsMax);
  const weekRange = weekMax - weekMin || 1;

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>7-Day Forecast</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Extended weather projection</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {dailyData.map((day, index) => {
          // Temperature Conversions
          const minTempDisp = isCelsius ? day.minTemp : Math.round((day.minTemp * 9) / 5 + 32);
          const maxTempDisp = isCelsius ? day.maxTemp : Math.round((day.maxTemp * 9) / 5 + 32);
          const weekMinDisp = isCelsius ? weekMin : Math.round((weekMin * 9) / 5 + 32);
          const weekMaxDisp = isCelsius ? weekMax : Math.round((weekMax * 9) / 5 + 32);
          const weekRangeDisp = weekMaxDisp - weekMinDisp || 1;

          // Range bar offsets (percentages)
          const leftPercent = ((minTempDisp - weekMinDisp) / weekRangeDisp) * 100;
          const rightPercent = 100 - ((maxTempDisp - weekMinDisp) / weekRangeDisp) * 100;
          
          return (
            <div 
              key={index} 
              style={{ 
                display: 'grid', 
                gridTemplateColumns: '80px 40px 40px 1fr 80px', 
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.25rem 0'
              }}
            >
              {/* Day Name */}
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{day.dayName}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{day.date}</span>
              </div>

              {/* Weather Icon */}
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                {getLucideIcon(day.conditionCode)}
              </div>

              {/* Rain % indicator */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '2px', justifyContent: 'center' }}>
                {day.precipProb > 15 ? (
                  <>
                    <Droplet size={10} style={{ color: '#38bdf8' }} fill="#38bdf8" />
                    <span style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 500 }}>
                      {day.precipProb}%
                    </span>
                  </>
                ) : (
                  <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', opacity: 0.3 }}>--</span>
                )}
              </div>

              {/* Premium Temp Slider Bar (iOS style) */}
              <div style={{ padding: '0 0.5rem', display: 'flex', alignItems: 'center' }}>
                <div style={{ 
                  width: '100%', 
                  height: '5px', 
                  backgroundColor: 'rgba(255, 255, 255, 0.08)', 
                  borderRadius: '10px',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    position: 'absolute',
                    left: `${leftPercent}%`,
                    right: `${rightPercent}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #3b82f6 0%, #a855f7 50%, #f59e0b 100%)',
                    borderRadius: '10px'
                  }}></div>
                </div>
              </div>

              {/* Temperature text values */}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 600 }}>
                <span style={{ color: 'var(--color-text-muted)', width: '30px', textAlign: 'right' }}>
                  {minTempDisp}°
                </span>
                <span style={{ width: '30px', textAlign: 'right' }}>
                  {maxTempDisp}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DailyForecast;
export { getLucideIcon };
