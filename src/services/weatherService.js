/**
 * Weather Service for Aetheria Dashboard
 * Connects to Open-Meteo (free, default), OpenWeatherMap (requires user API key),
 * and OpenStreetMap Nominatim (for geocoding).
 * Includes a robust high-fidelity mock data fallback.
 */

// Helper to map WMO weather codes (Open-Meteo) to simplified types and descriptions
export const mapWMOCodeToCondition = (code) => {
  if (code === 0) return { label: 'Sunny', type: 'clear', icon: 'Sun' };
  if ([1, 2].includes(code)) return { label: 'Partly Cloudy', type: 'cloudy', icon: 'CloudSun' };
  if (code === 3) return { label: 'Overcast', type: 'cloudy', icon: 'Cloud' };
  if ([45, 48].includes(code)) return { label: 'Foggy', type: 'fog', icon: 'CloudFog' };
  if ([51, 53, 55, 56, 57].includes(code)) return { label: 'Drizzle', type: 'drizzle', icon: 'CloudDrizzle' };
  if ([61, 63, 65, 66, 67].includes(code)) return { label: 'Rain', type: 'rainy', icon: 'CloudRain' };
  if ([71, 73, 75, 77].includes(code)) return { label: 'Snowing', type: 'snowy', icon: 'Snowflake' };
  if ([80, 81, 82].includes(code)) return { label: 'Rain Showers', type: 'rainy', icon: 'CloudRainWind' };
  if ([85, 86].includes(code)) return { label: 'Snow Showers', type: 'snowy', icon: 'CloudSnow' };
  if (code === 95) return { label: 'Thunderstorm', type: 'stormy', icon: 'CloudLightning' };
  if ([96, 99].includes(code)) return { label: 'Severe Storm', type: 'stormy', icon: 'CloudLightning' };
  return { label: 'Clear', type: 'clear', icon: 'Sun' };
};

// Helper to map OpenWeatherMap icons/conditions to simplified types
export const mapOWMToCondition = (id, mainDescription) => {
  if (id >= 200 && id < 300) return { label: mainDescription || 'Thunderstorm', type: 'stormy', icon: 'CloudLightning' };
  if (id >= 300 && id < 400) return { label: mainDescription || 'Drizzle', type: 'drizzle', icon: 'CloudDrizzle' };
  if (id >= 500 && id < 600) return { label: mainDescription || 'Rain', type: 'rainy', icon: 'CloudRain' };
  if (id >= 600 && id < 700) return { label: mainDescription || 'Snow', type: 'snowy', icon: 'Snowflake' };
  if (id >= 700 && id < 800) return { label: mainDescription || 'Fog', type: 'fog', icon: 'CloudFog' };
  if (id === 800) return { label: 'Clear Sky', type: 'clear', icon: 'Sun' };
  if (id === 801) return { label: 'Few Clouds', type: 'cloudy', icon: 'CloudSun' };
  if (id > 801) return { label: mainDescription || 'Cloudy', type: 'cloudy', icon: 'Cloud' };
  return { label: 'Clear', type: 'clear', icon: 'Sun' };
};

// Standard mock locations for fallback
export const MOCK_LOCATIONS = [
  { name: 'New York, USA', lat: 40.7128, lon: -74.0060 },
  { name: 'London, UK', lat: 51.5074, lon: -0.1278 },
  { name: 'Tokyo, Japan', lat: 35.6762, lon: 139.6503 },
  { name: 'Sydney, Australia', lat: -33.8688, lon: 151.2093 },
  { name: 'Paris, France', lat: 48.8566, lon: 2.3522 },
  { name: 'Cairo, Egypt', lat: 30.0444, lon: 31.2357 },
  { name: 'Reykjavik, Iceland', lat: 64.1466, lon: -21.9426 },
  { name: 'Amazon Rainforest, Brazil', lat: -3.4653, lon: -62.2159 }
];

/**
 * Searches for global locations using OpenStreetMap Nominatim
 */
