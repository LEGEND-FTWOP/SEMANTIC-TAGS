/**
 * ==========================================================================
 * Single-Page Portfolio, Weather Dashboard & Task Manager — Vanilla JavaScript
 * Features:
 *  1. Light/Dark Theme Switcher (with localStorage & system preference)
 *  2. Scroll-Spy Navigation (highlights active section on scroll)
 *  3. Real-Time Weather Dashboard (Fetch API, async/await, nested JSON, error handling)
 *  4. Interactive To-Do List (Full CRUD, localStorage, filters, delegation)
 * ==========================================================================
 */

// --------------------------------------------------------------------------
// 1. Theme Switcher (Runs immediately to prevent theme flash)
// --------------------------------------------------------------------------
(function () {
    const savedTheme = localStorage.getItem('site-theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');

    document.documentElement.setAttribute('data-theme', initialTheme);

    window.addEventListener('DOMContentLoaded', () => {
        const toggleBtn = document.getElementById('theme-toggle');
        if (!toggleBtn) return;

        function updateIcon(theme) {
            const icon = toggleBtn.querySelector('.theme-icon') || toggleBtn;
            if (theme === 'dark') {
                icon.textContent = '☀️';
                toggleBtn.setAttribute('title', 'Switch to Light Mode');
                toggleBtn.setAttribute('aria-label', 'Switch to Light Mode');
            } else {
                icon.textContent = '🌙';
                toggleBtn.setAttribute('title', 'Switch to Dark Mode');
                toggleBtn.setAttribute('aria-label', 'Switch to Dark Mode');
            }
        }

        updateIcon(initialTheme);

        toggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
            const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', nextTheme);
            localStorage.setItem('site-theme', nextTheme);
            updateIcon(nextTheme);
        });
    });
})();

// --------------------------------------------------------------------------
// 2. DOM Ready Logic
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {

    // ----------------------------------------------------------------------
    // A. Active Navigation Link on Scroll (Scroll-Spy)
    // ----------------------------------------------------------------------
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-links a');

    function updateActiveNav() {
        const scrollPosition = window.scrollY + 120;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPosition >= top && scrollPosition < top + height) {
                navLinks.forEach(link => {
                    const href = link.getAttribute('href');
                    if (href === `#${id}` || (id === 'hero' && href === '#top')) {
                        link.setAttribute('aria-current', 'page');
                    } else {
                        link.removeAttribute('aria-current');
                    }
                });
            }
        });
    }

    window.addEventListener('scroll', updateActiveNav, { passive: true });
    updateActiveNav();

    // ----------------------------------------------------------------------
    // B. Real-Time Weather Dashboard (Fetch API, async/await & Nested JSON)
    // ----------------------------------------------------------------------
    initWeatherDashboard();

    // ----------------------------------------------------------------------
    // C. Interactive To-Do List Application
    // ----------------------------------------------------------------------
    initTodoApp();
});

/**
 * Custom error class for categorizing REST API, network, timeout, and parsing failures.
 */
class WeatherApiError extends Error {
    constructor(title, message, code, status = null) {
        super(message);
        this.name = 'WeatherApiError';
        this.title = title;
        this.code = code;
        this.status = status;
    }
}

