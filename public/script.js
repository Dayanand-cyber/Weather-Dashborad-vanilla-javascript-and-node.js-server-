const searchFormEl = document.querySelector("#search-form");
const searchInputEl = document.querySelector("#search-input");

const cityNameEl = document.querySelector("#city-name");
const tempertureEl = document.querySelector("#temperture");
const humidityEl = document.querySelector("#humidity");
const windspeedEl = document.querySelector("#wind-speed");
const forcastContainerEl = document.querySelector("#forcast-container");

const loaderEL = document.querySelector("#loader");
const errorMessageEl = document.querySelector("#error-container");
const historyContainerEl = document.querySelector("#history-container");

function displayCurrentWeather(data) {
  const currentDate = new Date().toLocaleDateString();

  cityNameEl.textContent = `${data.name} (${currentDate})`;
  tempertureEl.textContent = `Tempeture:${Math.round(data.main.temp)}`;
  humidityEl.textContent = `Humidity:${data.main.humidity}`;
  windspeedEl.textContent = `Wind-Speed:${data.wind.speed}`;
}

function displayForcast(forcastList) {
  for (let i = 0; i < forcastList.length; i += 8) {
    const dailyForcast = forcastList[i];

    const card = document.createElement("div");
    card.classList.add("forcast-card");

    const date = new Date(dailyForcast.dt_txt);
    const dateEl = document.createElement("h3");
    dateEl.textContent = date.toLocaleDateString();

    const iconCode = dailyForcast.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    const iconEl = document.createElement("img");
    iconEl.setAttribute("src", iconUrl);
    iconEl.setAttribute("alt", dailyForcast.weather[0].description);

    const tempEl = document.createElement("p");
    tempEl.textContent = `Temp: ${Math.round(dailyForcast.main.temp)} °C`;

    const humidityEl = document.createElement("p");
    humidityEl.textContent = `Humidity: ${dailyForcast.main.humidity}%`;

    card.append(dateEl, iconEl, tempEl, humidityEl);
    forcastContainerEl.append(card);
  }
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem("weatherHistory") || "[]");

  historyContainerEl.innerHTML = "";

  for (const city of history) {
    const historyButton = document.createElement("button");
    historyButton.textContent = city;
    historyButton.classList.add("history-btn");
    historyButton.setAttribute("data-city", city);
    historyContainerEl.append(historyButton);
  }
}

function saveCityToHistory(city) {
  const historyString = localStorage.getItem("weatherHistory") || "[]";

  let history = JSON.parse(historyString);

  history = history.filter(
    (existingCity) => existingCity.toLowerCase() !== city.toLowerCase(),
  );

  history.unshift(city);

  if (history.length > 10) {
    history = history.slice(0, 10);
  }

  localStorage.setItem("weatherHistory", JSON.stringify(history));

  renderHistory();
}

function cleanUp() {
  cityNameEl.textContent = "";
  tempertureEl.textContent = "";
  humidityEl.textContent = "";
  windspeedEl.textContent = "";
  forcastContainerEl.innerHTML = " ";
}

async function fetchWeather(city) {
  try {
    errorMessageEl.classList.add("hidden");
    cleanUp();
    loaderEL.classList.remove("hidden");

    const response = await fetch(`/api/weather/${city}`);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "An unknown error occurred.");
    }

    const { currentWeather, forcastWeather } = await response.json();

    displayCurrentWeather(currentWeather);
    displayForcast(forcastWeather.list);
    saveCityToHistory(city);
  } catch (error) {
    console.error("could not find the city or api failed to fetch", error);

    errorMessageEl.textContent =
      "Sorry, the city could not be found. Please check your spelling and try again.";
    errorMessageEl.classList.remove("hidden");
  } finally {
    loaderEL.classList.add("hidden");
  }
}

async function fetchWeatherByCords(lat, lon) {
  try {
    errorMessageEl.classList.add("hidden");
    cleanUp();
    loaderEL.classList.remove("hidden");

    const response = await fetch(`/api/weather/coords?lat=${lat}&lon=${lon}`);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "An unknown error occurred.");
    }

    const { currentWeather, forcastWeather } = await response.json();

    displayCurrentWeather(currentWeather);
    displayForcast(forcastWeather.list);
    saveCityToHistory(currentWeather.name);
  } catch (error) {
    console.error("error:", error);
  } finally {
    loaderEL.classList.add("hidden");
  }
}

historyContainerEl.addEventListener("click", (event) => {
  if (event.target.matches(".history-btn")) {
    const city = event.target.dataset.city;
    fetchWeather(city);
  }
});

searchFormEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = searchInputEl.value.trim();

  if (city) {
    fetchWeather(city);
    searchInputEl.value = "";
  } else {
    console.log("incorret user input");
  }
});

renderHistory();

if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      console.log("the data is ", latitude, longitude);
      fetchWeatherByCords(latitude, longitude);
    },
    (error) => {
      console.error("Error getting user location:", error.message);
    },
  );
} else {
  console.log("not present");
}