export const searchLocations = async (query) => {
  if (!query || query.trim().length < 2) return [];
  
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=6&addressdetails=1`;
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'AetheriaWeatherDashboard/1.0'
      }
    });
    
    if (!response.ok) throw new Error('Geocoding response error');
    
    const data = await response.json();
    
    return data.map(item => {
      // Create a nice readable display name
      const parts = [];
      if (item.address.city || item.address.town || item.address.village) {
        parts.push(item.address.city || item.address.town || item.address.village);
      } else if (item.address.name) {
        parts.push(item.address.name);
      } else {
        parts.push(item.display_name.split(',')[0]);
      }
      
      const state = item.address.state || item.address.region;
      const country = item.address.country;
      
      if (state) parts.push(state);
      if (country) parts.push(country);
      
      return {
        name: parts.join(', '),
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon),
        country: item.address.country_code?.toUpperCase()
      };
    });
  } catch (error) {
    console.warn('Geocoding failed, using filtered mock locations:', error);
    const lowercaseQuery = query.toLowerCase();
    return MOCK_LOCATIONS.filter(loc => loc.name.toLowerCase().includes(lowercaseQuery));
  }
};

/**
 * Reverses coordinates to a location name using OSM Nominatim
 */
export const reverseGeocode = async (lat, lon) => {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`;
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'AetheriaWeatherDashboard/1.0'
      }
    });
    
    if (!response.ok) throw new Error('Reverse geocoding error');
    const data = await response.json();
    
    const addr = data.address;
    const place = addr.city || addr.town || addr.village || addr.suburb || addr.municipality || addr.county || 'Selected Point';
    const state = addr.state;
    const country = addr.country;
    
    const parts = [place];
    if (state) parts.push(state);
    if (country) parts.push(country);
    
    return parts.join(', ');
  } catch (error) {
    console.warn('Reverse geocode failed:', error);
    return `Point at ${lat.toFixed(4)}°, ${lon.toFixed(4)}°`;
  }
};

/**
 * Generates highly realistic weather data based on latitude and longitude
 */
