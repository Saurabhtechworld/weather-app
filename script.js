const API_KEY =
  "ebba11ea05244482b5b141903262605";

const BASE_URL =
  "https://api.weatherapi.com/v1";

const cityInput =
  document.getElementById("cityInput");

const searchBtn =
  document.getElementById("searchBtn");

const locationBtn =
  document.getElementById("locationBtn");

const unitBtn =
  document.getElementById("unitBtn");

let isCelsius = true;


// =========================
// FETCH WEATHER
// =========================

async function getWeather(city){

  try{

    const response =
      await fetch(
        `${BASE_URL}/forecast.json?key=${API_KEY}&q=${city}&days=3&aqi=yes`
      );

    const data =
      await response.json();

    updateUI(data);

    updateScene(
      data.current.condition.text,
      data.current.is_day
    );

  }

  catch(error){

    console.error(error);

    alert("Failed to fetch weather");

  }

}


// =========================
// UPDATE UI
// =========================

function updateUI(data){

  document.getElementById("cityName")
    .innerText =
      `${data.location.name}, ${data.location.country}`;

  document.getElementById("dateTime")
    .innerText =
      data.location.localtime;

  document.getElementById("condition")
    .innerText =
      data.current.condition.text;

  document.getElementById("weatherIcon")
    .src =
      `https:${data.current.condition.icon}`;

  document.getElementById("temp")
    .innerText =
      isCelsius
      ? `${Math.round(data.current.temp_c)}°`
      : `${Math.round(data.current.temp_f)}°`;

  document.getElementById("feelsLike")
    .innerText =
      isCelsius
      ? `${data.current.feelslike_c}°`
      : `${data.current.feelslike_f}°`;

  document.getElementById("humidity")
    .innerText =
      `${data.current.humidity}%`;

  document.getElementById("wind")
    .innerText =
      `${data.current.wind_kph} km/h`;

  document.getElementById("uv")
    .innerText =
      data.current.uv;

  document.getElementById("visibility")
    .innerText =
      `${data.current.vis_km} km`;

  document.getElementById("pressure")
    .innerText =
      `${data.current.pressure_mb} mb`;

  createHourlyForecast(
    data.forecast.forecastday[0].hour
  );

  createForecast(
    data.forecast.forecastday
  );

}


// =========================
// HOURLY FORECAST
// =========================

function createHourlyForecast(hours){

  const container =
    document.getElementById("hourlyForecast");

  container.innerHTML = "";

  hours.slice(0,24).forEach(hour=>{

    const div =
      document.createElement("div");

    div.className =
      "glass hour-card";

    div.innerHTML = `
      <p>${hour.time.split(" ")[1]}</p>

      <img src="https:${hour.condition.icon}">

      <h3>${Math.round(hour.temp_c)}°</h3>
    `;

    container.appendChild(div);

  });

}


// =========================
// 3 DAY FORECAST
// =========================

function createForecast(days){

  const container =
    document.getElementById("forecastContainer");

  container.innerHTML = "";

  days.forEach(day=>{

    const div =
      document.createElement("div");

    div.className =
      "glass forecast-card";

    div.innerHTML = `
      <h3>${day.date}</h3>

      <img src="https:${day.day.condition.icon}">

      <p>${day.day.condition.text}</p>

      <h2>${Math.round(day.day.avgtemp_c)}°</h2>
    `;

    container.appendChild(div);

  });

}


// =========================
// SEARCH
// =========================

searchBtn.addEventListener("click", ()=>{

  const city =
    cityInput.value.trim();

  if(city){

    getWeather(city);

  }

});


// =========================
// GEOLOCATION
// =========================

locationBtn.addEventListener("click", ()=>{

  navigator.geolocation.getCurrentPosition(
    (position)=>{

      const lat =
        position.coords.latitude;

      const lon =
        position.coords.longitude;

      getWeather(`${lat},${lon}`);

    }
  );

});


// =========================
// UNIT TOGGLE
// =========================

unitBtn.addEventListener("click", ()=>{

  isCelsius = !isCelsius;

  unitBtn.innerText =
    isCelsius ? "°F" : "°C";

  getWeather(
    document.getElementById("cityName")
      .innerText
  );

});


