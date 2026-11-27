// Replace with your OpenWeatherMap API key
const API_KEY = 'YOUR_API_KEY_HERE';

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

        // Fetch current weather
        const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

        const currentResponse = await fetch(currentUrl);
        

        if (!currentResponse.ok) {
            const errorData = await currentResponse.json();
            
            if (currentResponse.status === 401) {
                throw new Error('Invalid API key. Please check your API key in script.js');
            } else if (currentResponse.status === 404) {
                throw new Error('City not found. Please try another city name');
            } else {
                throw new Error(errorData.message || 'Error fetching weather data');
            }
        }

        const currentData = await currentResponse.json();

        // Fetch forecast
        const forecastResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`
        );

        if (!forecastResponse.ok) {
            // Still display current weather even if forecast fails
            displayWeather(currentData, { list: [] });
            return;
        }

        const forecastData = await forecastResponse.json();

        displayWeather(currentData, forecastData);
    } catch (error) {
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
                const parts = [
                    ['forecast-day', dayName],
                    ['forecast-icon', weatherIcons[day.weather[0].icon] || '🌤️'],
                    ['forecast-temp', `${Math.round(day.main.temp)}°C`],
                    ['forecast-condition', day.weather[0].main]
                ];
                for (const [className, text] of parts) {
                    const part = document.createElement('div');
                    part.className = className;
                    part.textContent = text;
                    forecastCard.appendChild(part);
                }

                forecastGrid.appendChild(forecastCard);
            }
        }

        weatherCard.classList.add('active');
    } catch (error) {
        showError('Error displaying weather data');
    }
}

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add('active');
    setTimeout(() => {
        errorMessage.classList.remove('active');
    }, 5000);
}

// Warn on page load if the API key is missing
window.addEventListener('load', () => {
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        showError('Please add your OpenWeatherMap API key in script.js');
    }
});