export const generateMockWeatherData = (lat, lon, locationName) => {
  // Simple heuristic temperature based on latitude
  // Equator is hot (lat = 0 => 30C), poles are cold (lat = 90 => -15C)
  const absLat = Math.abs(lat);
  const baseTemp = 32 - (absLat * 0.55) + (Math.sin(Date.now() / 1000000) * 4); // variation
  
  // Decide condition code based on coordinates and some randomness
  // Higher latitude -> higher chance of snow
  // Middle latitudes -> rain/storms/clouds
  let conditionCode = 0; // Sunny default
  const r = Math.random();
  
  if (absLat > 55) {
    conditionCode = r > 0.4 ? 71 : 3; // Snow or Cloudy
  } else if (r > 0.8) {
    conditionCode = 95; // Thunderstorm
  } else if (r > 0.6) {
    conditionCode = 63; // Rain
  } else if (r > 0.3) {
    conditionCode = 1; // Partly cloudy
  }
  
  const condition = mapWMOCodeToCondition(conditionCode);
  
  // Current weather
  const currentTemp = Math.round(baseTemp);
  const feelsLike = Math.round(baseTemp + (condition.type === 'rainy' ? -2 : 1) - (Math.random() * 2));
  const humidity = condition.type === 'rainy' ? Math.round(80 + Math.random() * 15) : Math.round(45 + Math.random() * 25);
  const windSpeed = Math.round(5 + Math.random() * 25);
  const windDirection = Math.round(Math.random() * 360);
  const pressure = Math.round(1008 + Math.random() * 15);
  const uvIndex = condition.type === 'clear' ? Math.round(6 + Math.random() * 4) : Math.round(1 + Math.random() * 3);
  const cloudCover = condition.type === 'clear' ? Math.round(Math.random() * 10) : condition.type === 'cloudy' ? Math.round(70 + Math.random() * 30) : Math.round(40 + Math.random() * 40);
  const precipitation = condition.type === 'rainy' || condition.type === 'stormy' ? parseFloat((Math.random() * 8).toFixed(1)) : 0;

  // Generate hourly for 24 hours
  const hourly = [];
  const startHour = new Date().getHours();
  for (let i = 0; i < 24; i++) {
    const targetHour = (startHour + i) % 24;
    // Temperature drops at night, peaks at 15:00
    const diurnalFactor = -Math.cos(((targetHour - 6) / 24) * 2 * Math.PI); // Range [-1, 1]
    const hourlyTemp = Math.round(baseTemp + (diurnalFactor * 6) + (Math.random() * 1.5));
    const hourlyPrecipProb = condition.type === 'rainy' || condition.type === 'stormy' 
      ? Math.round(70 + Math.random() * 30) 
      : condition.type === 'cloudy' ? Math.round(10 + Math.random() * 30) : Math.round(Math.random() * 10);
      
    hourly.push({
      time: `${targetHour.toString().padStart(2, '0')}:00`,
      temp: hourlyTemp,
      precipProb: hourlyPrecipProb,
      humidity: Math.round(humidity - (diurnalFactor * 10)),
      windSpeed: Math.round(windSpeed + (Math.random() * 8 - 4)),
      condition: condition.label
    });
  }

  // Generate daily for 7 days
  const daily = [];
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + i);
    const dayName = i === 0 ? 'Today' : daysOfWeek[targetDate.getDay()];
    
    // Slight random deviation from day to day
    const dayOffset = (Math.sin(i * 1.2) * 3) + (Math.random() * 2 - 1);
    const maxTemp = Math.round(baseTemp + 4 + dayOffset);
    const minTemp = Math.round(baseTemp - 4 + dayOffset);
    
    // Choose weather code for this day
    let dayCode = conditionCode;
    if (i > 0) {
      const rd = Math.random();
      if (rd > 0.85) dayCode = 95; // Storm
      else if (rd > 0.65) dayCode = 61; // Rain
      else if (rd > 0.35) dayCode = 1; // Partly cloudy
      else dayCode = 0; // Sunny
    }
    
    const dayCondition = mapWMOCodeToCondition(dayCode);
    const dateStr = targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    daily.push({
      dayName,
      date: dateStr,
      minTemp,
      maxTemp,
      uvMax: dayCondition.type === 'clear' ? Math.round(7 + Math.random() * 3) : Math.round(1 + Math.random() * 3),
      windMax: Math.round(windSpeed + 5 + (Math.random() * 10)),
      precipProb: dayCondition.type === 'rainy' || dayCondition.type === 'stormy' ? Math.round(60 + Math.random() * 40) : Math.round(Math.random() * 30),
      condition: dayCondition.label,
      conditionCode: dayCode
    });
  }

  return {
    locationName,
    lat,
    lon,
    isMock: true,
    current: {
      temp: currentTemp,
      feelsLike,
      humidity,
      windSpeed,
      windDirection,
      pressure,
      uvIndex,
      cloudCover,
      precipitation,
      condition: condition.label,
      conditionCode,
      type: condition.type,
      icon: condition.icon,
      isDay: 1, // Defaulting day
      sunrise: '06:12 AM',
      sunset: '08:24 PM'
    },
    hourly,
    daily
  };
};

/**
 * Fetches data from free Open-Meteo API
 */
