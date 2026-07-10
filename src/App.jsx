import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  CloudSun, 
  Bookmark, 
  BookmarkCheck, 
  Settings, 
  RefreshCw, 
  Sliders, 
  Wind, 
  Droplets, 
  Cloud, 
  Sun, 
  CloudRain, 
  Sparkles, 
  MapPin, 
  X, 
  ChevronRight,
  Info
} from 'lucide-react';

import { 
  fetchWeatherData, 
  searchLocations, 
  reverseGeocode, 
  MOCK_LOCATIONS 
} from './services/weatherService';

import VoiceSearch from './components/VoiceSearch';
import WeatherCard from './components/WeatherCard';
import HourlyForecast from './components/HourlyForecast';
import DailyForecast from './components/DailyForecast';
import WeatherMap from './components/WeatherMap';

// Dynamic Weather Background Particles FX
const WeatherFX = ({ type }) => {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    // Generate random specs for weather particles
    const list = [];
    const count = type === 'rainy' ? 45 : type === 'snowy' ? 30 : type === 'stormy' ? 25 : 0;
    
    for (let i = 0; i < count; i++) {
      list.push({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 0.8 + Math.random() * 0.8,
        size: type === 'snowy' ? 3 + Math.random() * 4 : 1
      });
    }
    setParticles(list);
  }, [type]);

  if (type === 'clear') {
    return <div className="solar-glow" />;
  }

  if (type === 'stormy') {
    return (
      <div className="weather-fx-container">
        <div className="storm-fx" />
        {particles.map((p) => (
          <div
            key={p.id}
            className="rain-drop"
            style={{
              left: `${p.left}%`,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`
            }}
          />
        ))}
      </div>
    );
  }

  if (type === 'rainy' || type === 'drizzle') {
    return (
      <div className="weather-fx-container">
        <div className="rain-fx">
          {particles.map((p) => (
            <div
              key={p.id}
              className="rain-drop"
              style={{
                left: `${p.left}%`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (type === 'snowy') {
    return (
      <div className="weather-fx-container">
        <div className="snow-fx">
          {particles.map((p) => (
            <div
              key={p.id}
              className="snow-flake"
              style={{
                left: `${p.left}%`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration * 3}s`
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  return null;
};

function App() {
  // Global States
  const [selectedLocation, setSelectedLocation] = useState(MOCK_LOCATIONS[0]); // default New York
  const [weatherData, setWeatherData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Settings & Toggles
  const [isCelsius, setIsCelsius] = useState(true);
  const [useMockMode, setUseMockMode] = useState(false);
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('OWM_API_KEY') || '');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Search suggest panel
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Saved locations
  const [savedLocations, setSavedLocations] = useState(() => {
    const saved = localStorage.getItem('AETHERIA_SAVED_LOCATIONS');
    return saved ? JSON.parse(saved) : MOCK_LOCATIONS.slice(0, 4); // default 4 cities
  });

  const searchTimeoutRef = useRef(null);

  // Sync Saved Locations to LocalStorage
  useEffect(() => {
    localStorage.setItem('AETHERIA_SAVED_LOCATIONS', JSON.stringify(savedLocations));
  }, [savedLocations]);

  // Sync API Key to LocalStorage
  useEffect(() => {
    localStorage.setItem('OWM_API_KEY', apiKey);
  }, [apiKey]);

  // Load weather when location changes or mock/key states update
  const loadWeather = async (location) => {
    setIsLoading(true);
    try {
      const data = await fetchWeatherData(
        location.lat, 
        location.lon, 
        location.name, 
        apiKey, 
        useMockMode
      );
      setWeatherData(data);
    } catch (e) {
      console.error('Error fetching weather data in controller:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadWeather(selectedLocation);
  }, [selectedLocation, apiKey, useMockMode]);

  // Autocomplete search suggestion trigger
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      const results = await searchLocations(searchQuery);
      setSuggestions(results);
      setIsSearching(false);
    }, 450); // debounce API requests

    return () => clearTimeout(searchTimeoutRef.current);
  }, [searchQuery]);

  // Handle map selections
  const handleMapClick = async (lat, lon) => {
    setIsLoading(true);
    const resolvedName = await reverseGeocode(lat, lon);
    const newLocation = { name: resolvedName, lat, lon };
    setSelectedLocation(newLocation);
  };

  // Toggle saving bookmark locations
  const isSaved = savedLocations.some(
    (loc) => Math.abs(loc.lat - selectedLocation.lat) < 0.01 && 
             Math.abs(loc.lon - selectedLocation.lon) < 0.01
  );

  const toggleBookmark = () => {
    if (isSaved) {
      setSavedLocations(savedLocations.filter(
        (loc) => !(Math.abs(loc.lat - selectedLocation.lat) < 0.01 && 
                   Math.abs(loc.lon - selectedLocation.lon) < 0.01)
      ));
    } else {
      setSavedLocations([...savedLocations, selectedLocation]);
    }
  };

  // Voice Search Activation Handler
  const handleVoiceSearchResult = async (cityQuery) => {
    setIsLoading(true);
    const results = await searchLocations(cityQuery);
    if (results && results.length > 0) {
      setSelectedLocation(results[0]);
    } else {
      alert(`Could not find coordinates for "${cityQuery}"`);
      setIsLoading(false);
    }
  };

  // Theme type class on body tag
  useEffect(() => {
    if (weatherData && weatherData.current) {
      const themeClass = `theme-${weatherData.current.type || 'clear'}`;
      document.body.className = themeClass;
    }
  }, [weatherData]);

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      {/* Particle Overlay */}
      {weatherData && <WeatherFX type={weatherData.current.type} />}

      {/* Main Container */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '1.5rem', position: 'relative', zIndex: 1 }}>
        
        {/* Top Navigation Bar */}
        <header style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          marginBottom: '2rem',
          paddingBottom: '1rem',
          borderBottom: '1px solid rgba(255,255,255,0.06)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
              padding: '0.5rem',
              borderRadius: '12px',
              display: 'flex',
              boxShadow: '0 4px 15px var(--color-primary-glow)'
            }}>
              <CloudSun size={24} style={{ color: '#fff' }} />
            </div>
            <div>
              <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '0.05em', background: 'linear-gradient(90deg, #fff 0%, #cbd5e1 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                AETHERIA
              </h1>
              <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 500, letterSpacing: '0.1em' }}>
                METEOROLOGICAL ENGINE
              </span>
            </div>
          </div>

          {/* Quick-Controls & Settings Trigger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            
            {/* Metric Switcher */}
            <div className="glass-panel" style={{ display: 'flex', padding: '0.25rem', borderRadius: '10px' }}>
              <button 
                onClick={() => setIsCelsius(true)}
                style={{
                  border: 'none',
                  background: isCelsius ? 'var(--color-primary)' : 'transparent',
                  color: '#fff',
                  padding: '0.35rem 0.65rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  transition: 'all 0.2s'
                }}
              >
                °C
              </button>
              <button 
                onClick={() => setIsCelsius(false)}
                style={{
                  border: 'none',
                  background: !isCelsius ? 'var(--color-primary)' : 'transparent',
                  color: '#fff',
                  padding: '0.35rem 0.65rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  transition: 'all 0.2s'
                }}
              >
                °F
              </button>
            </div>

            {/* Refresh */}
            <button 
              className="btn-glass" 
              onClick={() => loadWeather(selectedLocation)} 
              title="Refresh Weather"
              style={{ padding: '0.55rem', borderRadius: '10px' }}
            >
              <RefreshCw size={16} />
            </button>

            {/* Settings Modal Toggle */}
            <button 
              className="btn-glass" 
              onClick={() => setIsSettingsOpen(true)} 
              title="API Configuration"
              style={{ padding: '0.55rem', borderRadius: '10px' }}
            >
              <Settings size={16} />
            </button>
          </div>
        </header>

        {/* Dashboard Grid */}
        <div className="dashboard-grid">
          
          {/* LEFT COLUMN: Sidebar search & bookmark locations */}
          <aside style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Location Search Box */}
            <div className="glass-panel" style={{ padding: '1.25rem', position: 'relative' }}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem', color: 'var(--color-text-main)' }}>Location Search</h3>
              <div style={{ display: 'flex', gap: '0.5rem', position: 'relative' }}>
                <div style={{ position: 'relative', width: '100%' }}>
                  <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                  <input
                    type="text"
                    placeholder="Search city, airport..."
                    className="glass-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ paddingLeft: '2.5rem' }}
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'transparent', color: 'var(--color-text-muted)', cursor: 'pointer' }}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Voice Search Mic Wrapper */}
                <VoiceSearch onSearch={handleVoiceSearchResult} />
              </div>

              {/* Autocomplete Dropdown suggestions */}
              {searchQuery.trim().length >= 2 && (
                <div 
                  className="glass-panel" 
                  style={{ 
                    position: 'absolute', 
                    top: '100%', 
                    left: 0, 
                    right: 0, 
                    zIndex: 100, 
                    marginTop: '0.5rem',
                    maxHeight: '220px',
                    overflowY: 'auto',
                    background: 'rgba(9, 7, 24, 0.95)',
                    padding: '0.5rem'
                  }}
                >
                  {isSearching ? (
                    <div style={{ padding: '0.75rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Searching locations...</div>
                  ) : suggestions.length === 0 ? (
                    <div style={{ padding: '0.75rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>No cities found</div>
                  ) : (
                    suggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedLocation(sug);
                          setSearchQuery('');
                          setSuggestions([]);
                        }}
                        style={{
                          width: '100%',
                          textAlign: 'left',
                          padding: '0.6rem 0.75rem',
                          background: 'transparent',
                          border: 'none',
                          color: '#fff',
                          cursor: 'pointer',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          fontSize: '0.85rem',
                          transition: 'all 0.2s'
                        }}
                        onMouseEnter={(e) => e.target.style.background = 'rgba(255,255,255,0.05)'}
                        onMouseLeave={(e) => e.target.style.background = 'transparent'}
                      >
                        <MapPin size={12} style={{ color: 'var(--color-primary)' }} />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sug.name}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Saved Bookmarked Locations */}
            <div className="glass-panel" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '1.05rem', color: 'var(--color-text-main)' }}>Monitored Stations</h3>
                <button 
                  onClick={toggleBookmark}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--color-primary)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.8rem',
                    fontWeight: 600
                  }}
                  title={isSaved ? 'Remove Bookmark' : 'Add Current Location'}
                >
                  {isSaved ? (
                    <>
                      <BookmarkCheck size={16} fill="var(--color-primary)" />
                      <span>Saved</span>
                    </>
                  ) : (
                    <>
                      <Bookmark size={16} />
                      <span>Bookmark</span>
                    </>
                  )}
                </button>
              </div>

              {savedLocations.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', textAlign: 'center', padding: '1rem 0' }}>
                  No saved locations. Click Bookmark to add current city.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {savedLocations.map((loc, idx) => {
                    const isActive = Math.abs(loc.lat - selectedLocation.lat) < 0.01 && Math.abs(loc.lon - selectedLocation.lon) < 0.01;
                    return (
                      <div 
                        key={idx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          background: isActive ? 'rgba(139, 92, 246, 0.08)' : 'rgba(255,255,255,0.02)',
                          border: `1px solid ${isActive ? 'var(--color-primary)' : 'rgba(255,255,255,0.04)'}`,
                          borderRadius: '10px',
                          padding: '0.55rem 0.75rem',
                          transition: 'all 0.2s'
                        }}
                      >
                        <button
                          onClick={() => setSelectedLocation(loc)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: isActive ? '#fff' : 'var(--color-text-muted)',
                            cursor: 'pointer',
                            textAlign: 'left',
                            fontSize: '0.85rem',
                            fontWeight: isActive ? 600 : 500,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            flex: 1,
                            overflow: 'hidden'
                          }}
                        >
                          <MapPin size={12} style={{ color: isActive ? 'var(--color-primary)' : 'var(--color-text-muted)', flexShrink: 0 }} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{loc.name}</span>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSavedLocations(savedLocations.filter((_, i) => i !== idx));
                          }}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--color-text-muted)',
                            cursor: 'pointer',
                            opacity: 0.6,
                            padding: '2px'
                          }}
                          onMouseEnter={(e) => e.target.style.opacity = 1}
                          onMouseLeave={(e) => e.target.style.opacity = 0.6}
                          title="Remove"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
          </aside>

          {/* RIGHT COLUMN: Loading states & weather dashboard widgets */}
          <main className="main-content">
            {isLoading ? (
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column',
                justifyContent: 'center', 
                alignItems: 'center', 
                height: '450px',
                gap: '1rem',
                color: 'var(--color-text-muted)'
              }}>
                <RefreshCw size={36} className="spinning-weather" style={{ color: 'var(--color-primary)' }} />
                <p style={{ fontFamily: 'var(--font-display)', fontWeight: 500, letterSpacing: '0.05em' }}>
                  FETCHING ATMOSPHERIC TELEMETRY...
                </p>
              </div>
            ) : weatherData ? (
              <>
                {/* 1. Quick Stats Banner (Wind, Humidity, Cloud, Rain) */}
                <section className="stats-bar-grid">
                  
                  {/* Wind speed */}
                  <div className="glass-panel" style={{ padding: '0.85rem 1.1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ background: 'rgba(139, 92, 246, 0.1)', padding: '0.5rem', borderRadius: '10px', display: 'flex', color: 'var(--color-primary)' }}>
                      <Wind size={18} />
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', display: 'block' }}>Wind Speed</span>
                      <strong style={{ fontSize: '1rem', fontWeight: 700 }}>
                        {isCelsius ? `${weatherData.current.windSpeed} km/h` : `${Math.round(weatherData.current.windSpeed * 0.621371)} mph`}
                      </strong>
                    </div>
                  </div>

                  {/* Humidity */}
                  <div className="glass-panel" style={{ padding: '0.85rem 1.1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '0.5rem', borderRadius: '10px', display: 'flex', color: 'var(--color-accent)' }}>
                      <Droplets size={18} />
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', display: 'block' }}>Humidity</span>
                      <strong style={{ fontSize: '1rem', fontWeight: 700 }}>{weatherData.current.humidity}%</strong>
                    </div>
                  </div>

                  {/* Cloud cover */}
                  <div className="glass-panel" style={{ padding: '0.85rem 1.1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ background: 'rgba(148, 163, 184, 0.1)', padding: '0.5rem', borderRadius: '10px', display: 'flex', color: '#94a3b8' }}>
                      <Cloud size={18} />
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', display: 'block' }}>Cloud Cover</span>
                      <strong style={{ fontSize: '1rem', fontWeight: 700 }}>{weatherData.current.cloudCover}%</strong>
                    </div>
                  </div>

                  {/* Precipitation */}
                  <div className="glass-panel" style={{ padding: '0.85rem 1.1rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '0.5rem', borderRadius: '10px', display: 'flex', color: '#38bdf8' }}>
                      <CloudRain size={18} />
                    </div>
                    <div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', display: 'block' }}>Precipitation</span>
                      <strong style={{ fontSize: '1rem', fontWeight: 700 }}>{weatherData.current.precipitation} mm</strong>
                    </div>
                  </div>

                </section>

                {/* 2. Main Dashboard Widgets Grid */}
                <div className="details-grid">
                  
                  {/* Current Weather Card */}
                  <WeatherCard weather={weatherData} isCelsius={isCelsius} />

                  {/* 24h Hourly charts */}
                  <HourlyForecast hourlyData={weatherData.hourly} isCelsius={isCelsius} />

                </div>

                <div className="details-grid">
                  
                  {/* 7-day extended forecast */}
                  <DailyForecast dailyData={weatherData.daily} isCelsius={isCelsius} />

                  {/* Leaflet map overlay */}
                  <WeatherMap 
                    lat={selectedLocation.lat} 
                    lon={selectedLocation.lon} 
                    apiKey={apiKey}
                    onMapClick={handleMapClick}
                  />

                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                No meteorological data loaded. Make a search to get started.
              </div>
            )}
          </main>

        </div>
      </div>

      {/* SETTINGS DIALOG MODAL Overlay */}
      {isSettingsOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(3, 0, 10, 0.75)',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999
        }}>
          <div 
            className="glass-panel" 
            style={{ 
              width: '90%', 
              maxWidth: '460px', 
              padding: '1.75rem',
              boxShadow: '0 20px 50px rgba(0,0,0,0.6)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Settings size={18} style={{ color: 'var(--color-primary)' }} />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>API Settings</h3>
              </div>
              <button 
                onClick={() => setIsSettingsOpen(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            <hr style={{ border: '0', borderTop: '1px solid rgba(255,255,255,0.06)' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              
              {/* API KEY Input */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-muted)' }}>
                  OpenWeatherMap API Key
                </label>
                <input
                  type="password"
                  placeholder="Paste your OpenWeatherMap appid key..."
                  className="glass-input"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>
                  If omitted, Aetheria utilizes Open-Meteo free telemetry (no credentials needed).
                </span>
              </div>

              {/* Mode Selector */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.04)' }}>
                <div>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600, display: 'block' }}>Demonstration Mode</span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)' }}>Forces high-fidelity mock data generators</span>
                </div>
                <button
                  type="button"
                  onClick={() => setUseMockMode(!useMockMode)}
                  className={useMockMode ? 'btn-glass-active' : 'btn-glass'}
                  style={{ padding: '0.35rem 0.75rem', fontSize: '0.75rem' }}
                >
                  {useMockMode ? 'ON' : 'OFF'}
                </button>
              </div>

            </div>

            <hr style={{ border: '0', borderTop: '1px solid rgba(255,255,255,0.06)' }} />

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                className="btn-glass-active"
                onClick={() => setIsSettingsOpen(false)}
                style={{ padding: '0.5rem 1.25rem' }}
              >
                Save & Close
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default App;