const WMO_WEATHER_CODES = {
    0: { label: 'Clear Sky', dayIcon: '☀️', nightIcon: '🌙' },
    1: { label: 'Mainly Clear', dayIcon: '🌤️', nightIcon: '🌙' },
    2: { label: 'Partly Cloudy', dayIcon: '⛅', nightIcon: '☁️' },
    3: { label: 'Overcast', dayIcon: '☁️', nightIcon: '☁️' },
    45: { label: 'Fog', dayIcon: '🌫️', nightIcon: '🌫️' },
    48: { label: 'Depositing Rime Fog', dayIcon: '🌫️', nightIcon: '🌫️' },
    51: { label: 'Light Drizzle', dayIcon: '🌦️', nightIcon: '🌧️' },
    53: { label: 'Moderate Drizzle', dayIcon: '🌦️', nightIcon: '🌧️' },
    55: { label: 'Dense Drizzle', dayIcon: '🌧️', nightIcon: '🌧️' },
    56: { label: 'Light Freezing Drizzle', dayIcon: '🌧️', nightIcon: '🌧️' },
    57: { label: 'Dense Freezing Drizzle', dayIcon: '🌧️', nightIcon: '🌧️' },
    61: { label: 'Slight Rain', dayIcon: '🌦️', nightIcon: '🌧️' },
    63: { label: 'Moderate Rain', dayIcon: '🌧️', nightIcon: '🌧️' },
    65: { label: 'Heavy Rain', dayIcon: '🌧️', nightIcon: '🌧️' },
    66: { label: 'Light Freezing Rain', dayIcon: '🌨️', nightIcon: '🌨️' },
    67: { label: 'Heavy Freezing Rain', dayIcon: '🌨️', nightIcon: '🌨️' },
    71: { label: 'Slight Snowfall', dayIcon: '🌨️', nightIcon: '🌨️' },
    73: { label: 'Moderate Snowfall', dayIcon: '❄️', nightIcon: '❄️' },
    75: { label: 'Heavy Snowfall', dayIcon: '❄️', nightIcon: '❄️' },
    77: { label: 'Snow Grains', dayIcon: '❄️', nightIcon: '❄️' },
    80: { label: 'Slight Rain Showers', dayIcon: '🌦️', nightIcon: '🌧️' },
    81: { label: 'Moderate Rain Showers', dayIcon: '🌧️', nightIcon: '🌧️' },
    82: { label: 'Violent Rain Showers', dayIcon: '⛈️', nightIcon: '⛈️' },
    85: { label: 'Slight Snow Showers', dayIcon: '🌨️', nightIcon: '🌨️' },
    86: { label: 'Heavy Snow Showers', dayIcon: '❄️', nightIcon: '❄️' },
    95: { label: 'Thunderstorm', dayIcon: '⛈️', nightIcon: '⛈️' },
    96: { label: 'Thunderstorm with Hail', dayIcon: '⛈️', nightIcon: '⛈️' },
    99: { label: 'Severe Thunderstorm & Hail', dayIcon: '⛈️', nightIcon: '⛈️' }
};

function describeWeatherCode(code, isDay = 1) {
    const entry = WMO_WEATHER_CODES[code] || { label: 'Variable Conditions', dayIcon: '🌡️', nightIcon: '🌡️' };
    return {
        label: entry.label,
        icon: isDay ? entry.dayIcon : entry.nightIcon
    };
}

function formatWindDirection(degrees) {
    if (typeof degrees !== 'number' || Number.isNaN(degrees)) return 'N/A';
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(((degrees % 360) + 360) % 360 / 22.5) % 16;
    return `${directions[index]} (${Math.round(degrees)}°)`;
}

function formatClockTime(isoString) {
    if (typeof isoString !== 'string' || !isoString.includes('T')) return '--';
    return isoString.split('T')[1].slice(0, 5);
}

function formatDayLabel(isoDate, index) {
    if (index === 0) return 'Today';
    if (index === 1) return 'Tomorrow';
    const parsed = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/**
 * Fetches JSON from a REST endpoint with timeout, HTTP status checks, and structured error handling.
 */
async function fetchJsonWithTimeout(url, { timeoutMs = 10000, signal: externalSignal } = {}) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        throw new WeatherApiError(
            'You Appear to Be Offline',
            'No active internet connection detected. Reconnect to the network and try again.',
            'NETWORK_OFFLINE'
        );
    }

    const controller = new AbortController();
    let timedOut = false;

    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
        if (externalSignal.aborted) {
            controller.abort();
        } else {
            externalSignal.addEventListener('abort', onExternalAbort, { once: true });
        }
    }

    const timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
    }, timeoutMs);

    let response;
    try {
        response = await fetch(url, {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal: controller.signal
        });
    } catch (err) {
        if (err.name === 'AbortError') {
            if (timedOut) {
                throw new WeatherApiError(
                    'Request Timed Out',
                    `The weather service did not respond within ${timeoutMs / 1000} seconds. Please try again.`,
                    'REQUEST_TIMEOUT'
                );
            }
            throw err; // Superseded by a newer search
        }
        throw new WeatherApiError(
            'Network Request Failed',
            'Unable to reach the weather API. Check your internet connection or network restrictions and retry.',
            'NETWORK_ERROR'
        );
    } finally {
        clearTimeout(timeoutId);
        if (externalSignal) {
            externalSignal.removeEventListener('abort', onExternalAbort);
        }
    }

    let payload;
    try {
        payload = await response.json();
    } catch {
        if (!response.ok) {
            throw new WeatherApiError(
                `Server Error (HTTP ${response.status})`,
                `The weather API returned status ${response.status} ${response.statusText || ''}.`.trim(),
                'HTTP_ERROR',
                response.status
            );
        }
        throw new WeatherApiError(
            'Invalid API Response',
            'The server returned non-JSON or malformed response data.',
            'INVALID_JSON',
            response.status
        );
    }

    if (!response.ok) {
        const apiReason = payload && typeof payload.reason === 'string'
            ? payload.reason
            : `HTTP ${response.status} ${response.statusText || ''}`.trim();
        throw new WeatherApiError(
            `API Request Rejected (HTTP ${response.status})`,
            apiReason,
            'HTTP_ERROR',
            response.status
        );
    }

    if (!payload || typeof payload !== 'object') {
        throw new WeatherApiError(
            'Unexpected Payload Format',
            'The API response did not contain a valid JSON object.',
            'INVALID_JSON'
        );
    }

    return payload;
}

