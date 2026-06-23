const searchFormEl = document.querySelector("#search-form");
const searchInputEl = document.querySelector("#search-input");

const loaderEL = document.querySelector("#loader");

const errorMessageEl = document.querySelector("#error-container");

const cityNameEl = document.querySelector("#city-name");
const tempertureEl = document.querySelector("#temperture");
const humidityEl = document.querySelector("#humidity");
const windspeedEl = document.querySelector("#wind-speed");
const forcastContainerEl = document.querySelector("#forcast-container");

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

const API_KEY = "ece51ceff25ef4437c236b387ac2f50f";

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

    const apiURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

    const responses = await Promise.all([fetch(apiURL), fetch(forecastUrl)]);

    for (const response of responses) {
      if (!response.ok) {
        throw new Error("city name not found or api error");
      }
    }

    const [weatherDate, forcastDate] = await Promise.all(
      responses.map((response) => response.json()),
    );

    displayCurrentWeather(weatherDate);
    displayForcast(forcastDate.list);
  } catch (error) {
    console.error("could not find the city or api failed to fetch", error);

    errorMessageEl.textContent =
      "Sorry, the city could not be found. Please check your spelling and try again.";

    errorMessageEl.classList.remove("hidden");
  } finally {
    loaderEL.classList.add("hidden");
  }
}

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
