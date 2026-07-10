import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  Legend 
} from 'recharts';
import { Thermometer, CloudRain, Wind } from 'lucide-react';

const CustomTooltip = ({ active, payload, label, isCelsius }) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    const unit = data.name === 'Temperature' ? (isCelsius ? '°C' : '°F') : data.name === 'Precipitation' || data.name === 'Humidity' ? '%' : ' km/h';
    return (
      <div className="custom-recharts-tooltip">
        <p className="tooltip-title">{label}</p>
        <p className="tooltip-value" style={{ color: data.color || 'var(--color-primary)' }}>
          {data.value}
          {unit}
        </p>
        {payload.length > 1 && (
          <p className="tooltip-value" style={{ color: payload[1].color || 'var(--color-accent)', fontSize: '0.9rem', marginTop: '0.2rem' }}>
            {payload[1].value}%
          </p>
        )}
      </div>
    );
  }
  return null;
};

const HourlyForecast = ({ hourlyData, isCelsius }) => {
  const [activeTab, setActiveTab] = useState('temp');
  
  // Format data for temperature depending on the selected unit
  const formattedData = hourlyData.map(item => ({
    ...item,
    // Convert temperature dynamically
    displayTemp: isCelsius ? item.temp : Math.round((item.temp * 9) / 5 + 32),
    // Convert windspeed
    displayWind: isCelsius ? item.windSpeed : Math.round(item.windSpeed * 0.621371)
  }));

  const tabs = [
    { id: 'temp', label: 'Temperature', icon: <Thermometer size={14} /> },
    { id: 'precip', label: 'Precipitation', icon: <CloudRain size={14} /> },
    { id: 'wind_hum', label: 'Wind & Humidity', icon: <Wind size={14} /> }
  ];

  const renderChart = () => {
    switch (activeTab) {
      case 'temp':
        return (
          <AreaChart data={formattedData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="tempGlowGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="time" 
              stroke="var(--color-text-muted)" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false}
            />
            <YAxis 
              stroke="var(--color-text-muted)" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false}
              domain={['auto', 'auto']}
            />
            <Tooltip content={<CustomTooltip isCelsius={isCelsius} />} />
            <Area 
              type="monotone" 
              dataKey="displayTemp" 
              name="Temperature"
              stroke="var(--color-primary)" 
              strokeWidth={3} 
              fillOpacity={1} 
              fill="url(#tempGlowGrad)" 
            />
          </AreaChart>
        );
      case 'precip':
        return (
          <BarChart data={formattedData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="precipGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.6} />
                <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="time" 
              stroke="var(--color-text-muted)" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false}
            />
            <YAxis 
              stroke="var(--color-text-muted)" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false}
              domain={[0, 100]}
            />
            <Tooltip content={<CustomTooltip isCelsius={isCelsius} />} />
            <Bar 
              dataKey="precipProb" 
              name="Precipitation" 
              fill="url(#precipGrad)" 
              radius={[4, 4, 0, 0]}
              barSize={20}
            />
          </BarChart>
        );
      case 'wind_hum':
        return (
          <LineChart data={formattedData} margin={{ top: 15, right: 10, left: -20, bottom: 0 }}>
            <XAxis 
              dataKey="time" 
              stroke="var(--color-text-muted)" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false}
            />
            <YAxis 
              stroke="var(--color-text-muted)" 
              fontSize={11} 
              tickLine={false} 
              axisLine={false}
            />
            <Tooltip content={
              <CustomTooltip isCelsius={isCelsius} />
            } />
            <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '0.8rem' }} />
            <Line 
              type="monotone" 
              dataKey="displayWind" 
              name="Wind Speed"
              stroke="var(--color-primary)" 
              strokeWidth={2}
              dot={false}
            />
            <Line 
              type="monotone" 
              dataKey="humidity" 
              name="Humidity"
              stroke="var(--color-accent)" 
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        );
      default:
        return null;
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Hourly Forecast</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>24-hour meteorological trends</p>
        </div>
        
        {/* Metric Selector Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={activeTab === tab.id ? 'btn-glass-active' : 'btn-glass'}
              style={{
                padding: '0.45rem 0.75rem',
                fontSize: '0.8rem',
                borderRadius: '8px'
              }}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Chart Canvas Area */}
      <div style={{ width: '100%', height: '220px', marginTop: '0.5rem' }}>
        <ResponsiveContainer width="100%" height="100%">
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default HourlyForecast;
