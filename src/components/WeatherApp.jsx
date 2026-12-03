import { useEffect, useState } from 'react';
import '../styles/WeatherApp.css'
import Spinner from './MiniComponents/Spinner'

function WeatherApp() {

  const [currDate, setCurrDate] = useState("")
  const [search, setSearch] = useState("")
  const [weatherData, setWeatherData] = useState({}) //🔖📗 if dont write anything in state till then init undefined datatype in the value.

  const [loading, setLoading] = useState(false)       //! API EdgeCase 1st: Loading handling 
  const [error, setError] = useState("")           //! API EdgeCase 2nd: Error handling
  Object.keys(weatherData).length > 0                 //! API EdgeCase 3rd: Empty Data handling  

  const [errorToast, setErrorToast] = useState("");


  // =================== 1. getting Current Weather Date ===================
  const getDate = () => {
    const d = new Date()
    // console.log(d);

    const formatter = new Intl.DateTimeFormat("en-gb", {
      day: "numeric",
      month: "long",
      year: "numeric",
      weekday: "short"
    })
    const nowD = formatter.format(d)
    // console.log(nowD);

    setCurrDate(nowD);
  }

  // =================== 2. getting user input/Search Data ===================

  // ---- get user data ---- 
  const handleSearch = (e) => {
    console.log(e.target.value);
    setSearch(e.target.value)
  }

  // ---- submit user data ---- 
  const handleForm = (e) => {
    e.preventDefault();
    console.log("Search place:", search);

    getWeatherData(search);

    setSearch("") //🔖📗L4 use here bcz after search the input should be empty. usimg value attribute
  }

  // =================== 3. getting Current Weather Data ===================

  const getWeatherData = async (searchCity) => {
    try {
      setLoading(true);
      setError("")
      setErrorToast("");

      const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${searchCity}&appid=ee721b7475d906423f58c97281e7b3ea&units=metric`)
      const data = await response.json();
      console.log("DATA WE GOTTTTTTT", data); // object we got
   

      // 📗🔖 Handle 404 Error separately
      if (response.status === 404) {
        setErrorToast("Please Enter the correct place."); //📗🔖L: in codition filled string is true concider and "" empty false so  
        return; // stop/terminate function in which it is define. now getWeatherData will stop.
      }

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status} means ${response.statusText}`);
      }

      // console.log(data.sys.country);
      // getContryFullName(data.sys.country)

      // setLoading(false); //📗🔖 no need to write multiple time in try and catch just finally block we used and in that add setLoadinf(false) just one time.

      setWeatherData(data); //Step 1. we store API data in state

    } catch (error) {
      console.log("🔴error has been come", error);

      // setLoading(false); //📗🔖 no need to write multiple time in try and catch just finally block we used and in that add setLoadinf(false) just one time.

      // setError(true); 
      // --- OR ---- 
      setError(`${error}`);

    } finally {
      setLoading(false);
    }
  };

  // =================== 4. getting Countries Full Name ===================
  const getContryFullName = (countryShortName) => {
    console.log("countryShortName is", countryShortName);

    const regionName = new Intl.DisplayNames("en", {
      type: "region",
      // type: "language", like "hi", "en-gb" etc.
      // type: "currency", like "INR", "USD", "EUR"
    });

    const nowCountryName = regionName.of(countryShortName)

    console.log("nowCountryName is", nowCountryName);

    return nowCountryName;
  }

  // =================== Object Mapping : Display Dynamically Images ===================
  const weatherIconsImages = {
    Clear: "./images/clear.png",
    Clouds: "./images/clouds.png",
    Rain: "./images/rain.png",
    Snow: "./images/snow.png",
    Smoke: "./images/smoke.png",
    Haze: "./images/haze.png",
    Mist: "./images/mist.png",
    Tornado: "./images/tornado.png",
  };


  useEffect(() => {
    getDate();
    getWeatherData("Delhi")
  }, [])


  return (
    <div className='super-container'>
      <div className="container border">
        {loading ? (
          <h1>
            <Spinner />
          </h1>
        ) : error ? (
          <h1 className='error-message'>
            {error}
          </h1>
        ) : Object.keys(weatherData).length <= 0 ? (
          <h1>
            Empty Data: There is no data.
          </h1>
        ) : (
          <div>
            {errorToast ? (
              <div className="errorToast-message-container">
                <div>
                  <strong>City not found!</strong>
                  <p>{errorToast}</p>
                </div>

                <button
                  type="button"
                  onClick={() => setErrorToast("")}
                >
                  &times;
                </button>
              </div>
            ) : (
              <main className="container-main border">
                <section className="current-date border">
                  {/* Mon, 30 Nov 2026 */}
                  <time>{currDate}</time>
                </section>

                <section className="weather-place border">
                  {/* <h1>Delhi, India</h1> */}
                  <h1>{weatherData.name}, {getContryFullName(weatherData.sys.country)}</h1>
                </section>

                <section className="weather-status border">
                  <picture className='weather-status-img-container'>
                    <img
                      // src="./images/clear.png"
                      src={weatherIconsImages[weatherData.weather[0].main]} //📗🔖 Object Mapping
                      alt="weather-status-iconImg"
                      className='weather-status-iconImg border'
                    />
                  </picture>
                  <p className='weather-status-name-container border'>
                    {/* Clear */}
                    {weatherData.weather[0].main}
                  </p>
                </section>

                <section className="weather-temp border">
                  <h2 className="weather-temp-main">
                    {/* 25°c */}
                    {`${Math.round(weatherData.main.temp)}°c`}
                  </h2>

                  <div className="weather-temp-highLow border">
                    <span>
                      {/* H:25°c */}
                      {`H:${Math.ceil(weatherData.main.temp_max)}°c`}
                    </span>
                    <span>
                      {/* L:20°c */}
                      {`L:${Math.floor(weatherData.main.temp_min)}°c`}
                    </span>
                  </div>
                </section>
              </main>
            )}

            <form
              className='weather-form border'
              onSubmit={handleForm}
            >
              <input
                type="text"
                name="search-place"
                placeholder='Search City'
                onChange={handleSearch}
                value={search} //🔖📗L4 : after search the input should be empty. for this purpose we use value attribute.
                required // 🔖📗L3 : required attribute is a built-in HTML validation feature. required stops a <form> from submitting if the <input> field is completely empty. and show yellow alert pop too.
              />
              <button>Search</button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}

export default WeatherApp;