/**
 * Resolves a city name into matching geographic coordinates using Open-Meteo Geocoding API.
 */
async function searchCityLocations(cityName, signal) {
    const query = cityName.trim();
    if (!query) {
        throw new WeatherApiError(
            'City Name Required',
            'Please enter a city name (for example: London, Tokyo, or New York) before searching.',
            'INVALID_INPUT'
        );
    }

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
    const geoJson = await fetchJsonWithTimeout(url, { signal });

    if (!Array.isArray(geoJson.results) || geoJson.results.length === 0) {
        throw new WeatherApiError(
            'City Not Found',
            `No matching location was found for "${query}". Check the spelling or try a nearby major city.`,
            'CITY_NOT_FOUND'
        );
    }

    return geoJson.results;
}

/**
 * Fetches current conditions, hourly series, and 6-day forecast for given coordinates.
 */
async function fetchForecastForLocation(location, unitSystem = 'metric', signal) {
    const params = new URLSearchParams({
        latitude: String(location.latitude),
        longitude: String(location.longitude),
        current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m',
        hourly: 'temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max',
        timezone: 'auto',
        forecast_days: '6'
    });

    if (unitSystem === 'imperial') {
        params.set('temperature_unit', 'fahrenheit');
        params.set('wind_speed_unit', 'mph');
        params.set('precipitation_unit', 'inch');
    }

    const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
    return fetchJsonWithTimeout(url, { signal });
}

/**
 * Parses nested Open-Meteo geocoding and forecast JSON objects into a normalized dashboard view model.
 */