// =========================
// THREE JS
// =========================

const scene =
  new THREE.Scene();

const camera =
  new THREE.PerspectiveCamera(
    75,
    window.innerWidth/window.innerHeight,
    0.1,
    1000
  );

const renderer =
  new THREE.WebGLRenderer({
    canvas:document.getElementById("bg"),
    alpha:true
  });

renderer.setSize(
  window.innerWidth,
  window.innerHeight
);

camera.position.z = 5;


// LIGHT
const light =
  new THREE.PointLight(0xffffff,2);

light.position.set(10,10,10);

scene.add(light);


// PLATFORM
const platform =
  new THREE.Mesh(
    new THREE.CylinderGeometry(4,4,0.5,64),
    new THREE.MeshStandardMaterial({
      color:0x1e293b,
      roughness:0.2,
      metalness:0.6
    })
  );

scene.add(platform);


// SUN
const sun =
  new THREE.Mesh(
    new THREE.SphereGeometry(0.6,32,32),
    new THREE.MeshBasicMaterial({
      color:0xffdd44
    })
  );

sun.position.set(2,2,-2);

scene.add(sun);


// STARS
const starsGeometry =
  new THREE.BufferGeometry();

const starsVertices = [];

for(let i=0;i<5000;i++){

  starsVertices.push(
    Math.random()*200-100,
    Math.random()*200-100,
    Math.random()*200-100
  );

}

starsGeometry.setAttribute(
  "position",
  new THREE.Float32BufferAttribute(
    starsVertices,
    3
  )
);

const stars =
  new THREE.Points(
    starsGeometry,
    new THREE.PointsMaterial({
      color:0xffffff,
      size:0.2
    })
  );

scene.add(stars);


// PARTICLES
let weatherParticles;


function createParticles(color,size,count){

  if(weatherParticles){

    scene.remove(weatherParticles);

  }

  const geo =
    new THREE.BufferGeometry();

  const vertices = [];

  for(let i=0;i<count;i++){

    vertices.push(
      Math.random()*20-10,
      Math.random()*20-10,
      Math.random()*20-10
    );

  }

  geo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      vertices,
      3
    )
  );

  const mat =
    new THREE.PointsMaterial({
      color,
      size
    });

  weatherParticles =
    new THREE.Points(geo,mat);

  scene.add(weatherParticles);

}


// WEATHER SCENE
function updateScene(weather,isDay){

  stars.visible = !isDay;

  if(weather.includes("Sunny")
  || weather.includes("Clear")){

    renderer.setClearColor(0x87ceeb);

    sun.visible = true;

    createParticles(
      0xffdd44,
      0.03,
      1000
    );

  }

  else if(weather.includes("Cloud")){

    renderer.setClearColor(0x64748b);

    createParticles(
      0xffffff,
      0.1,
      1500
    );

  }

  else if(weather.includes("Rain")){

    renderer.setClearColor(0x1e293b);

    createParticles(
      0x66ccff,
      0.04,
      6000
    );

  }

  else if(weather.includes("Thunder")){

    renderer.setClearColor(0x020617);

    createParticles(
      0x66ccff,
      0.04,
      7000
    );

    flashLightning();

  }

  else if(weather.includes("Snow")){

    renderer.setClearColor(0xdbeafe);

    createParticles(
      0xffffff,
      0.08,
      5000
    );

  }

  else{

    renderer.setClearColor(0x111827);

  }

}


// LIGHTNING
function flashLightning(){

  const flash =
    new THREE.PointLight(
      0xffffff,
      20,
      100
    );

  flash.position.set(0,5,0);

  scene.add(flash);

  setTimeout(()=>{
    scene.remove(flash);
  },150);

}


// ANIMATION
function animate(){

  requestAnimationFrame(animate);

  platform.rotation.y += 0.002;

  sun.rotation.y += 0.01;

  if(weatherParticles){

    weatherParticles.rotation.y += 0.001;

  }

  renderer.render(scene,camera);

}

animate();


// RESPONSIVE
window.addEventListener("resize",()=>{

  camera.aspect =
    window.innerWidth/window.innerHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );

});


// DEFAULT
getWeather("Delhi");