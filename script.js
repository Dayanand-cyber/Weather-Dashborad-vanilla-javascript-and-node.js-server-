const API_KEY = "ece51ceff25ef4437c236b387ac2f50f";

async function fetchWeather(city) {
  try {
    const apiURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    const response = await fetch(apiURL);

    if (!response.ok) {
      throw new Error("city name not found or api error");
    }

    const weatherDate = await response.json();
    console.log(weatherDate);
  } catch (error) {
    console.error("could not find the city or api failed to fetch", error);
  }
}
fetchWeather("london");