const fetchOpenMeteoData = async (lat, lon, locationName) => {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_probability_max,wind_speed_10m_max&timezone=auto`;
  
  const response = await fetch(url);
  if (!response.ok) throw new Error('Open-Meteo API request failed');
  const data = await response.json();

  const currentW = data.current;
  const condition = mapWMOCodeToCondition(currentW.weather_code);
  
  // Format sunrise/sunset to human readable format
  const formatTime = (isoString) => {
    if (!isoString) return '--:--';
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };
  
  // Format Hourly (next 24 hours)
  const hourly = [];
  const times = data.hourly.time;
  const now = new Date();
  let startIndex = times.findIndex(t => new Date(t) >= now);
  if (startIndex === -1) startIndex = 0;
  
  for (let i = 0; i < 24; i++) {
    const idx = startIndex + i;
    if (idx >= times.length) break;
    const timeDate = new Date(times[idx]);
    hourly.push({
      time: timeDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      temp: Math.round(data.hourly.temperature_2m[idx]),
      precipProb: Math.round(data.hourly.precipitation_probability[idx] || 0),
      humidity: Math.round(data.hourly.relative_humidity_2m[idx] || 0),
      windSpeed: Math.round(data.hourly.wind_speed_10m[idx] || 0),
      condition: mapWMOCodeToCondition(data.hourly.weather_code[idx]).label
    });
  }

  // Format Daily (7 days)
  const daily = [];
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  for (let i = 0; i < 7; i++) {
    if (i >= data.daily.time.length) break;
    const dateObj = new Date(data.daily.time[i]);
    const dayName = i === 0 ? 'Today' : daysOfWeek[dateObj.getDay()];
    const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const dayCode = data.daily.weather_code[i];
    const dayCondition = mapWMOCodeToCondition(dayCode);

    daily.push({
      dayName,
      date: dateStr,
      minTemp: Math.round(data.daily.temperature_2m_min[i]),
      maxTemp: Math.round(data.daily.temperature_2m_max[i]),
      uvMax: Math.round(data.daily.uv_index_max[i] || 0),
      windMax: Math.round(data.daily.wind_speed_10m_max[i] || 0),
      precipProb: Math.round(data.daily.precipitation_probability_max[i] || 0),
      condition: dayCondition.label,
      conditionCode: dayCode
    });
  }

  return {
    locationName,
    lat,
    lon,
    isMock: false,
    current: {
      temp: Math.round(currentW.temperature_2m),
      feelsLike: Math.round(currentW.apparent_temperature),
      humidity: Math.round(currentW.relative_humidity_2m),
      windSpeed: Math.round(currentW.wind_speed_10m),
      windDirection: Math.round(currentW.wind_direction_10m),
      pressure: Math.round(currentW.pressure_msl),
      uvMax: Math.round(data.daily.uv_index_max[0] || 0),
      uvIndex: Math.round(data.daily.uv_index_max[0] || 3), 
      cloudCover: Math.round(currentW.cloud_cover || 0),
      precipitation: parseFloat((currentW.precipitation || 0).toFixed(1)),
      condition: condition.label,
      conditionCode: currentW.weather_code,
      type: condition.type,
      icon: condition.icon,
      isDay: currentW.is_day,
      sunrise: formatTime(data.daily.sunrise[0]),
      sunset: formatTime(data.daily.sunset[0])
    },
    hourly,
    daily
  };
};

/**
 * Fetches data from OpenWeatherMap API
 */
const fetchOpenWeatherMapData = async (lat, lon, locationName, apiKey) => {
  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  
  const [currentRes, forecastRes] = await Promise.all([
    fetch(currentUrl),
    fetch(forecastUrl)
  ]);
  
  if (!currentRes.ok || !forecastRes.ok) {
    throw new Error('OpenWeatherMap API request failed. Ensure your key is valid.');
  }
  
  const currentData = await currentRes.json();
  const forecastData = await forecastRes.json();
  
  const condition = mapOWMToCondition(currentData.weather[0].id, currentData.weather[0].main);
  
  // Sunrise & Sunset
  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };
  
  // Format Hourly (next 24 hours) - OWM 5-day forecast yields 3-hour increments
  const hourly = forecastData.list.slice(0, 8).map(item => {
    const timeDate = new Date(item.dt * 1000);
    const hourlyCondition = mapOWMToCondition(item.weather[0].id, item.weather[0].main);
    return {
      time: timeDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      temp: Math.round(item.main.temp),
      precipProb: Math.round((item.pop || 0) * 100),
      humidity: Math.round(item.main.humidity || 0),
      windSpeed: Math.round(item.wind.speed * 3.6), // convert m/s to km/h
      condition: hourlyCondition.label
    };
  });
  
  // Aggregate daily forecast from OWM 3-hour intervals
  const dailyMap = {};
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayDateString = new Date().toDateString();
  
  forecastData.list.forEach(item => {
    const dateObj = new Date(item.dt * 1000);
    const dateString = dateObj.toDateString();
    
    const dayName = dateString === todayDateString ? 'Today' : daysOfWeek[dateObj.getDay()];
    const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    if (!dailyMap[dateString]) {
      dailyMap[dateString] = {
        dayName,
        date: dateStr,
        temps: [],
        conditions: [],
        pop: []
      };
    }
    
    dailyMap[dateString].temps.push(item.main.temp);
    dailyMap[dateString].conditions.push(item.weather[0]);
    dailyMap[dateString].pop.push(item.pop || 0);
  });
  
  const daily = Object.keys(dailyMap).slice(0, 7).map(key => {
    const dayInfo = dailyMap[key];
    const maxTemp = Math.round(Math.max(...dayInfo.temps));
    const minTemp = Math.round(Math.min(...dayInfo.temps));
    const avgPop = Math.round((dayInfo.pop.reduce((a, b) => a + b, 0) / dayInfo.pop.length) * 100);
    
    const conditionCounts = {};
    let modeCondition = dayInfo.conditions[0];
    let maxCount = 0;
    
    dayInfo.conditions.forEach(c => {
      conditionCounts[c.id] = (conditionCounts[c.id] || 0) + 1;
      if (conditionCounts[c.id] > maxCount) {
        maxCount = conditionCounts[c.id];
        modeCondition = c;
      }
    });
    
    const dayCondition = mapOWMToCondition(modeCondition.id, modeCondition.main);
    
    return {
      dayName: dayInfo.dayName,
      date: dayInfo.date,
      minTemp,
      maxTemp,
      uvMax: 3,
      windMax: 15,
      precipProb: avgPop,
      condition: dayCondition.label,
      conditionCode: modeCondition.id
    };
  });
  
  return {
    locationName,
    lat,
    lon,
    isMock: false,
    current: {
      temp: Math.round(currentData.main.temp),
      feelsLike: Math.round(currentData.main.feels_like),
      humidity: Math.round(currentData.main.humidity),
      windSpeed: Math.round(currentData.wind.speed * 3.6),
      windDirection: Math.round(currentData.wind.deg || 0),
      pressure: Math.round(currentData.main.pressure),
      uvIndex: 4,
      cloudCover: Math.round(currentData.clouds.all || 0),
      precipitation: currentData.rain ? parseFloat((currentData.rain['1h'] || 0).toFixed(1)) : 0,
      condition: condition.label,
      conditionCode: currentData.weather[0].id,
      type: condition.type,
      icon: condition.icon,
      isDay: currentData.dt > currentData.sys.sunrise && currentData.dt < currentData.sys.sunset ? 1 : 0,
      sunrise: formatTime(currentData.sys.sunrise),
      sunset: formatTime(currentData.sys.sunset)
    },
    hourly,
    daily
  };
};

/**
 * High level fetch coordinator
 */
export const fetchWeatherData = async (lat, lon, locationName, apiKey = null, useMock = false) => {
  if (useMock) {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(generateMockWeatherData(lat, lon, locationName));
      }, 500);
    });
  }
  
  try {
    if (apiKey && apiKey.trim() !== '') {
      return await fetchOpenWeatherMapData(lat, lon, locationName, apiKey);
    } else {
      return await fetchOpenMeteoData(lat, lon, locationName);
    }
  } catch (error) {
    console.error('API Fetch failed. Falling back to high-fidelity mock weather data. Error:', error);
    const mockData = generateMockWeatherData(lat, lon, locationName);
    mockData.errorFallback = true;
    return mockData;
  }
};
