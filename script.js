// Replace with your OpenWeatherMap API key
const API_KEY = '21545607cf37114f354fb7f402d9a512';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherCard = document.getElementById('weatherCard');
const errorMessage = document.getElementById('errorMessage');
const loading = document.getElementById('loading');

// Weather icon mapping
const weatherIcons = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '☁️',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️'
};

// Event listeners
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    } else {
        showError('Please enter a city name');
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeather(city);
        } else {
            showError('Please enter a city name');
        }
    }
});

// Fetch weather data
async function getWeather(city) {
    // Check if API key is set
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        showError('Please add your OpenWeatherMap API key in script.js');
        return;
    }

    loading.classList.add('active');
    weatherCard.classList.remove('active');
    errorMessage.classList.remove('active');

    try {
        console.log('Fetching weather for:', city);
        console.log('Using API key:', API_KEY.substring(0, 8) + '...');

        // Fetch current weather
        const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
        console.log('Requesting weather data...');

        const currentResponse = await fetch(currentUrl);
        
        console.log('Response status:', currentResponse.status);

        if (!currentResponse.ok) {
            const errorData = await currentResponse.json();
            console.error('API Error:', errorData);
            
            if (currentResponse.status === 401) {
                throw new Error('Invalid API key. Please check your API key in script.js');
            } else if (currentResponse.status === 404) {
                throw new Error('City not found. Please try another city name');
            } else {
                throw new Error(errorData.message || 'Error fetching weather data');
            }
        }

        const currentData = await currentResponse.json();
        console.log('Weather data received successfully!');

        // Fetch forecast
        const forecastResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
        );

        if (!forecastResponse.ok) {
            console.warn('Forecast data not available');
            // Still display current weather even if forecast fails
            displayWeather(currentData, { list: [] });
            return;
        }

        const forecastData = await forecastResponse.json();
        console.log('Forecast data received successfully!');

        displayWeather(currentData, forecastData);
    } catch (error) {
        console.error('Error details:', error);
        showError(error.message);
    } finally {
        loading.classList.remove('active');
    }
}

// Display weather data
function displayWeather(current, forecast) {
    try {
        // Display current weather
        document.getElementById('cityName').textContent = `${current.name}, ${current.sys.country}`;
        document.getElementById('weatherDesc').textContent = current.weather[0].description;
        document.getElementById('temperature').textContent = `${Math.round(current.main.temp)}°C`;
        document.getElementById('weatherIcon').textContent = weatherIcons[current.weather[0].icon] || '🌤️';
        document.getElementById('feelsLike').textContent = `${Math.round(current.main.feels_like)}°C`;
        document.getElementById('humidity').textContent = `${current.main.humidity}%`;
        document.getElementById('windSpeed').textContent = `${current.wind.speed} m/s`;
        document.getElementById('pressure').textContent = `${current.main.pressure} hPa`;

        // Display forecast
        const forecastGrid = document.getElementById('forecastGrid');
        forecastGrid.innerHTML = '';

        if (forecast.list && forecast.list.length > 0) {
            // Get one forecast per day (every 8th item = 24 hours)
            for (let i = 0; i < forecast.list.length; i += 8) {
                const day = forecast.list[i];
                const date = new Date(day.dt * 1000);
                const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });

                const forecastCard = document.createElement('div');
                forecastCard.className = 'forecast-card';
                forecastCard.innerHTML = `
                    <div class="forecast-day">${dayName}</div>
                    <div class="forecast-icon">${weatherIcons[day.weather[0].icon] || '🌤️'}</div>
                    <div class="forecast-temp">${Math.round(day.main.temp)}°C</div>
                    <div style="font-size: 0.9rem; margin-top: 5px;">${day.weather[0].main}</div>
                `;
                forecastGrid.appendChild(forecastCard);
            }
        }

        weatherCard.classList.add('active');
        console.log('Weather display updated successfully!');
    } catch (error) {
        console.error('Error displaying weather:', error);
        showError('Error displaying weather data');
    }
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('active');
    console.error('Showing error:', message);
    setTimeout(() => {
        errorMessage.classList.remove('active');
    }, 5000);
}

// Test API key on page load
window.addEventListener('load', () => {
    console.log('=== Weather Dashboard Loaded ===');
    console.log('API Key is set:', API_KEY !== 'YOUR_API_KEY_HERE');
    
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        console.warn('⚠️ API key not set! Please add your OpenWeatherMap API key.');
        showError('Please add your OpenWeatherMap API key in script.js');
    } else {
        console.log('✅ API key found. Ready to fetch weather data!');
        console.log('Tip: Open browser console (F12) to see detailed logs');
    }
});