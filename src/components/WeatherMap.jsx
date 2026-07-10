import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, Eye, Info } from 'lucide-react';

const WeatherMap = ({ lat, lon, apiKey, onMapClick }) => {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const weatherLayerRef = useRef(null);
  
  const [activeLayer, setActiveLayer] = useState('none'); // 'none', 'clouds_new', 'precipitation_new', 'temp_new', 'wind_new'
  const [mapError, setMapError] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    try {
      // Create Leaflet map instance
      const map = L.map(mapContainerRef.current, {
        center: [lat, lon],
        zoom: 7,
        zoomControl: true,
        attributionControl: true
      });

      // Dark theme map tiles (CartoDB Dark Matter is gorgeous for dark mode dashboards!)
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(map);

      // Create custom glowing marker icon
      const customIcon = L.divIcon({
        className: 'custom-map-marker',
        html: '<div class="marker-pulse"></div><div class="marker-pin"></div>',
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });

      // Add marker to map
      const marker = L.marker([lat, lon], { icon: customIcon }).addTo(map);
      markerRef.current = marker;
      mapRef.current = map;

      // Handle map clicks
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        if (onMapClick) {
          onMapClick(lat, lng);
        }
      });

      // Cleanup map on unmount
      return () => {
        if (mapRef.current) {
          mapRef.current.off();
          mapRef.current.remove();
          mapRef.current = null;
        }
      };
    } catch (err) {
      console.error('Leaflet map initialization failed:', err);
      setMapError(true);
    }
  }, []); // Run once on mount

  // Watch for coordinate updates (lat, lon)
  useEffect(() => {
    if (!mapRef.current) return;

    // Pan map to new coordinate
    mapRef.current.flyTo([lat, lon], 8, {
      duration: 1.5,
      easeLinearity: 0.25
    });

    // Update marker coordinate
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lon]);
    }
  }, [lat, lon]);

  // Handle weather tile overlays
  useEffect(() => {
    if (!mapRef.current) return;

    // Remove existing weather layer if any
    if (weatherLayerRef.current) {
      mapRef.current.removeLayer(weatherLayerRef.current);
      weatherLayerRef.current = null;
    }

    // Add layer if one is active and API key exists
    if (activeLayer !== 'none' && apiKey && apiKey.trim() !== '') {
      try {
        const weatherTileUrl = `https://tile.openweathermap.org/map/${activeLayer}/{z}/{x}/{y}.png?appid=${apiKey}`;
        const weatherLayer = L.tileLayer(weatherTileUrl, {
          maxZoom: 18,
          opacity: 0.5,
          attribution: 'Weather data &copy; <a href="https://openweathermap.org">OpenWeatherMap</a>'
        });
        
        weatherLayer.addTo(mapRef.current);
        weatherLayerRef.current = weatherLayer;
      } catch (err) {
        console.warn('Failed to add weather tile layer:', err);
      }
    }
  }, [activeLayer, apiKey, lat, lon]);

  const layersInfo = [
    { id: 'none', label: 'Standard Map' },
    { id: 'clouds_new', label: 'Cloud Cover' },
    { id: 'precipitation_new', label: 'Precipitation' },
    { id: 'temp_new', label: 'Temperature Contour' },
    { id: 'wind_new', label: 'Wind Velocity' }
  ];

  if (mapError) {
    return (
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '380px', color: 'var(--color-text-muted)' }}>
        <p>Failed to load the interactive weather map.</p>
        <p style={{ fontSize: '0.8rem' }}>Check network connection or console logs.</p>
      </div>
    );
  }

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Interactive Weather Radar</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>Click the map to analyze coordinates</p>
        </div>

        {/* Map Layers Toggle Control */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Layers size={14} style={{ color: 'var(--color-primary)' }} />
          <select 
            value={activeLayer}
            onChange={(e) => setActiveLayer(e.target.value)}
            style={{
              background: 'rgba(13, 10, 31, 0.8)',
              backdropFilter: 'blur(10px)',
              border: '1px solid var(--glass-border)',
              color: 'var(--color-text-main)',
              borderRadius: '8px',
              padding: '0.35rem 0.65rem',
              fontSize: '0.8rem',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            {layersInfo.map(layer => (
              <option key={layer.id} value={layer.id} disabled={layer.id !== 'none' && (!apiKey || apiKey.trim() === '')}>
                {layer.label} {layer.id !== 'none' && !apiKey ? '(Needs Key)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Actual Map Node */}
      <div style={{ position: 'relative' }}>
        <div ref={mapContainerRef} style={{ height: '320px', width: '100%', borderRadius: '12px' }} />
        
        {/* Info Box explaining Map Actions */}
        <div style={{
          position: 'absolute',
          bottom: '10px',
          left: '10px',
          zIndex: 1000,
          background: 'rgba(11, 8, 28, 0.85)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '8px',
          padding: '0.45rem 0.65rem',
          fontSize: '0.75rem',
          color: 'var(--color-text-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          maxWidth: '80%',
          boxShadow: '0 4px 15px rgba(0,0,0,0.5)'
        }}>
          <Info size={12} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
          <span>Click anywhere to measure local weather conditions.</span>
        </div>
      </div>
    </div>
  );
};

export default WeatherMap;