function parseWeatherPayload(location, forecast) {
    const { current, current_units: currentUnits, hourly, daily } = forecast;

    if (!current || !currentUnits || !hourly || !Array.isArray(hourly.time) || !daily || !Array.isArray(daily.time)) {
        throw new WeatherApiError(
            'Incomplete Weather Data',
            'The nested JSON response was missing expected current, hourly, or daily weather objects.',
            'MALFORMED_PAYLOAD'
        );
    }

    const condition = describeWeatherCode(current.weather_code, current.is_day);

    // Find current hour index in nested hourly.time[] array for upcoming 24h (3-hour intervals)
    const currentHourPrefix = typeof current.time === 'string' ? current.time.slice(0, 13) : '';
    let startIdx = hourly.time.findIndex(t => t.startsWith(currentHourPrefix));
    if (startIdx < 0) startIdx = 0;

    const hourlySlices = [];
    for (let offset = 3; offset <= 24 && startIdx + offset < hourly.time.length; offset += 3) {
        const idx = startIdx + offset;
        const hourTime = hourly.time[idx];
        const hourNum = Number(formatClockTime(hourTime).split(':')[0]);
        const isHourDay = hourNum >= 6 && hourNum < 19 ? 1 : 0;
        const hourCondition = describeWeatherCode(hourly.weather_code[idx], isHourDay);

        hourlySlices.push({
            time: formatClockTime(hourTime),
            temperature: Math.round(hourly.temperature_2m[idx]),
            humidity: hourly.relative_humidity_2m[idx],
            windSpeed: Math.round(hourly.wind_speed_10m[idx]),
            icon: hourCondition.icon,
            label: hourCondition.label,
            tempUnit: currentUnits.temperature_2m,
            windUnit: currentUnits.wind_speed_10m
        });
    }

    // Parse nested daily parallel arrays into structured day objects
    const dailyOutlook = daily.time.slice(0, 5).map((dateStr, idx) => {
        const dayCondition = describeWeatherCode(daily.weather_code[idx], 1);
        return {
            date: dateStr,
            dayLabel: formatDayLabel(dateStr, idx),
            maxTemp: Math.round(daily.temperature_2m_max[idx]),
            minTemp: Math.round(daily.temperature_2m_min[idx]),
            precipChance: daily.precipitation_probability_max ? daily.precipitation_probability_max[idx] : null,
            uvMax: daily.uv_index_max ? daily.uv_index_max[idx] : null,
            sunrise: daily.sunrise ? formatClockTime(daily.sunrise[idx]) : '--',
            sunset: daily.sunset ? formatClockTime(daily.sunset[idx]) : '--',
            icon: dayCondition.icon,
            label: dayCondition.label,
            tempUnit: currentUnits.temperature_2m
        };
    });

    const todaySummary = dailyOutlook[0] || null;

    return {
        location: {
            id: location.id,
            name: location.name,
            regionParts: [location.admin1, location.country].filter(Boolean).join(', '),
            countryCode: location.country_code || '--',
            latitude: forecast.latitude ?? location.latitude,
            longitude: forecast.longitude ?? location.longitude,
            elevation: forecast.elevation ?? location.elevation ?? 0,
            timezone: forecast.timezone || location.timezone || 'UTC',
            timezoneAbbr: forecast.timezone_abbreviation || ''
        },
        current: {
            observedTime: current.time,
            temperature: Math.round(current.temperature_2m * 10) / 10,
            feelsLike: Math.round(current.apparent_temperature * 10) / 10,
            humidity: current.relative_humidity_2m,
            windSpeed: Math.round(current.wind_speed_10m * 10) / 10,
            windDirection: formatWindDirection(current.wind_direction_10m),
            pressure: Math.round(current.pressure_msl),
            cloudCover: current.cloud_cover,
            precipitation: current.precipitation,
            conditionLabel: condition.label,
            conditionIcon: condition.icon,
            todayMax: todaySummary ? todaySummary.maxTemp : null,
            todayMin: todaySummary ? todaySummary.minTemp : null,
            uvMax: todaySummary ? todaySummary.uvMax : null,
            sunrise: todaySummary ? todaySummary.sunrise : '--',
            sunset: todaySummary ? todaySummary.sunset : '--',
            units: {
                temp: currentUnits.temperature_2m,
                humidity: currentUnits.relative_humidity_2m,
                wind: currentUnits.wind_speed_10m,
                pressure: currentUnits.pressure_msl,
                cloud: currentUnits.cloud_cover,
                precip: currentUnits.precipitation
            }
        },
        hourlySlices,
        dailyOutlook,
        rawInspector: {
            geocodingMatch: {
                name: location.name,
                country: location.country,
                admin1: location.admin1 || null,
                latitude: location.latitude,
                longitude: location.longitude,
                timezone: location.timezone
            },
            forecastMetadata: {
                timezone: forecast.timezone,
                timezone_abbreviation: forecast.timezone_abbreviation,
                elevation_m: forecast.elevation,
                generationtime_ms: forecast.generationtime_ms
            },
            current_units: forecast.current_units,
            current: forecast.current,
            daily_sample_day_0: todaySummary
        }
    };
}

