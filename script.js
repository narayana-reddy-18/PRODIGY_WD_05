// ========= CONFIG =========
// Get a free key at https://openweathermap.org/api
const OPENWEATHER_API_KEY = "YOUR_API_KEY_HERE"; // <-- put your key
const BASE = "https://api.openweathermap.org/data/2.5/weather"; // current weather

// ========= DOM =========
const form = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const locBtn = document.getElementById("locBtn");
const statusEl = document.getElementById("status");
const card = document.getElementById("card");

const placeEl = document.getElementById("place");
const updatedEl = document.getElementById("updated");
const iconEl = document.getElementById("icon");
const tempEl = document.getElementById("temp");
const descEl = document.getElementById("desc");
const feelsEl = document.getElementById("feels");
const humEl = document.getElementById("hum");
const windEl = document.getElementById("wind");

// ========= HELPERS =========
function setStatus(msg){ statusEl.textContent = msg || ""; }
function showCard(show){ card.classList.toggle("hidden", !show); }
function fmtTime(ts){
  const d = new Date(ts * 1000);
  return d.toLocaleString();
}

function iconUrl(code){ return `https://openweathermap.org/img/wn/${code}@2x.png`; }

async function fetchWeatherByCity(city){
  const url = `${BASE}?q=${encodeURIComponent(city)}&appid=${OPENWEATHER_API_KEY}&units=metric`;
  const res = await fetch(url);
  if(!res.ok) throw new Error("City not found");
  return res.json();
}

async function fetchWeatherByCoords(lat, lon){
  const url = `${BASE}?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`;
  const res = await fetch(url);
  if(!res.ok) throw new Error("Location weather unavailable");
  return res.json();
}

function render(data){
  const { name, sys, dt, weather, main, wind } = data;
  placeEl.textContent = `${name || "—"}, ${sys?.country || ""}`.trim().replace(/,\s*$/, "");
  updatedEl.textContent = `Updated ${fmtTime(dt)}`;

  const w = weather?.[0];
  iconEl.src = w ? iconUrl(w.icon) : "";
  iconEl.alt = w ? w.description : "weather icon";
  tempEl.textContent = Math.round(main?.temp ?? 0);
  descEl.textContent = w ? (w.description[0].toUpperCase() + w.description.slice(1)) : "—";
  feelsEl.textContent = `${Math.round(main?.feels_like ?? 0)} °C`;
  humEl.textContent = `${main?.humidity ?? 0}%`;
  windEl.textContent = `${wind?.speed ?? 0} m/s`;

  showCard(true);
}

// ========= EVENTS =========
form.addEventListener("submit", async (e)=>{
  e.preventDefault();
  const city = cityInput.value.trim();
  if(!city) { setStatus("Please enter a city."); return; }
  try{
    setStatus("Loading…");
    const data = await fetchWeatherByCity(city);
    render(data);
    setStatus("");
  }catch(err){
    console.error(err);
    setStatus("Couldn’t fetch weather. Check the city name or try again.");
    showCard(false);
  }
});

locBtn.addEventListener("click", ()=>{
  if(!navigator.geolocation){
    setStatus("Geolocation not supported on this device.");
    return;
  }
  setStatus("Getting your location…");
  navigator.geolocation.getCurrentPosition(async (pos)=>{
    const { latitude, longitude } = pos.coords;
    try{
      setStatus("Loading weather…");
      const data = await fetchWeatherByCoords(latitude, longitude);
      render(data);
      setStatus("");
    }catch(err){
      console.error(err);
      setStatus("Couldn’t fetch weather for your location.");
      showCard(false);
    }
  }, (err)=>{
    console.warn(err);
    setStatus("Location permission denied or unavailable.");
  }, { enableHighAccuracy:true, timeout:10000, maximumAge:0 });
});

// Optional: default city on first load
// (uncomment to auto-load)
// fetchWeatherByCity("Tirupati").then(render).catch(()=>{});