function initWeatherDashboard() {
    const shell = document.getElementById('weather-shell');
    const searchForm = document.getElementById('weather-search-form');
    const cityInput = document.getElementById('weather-city-input');
    const unitButtons = document.querySelectorAll('.unit-btn');
    const presetsContainer = document.getElementById('weather-presets');
    const matchesContainer = document.getElementById('weather-matches');

    const loadingBox = document.getElementById('weather-loading');
    const loadingText = document.getElementById('weather-loading-text');
    const errorBox = document.getElementById('weather-error');
    const errorTitle = document.getElementById('weather-error-title');
    const errorMessage = document.getElementById('weather-error-message');
    const retryBtn = document.getElementById('weather-retry-btn');
    const dashboardBox = document.getElementById('weather-dashboard');

    if (!shell || !searchForm || !cityInput || !dashboardBox) return;

    const LAST_CITY_KEY = 'weather_last_city';
    const UNIT_KEY = 'weather_unit_system';
    const DEFAULT_CITIES = ['London', 'Tokyo', 'New York', 'Mumbai', 'Berlin'];

    let unitSystem = localStorage.getItem(UNIT_KEY) === 'imperial' ? 'imperial' : 'metric';
    let currentMatches = [];
    let activeLocation = null;
    let activeAbortController = null;
    let lastAttempt = { type: 'city', value: localStorage.getItem(LAST_CITY_KEY) || 'London' };

    function syncUnitButtons() {
        unitButtons.forEach(btn => {
            const isActive = btn.dataset.unit === unitSystem;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
    }

    function setLoadingState(message) {
        shell.setAttribute('aria-busy', 'true');
        loadingText.textContent = message;
        loadingBox.hidden = false;
        errorBox.hidden = true;
    }

    function clearLoadingState() {
        shell.setAttribute('aria-busy', 'false');
        loadingBox.hidden = true;
    }

    function showErrorState(err) {
        clearLoadingState();
        dashboardBox.hidden = true;
        errorBox.hidden = false;
        errorTitle.textContent = err.title || 'Unable to Fetch Weather Data';
        errorMessage.textContent = err.message || 'An unexpected error occurred while processing the weather request.';
    }

    function renderLocationMatches(matches, selectedId) {
        matchesContainer.innerHTML = '';
        if (!Array.isArray(matches) || matches.length <= 1) {
            matchesContainer.hidden = true;
            return;
        }

        const label = document.createElement('span');
        label.className = 'matches-label';
        label.textContent = 'Multiple matches found:';
        matchesContainer.appendChild(label);

        matches.forEach(match => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `match-chip ${match.id === selectedId ? 'active' : ''}`;
            const regionSuffix = [match.admin1, match.country_code].filter(Boolean).join(', ');
            btn.textContent = regionSuffix ? `${match.name} (${regionSuffix})` : match.name;
            btn.addEventListener('click', () => {
                loadForecastByLocation(match);
            });
            matchesContainer.appendChild(btn);
        });

        matchesContainer.hidden = false;
    }

    function updatePresetChips(recentCity) {
        if (!presetsContainer) return;
        const cities = [recentCity, ...DEFAULT_CITIES.filter(c => c.toLowerCase() !== recentCity.toLowerCase())].slice(0, 5);
        presetsContainer.innerHTML = '';
        cities.forEach(city => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'preset-chip';
            btn.dataset.city = city;
            btn.textContent = city;
            presetsContainer.appendChild(btn);
        });
    }

    function renderDashboard(model) {
        clearLoadingState();
        errorBox.hidden = true;
        dashboardBox.hidden = false;

        // Current hero card
        document.getElementById('weather-city-name').textContent = model.location.name;
        document.getElementById('weather-country-badge').textContent = model.location.countryCode;
        document.getElementById('weather-region-info').textContent = model.location.regionParts || model.location.timezone;
        document.getElementById('weather-coords-info').textContent =
            `Lat ${model.location.latitude.toFixed(2)}°, Lon ${model.location.longitude.toFixed(2)}° • Elev ${Math.round(model.location.elevation)} m • ${model.location.timezone}`;
        document.getElementById('weather-observed-time').textContent =
            `Observed: ${model.current.observedTime.replace('T', ' ')} (${model.location.timezoneAbbr || 'Local'})`;

        document.getElementById('weather-main-icon').textContent = model.current.conditionIcon;
        document.getElementById('weather-temp-value').textContent = `${model.current.temperature}${model.current.units.temp}`;
        document.getElementById('weather-condition-text').textContent = model.current.conditionLabel;
        document.getElementById('weather-feels-like').textContent = `Feels like ${model.current.feelsLike}${model.current.units.temp}`;

        // Live metrics cards
        document.getElementById('metric-temp').textContent = `${model.current.temperature}${model.current.units.temp}`;
        document.getElementById('metric-temp-range').textContent =
            model.current.todayMax !== null
                ? `High ${model.current.todayMax}${model.current.units.temp} / Low ${model.current.todayMin}${model.current.units.temp}`
                : 'Daily range unavailable';

        document.getElementById('metric-humidity').textContent = `${model.current.humidity}${model.current.units.humidity}`;
        document.getElementById('metric-humidity-sub').textContent =
            model.current.humidity >= 75 ? 'High atmospheric moisture' : model.current.humidity <= 30 ? 'Dry air conditions' : 'Comfortable humidity';

        document.getElementById('metric-wind').textContent = `${model.current.windSpeed} ${model.current.units.wind}`;
        document.getElementById('metric-wind-dir').textContent = `Direction: ${model.current.windDirection}`;

        document.getElementById('metric-pressure').textContent = `${model.current.pressure} ${model.current.units.pressure}`;
        document.getElementById('metric-clouds').textContent = `${model.current.cloudCover}${model.current.units.cloud}`;
        document.getElementById('metric-precip').textContent = `Precipitation: ${model.current.precipitation} ${model.current.units.precip}`;

        document.getElementById('metric-uv').textContent =
            model.current.uvMax !== null ? `UV ${model.current.uvMax}` : 'N/A';
        document.getElementById('metric-sun-times').textContent = `Sunrise ${model.current.sunrise} • Sunset ${model.current.sunset}`;

        // Nested hourly array rendering
        const hourlyList = document.getElementById('weather-hourly-list');
        hourlyList.innerHTML = '';
        model.hourlySlices.forEach(slot => {
            const card = document.createElement('div');
            card.className = 'hourly-item';

            const timeEl = document.createElement('span');
            timeEl.className = 'hourly-time';
            timeEl.textContent = slot.time;

            const iconEl = document.createElement('span');
            iconEl.className = 'hourly-icon';
            iconEl.setAttribute('aria-hidden', 'true');
            iconEl.textContent = slot.icon;

            const tempEl = document.createElement('strong');
            tempEl.className = 'hourly-temp';
            tempEl.textContent = `${slot.temperature}${slot.tempUnit}`;

            const metaEl = document.createElement('span');
            metaEl.className = 'hourly-meta';
            metaEl.textContent = `💧 ${slot.humidity}% • 💨 ${slot.windSpeed}`;

            card.append(timeEl, iconEl, tempEl, metaEl);
            hourlyList.appendChild(card);
        });

        // Nested daily array rendering
        const dailyList = document.getElementById('weather-daily-list');
        dailyList.innerHTML = '';
        model.dailyOutlook.forEach(day => {
            const li = document.createElement('li');
            li.className = 'daily-item';

            const dayEl = document.createElement('span');
            dayEl.className = 'daily-day';
            dayEl.textContent = day.dayLabel;

            const iconEl = document.createElement('span');
            iconEl.className = 'daily-icon';
            iconEl.setAttribute('aria-hidden', 'true');
            iconEl.textContent = day.icon;

            const condEl = document.createElement('span');
            condEl.className = 'daily-cond';
            const precipText = day.precipChance !== null ? ` (${day.precipChance}% rain)` : '';
            condEl.textContent = `${day.label}${precipText}`;

            const tempsEl = document.createElement('span');
            tempsEl.className = 'daily-temps';
            tempsEl.textContent = `${day.maxTemp}${day.tempUnit}`;

            const lowSpan = document.createElement('span');
            lowSpan.className = 'daily-low';
            lowSpan.textContent = `/ ${day.minTemp}${day.tempUnit}`;
            tempsEl.appendChild(lowSpan);

            li.append(dayEl, iconEl, condEl, tempsEl);
            dailyList.appendChild(li);
        });
    }

    function beginAbortableRequest() {
        if (activeAbortController) {
            activeAbortController.abort();
        }
        activeAbortController = new AbortController();
        return activeAbortController.signal;
    }

    async function loadForecastByLocation(location) {
        const signal = beginAbortableRequest();
        lastAttempt = { type: 'location', value: location };
        setLoadingState(`Fetching live weather for ${location.name}...`);

        try {
            const forecastJson = await fetchForecastForLocation(location, unitSystem, signal);
            if (signal.aborted) return;

            activeLocation = location;
            localStorage.setItem(LAST_CITY_KEY, location.name);
            const viewModel = parseWeatherPayload(location, forecastJson);

            renderLocationMatches(currentMatches, location.id);
            renderDashboard(viewModel);
            updatePresetChips(location.name);
        } catch (err) {
            if (err && err.name === 'AbortError') return;
            showErrorState(err);
        }
    }

    async function searchAndLoadCity(cityName) {
        const trimmed = cityName.trim();
        lastAttempt = { type: 'city', value: trimmed };
        const signal = beginAbortableRequest();

        setLoadingState(`Searching coordinates for "${trimmed || '...'}"...`);

        try {
            const matches = await searchCityLocations(trimmed, signal);
            if (signal.aborted) return;

            currentMatches = matches;
            const primaryLocation = matches[0];
            setLoadingState(`Loading weather forecast for ${primaryLocation.name}...`);

            const forecastJson = await fetchForecastForLocation(primaryLocation, unitSystem, signal);
            if (signal.aborted) return;

            activeLocation = primaryLocation;
            localStorage.setItem(LAST_CITY_KEY, primaryLocation.name);
            const viewModel = parseWeatherPayload(primaryLocation, forecastJson);

            renderLocationMatches(currentMatches, primaryLocation.id);
            renderDashboard(viewModel);
            updatePresetChips(primaryLocation.name);
        } catch (err) {
            if (err && err.name === 'AbortError') return;
            currentMatches = [];
            matchesContainer.hidden = true;
            showErrorState(err);
        }
    }

    // Search form submit
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        searchAndLoadCity(cityInput.value);
    });

    // Quick preset & recent city chips (event delegation)
    if (presetsContainer) {
        presetsContainer.addEventListener('click', (e) => {
            const chip = e.target.closest('.preset-chip');
            if (!chip) return;
            const city = chip.dataset.city;
            if (!city) return;
            cityInput.value = city;
            searchAndLoadCity(city);
        });
    }

    // Unit toggle (°C vs °F)
    unitButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const nextUnit = btn.dataset.unit;
            if (!nextUnit || nextUnit === unitSystem) return;
            unitSystem = nextUnit;
            localStorage.setItem(UNIT_KEY, unitSystem);
            syncUnitButtons();

            if (activeLocation) {
                loadForecastByLocation(activeLocation);
            } else {
                searchAndLoadCity(cityInput.value || localStorage.getItem(LAST_CITY_KEY) || 'London');
            }
        });
    });

    // Retry button on error card
    if (retryBtn) {
        retryBtn.addEventListener('click', () => {
            if (lastAttempt.type === 'location' && lastAttempt.value) {
                loadForecastByLocation(lastAttempt.value);
            } else {
                searchAndLoadCity(lastAttempt.value || cityInput.value || 'London');
            }
        });
    }

    // Initial live fetch
    syncUnitButtons();
    const initialCity = localStorage.getItem(LAST_CITY_KEY) || 'London';
    cityInput.value = initialCity;
    searchAndLoadCity(initialCity);
}

function initTodoApp() {
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');
    const itemsCount = document.getElementById('items-left-count');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');
    const emptyMessage = document.getElementById('empty-state-message');

    if (!taskForm || !taskList) return;

    // Load tasks from localStorage or seed initial tasks
    const STORAGE_KEY = 'portfolio_tasks_v2';
    let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
        { id: 1, text: 'Finalize Q4 design review slides', completed: true },
        { id: 2, text: 'Send updated accessibility audit report', completed: false },
        { id: 3, text: 'Schedule weekly product sync', completed: false }
    ];

    let currentFilter = 'all'; // 'all' | 'active' | 'completed'

    function saveTasks() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }

    function renderTasks() {
        // Filter tasks
        let visibleTasks = tasks;
        if (currentFilter === 'active') {
            visibleTasks = tasks.filter(t => !t.completed);
        } else if (currentFilter === 'completed') {
            visibleTasks = tasks.filter(t => t.completed);
        }

        // Clear existing DOM
        taskList.innerHTML = '';

        // Empty state check
        if (visibleTasks.length === 0) {
            if (emptyMessage) {
                emptyMessage.style.display = 'block';
                emptyMessage.textContent = tasks.length === 0 ? 'No tasks on your list! Add one above.' : 'No matching tasks.';
            }
        } else if (emptyMessage) {
            emptyMessage.style.display = 'none';
        }

        // Dynamically build elements
        visibleTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.completed ? 'completed' : ''}`;
            li.setAttribute('data-id', task.id);

            // Checkbox
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'todo-checkbox';
            checkbox.checked = task.completed;
            checkbox.setAttribute('data-action', 'toggle');
            checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`);

            // Text
            const span = document.createElement('span');
            span.className = 'todo-text';
            span.textContent = task.text;
            span.title = 'Double-click to edit';
            span.setAttribute('data-action', 'edit');

            // Delete button
            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'btn-icon btn-delete';
            deleteBtn.setAttribute('data-action', 'delete');
            deleteBtn.setAttribute('title', 'Delete task');
            deleteBtn.setAttribute('aria-label', `Delete "${task.text}"`);
            deleteBtn.innerHTML = '🗑️';

            li.appendChild(checkbox);
            li.appendChild(span);
            li.appendChild(deleteBtn);

            taskList.appendChild(li);
        });

        // Update items left counter
        if (itemsCount) {
            const activeCount = tasks.filter(t => !t.completed).length;
            itemsCount.textContent = `${activeCount} item${activeCount === 1 ? '' : 's'} left`;
        }

        // Update Clear Completed button visibility
        if (clearCompletedBtn) {
            const completedCount = tasks.filter(t => t.completed).length;
            clearCompletedBtn.style.visibility = completedCount > 0 ? 'visible' : 'hidden';
            clearCompletedBtn.textContent = `Clear completed (${completedCount})`;
        }

        // Update active filter button state
        filterButtons.forEach(btn => {
            const isActive = btn.dataset.filter === currentFilter;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
    }

    // 1. CREATE: Add new task
    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (!text) return;

        tasks.push({
            id: Date.now(),
            text: text,
            completed: false
        });

        saveTasks();
        renderTasks();
        taskInput.value = '';
        taskInput.focus();
    });

    // 2. UPDATE & DELETE: Delegated click listener on parent <ul>
    taskList.addEventListener('click', (e) => {
        const actionBtn = e.target.closest('[data-action]');
        if (!actionBtn) return;

        const action = actionBtn.dataset.action;
        const li = actionBtn.closest('.todo-item');
        if (!li) return;

        const taskId = Number(li.dataset.id);

        if (action === 'toggle') {
            const task = tasks.find(t => t.id === taskId);
            if (task) {
                task.completed = !task.completed;
                saveTasks();
                renderTasks();
            }
        } else if (action === 'delete') {
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasks();
            renderTasks();
        }
    });

    // 3. UPDATE: Inline double-click to edit text
    taskList.addEventListener('dblclick', (e) => {
        const textSpan = e.target.closest('.todo-text');
        if (!textSpan) return;

        const li = textSpan.closest('.todo-item');
        const taskId = Number(li.dataset.id);
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'inline-edit-input';
        input.value = task.text;

        textSpan.replaceWith(input);
        input.focus();

        let finished = false;

        function finishEdit() {
            if (finished) return;
            finished = true;
            const newText = input.value.trim();
            if (newText) {
                task.text = newText;
            } else {
                tasks = tasks.filter(t => t.id !== taskId);
            }
            saveTasks();
            renderTasks();
        }

        input.addEventListener('keydown', (evt) => {
            if (evt.key === 'Enter') finishEdit();
            if (evt.key === 'Escape') {
                finished = true;
                renderTasks();
            }
        });

        input.addEventListener('blur', finishEdit);
    });

    // 4. FILTER: Tab switching
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    // 5. BULK DELETE: Clear completed
    if (clearCompletedBtn) {
        clearCompletedBtn.addEventListener('click', () => {
            tasks = tasks.filter(t => !t.completed);
            saveTasks();
            renderTasks();
        });
    }

    // Initial load
    renderTasks();
}
