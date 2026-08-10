// ApplePlus v0.2.0
// WeatherKit response analyzer
// Read-only: does not modify Apple account, subscription or security state.

(() => {
  const TAG = "[ApplePlus]";

  function log(message, data) {
    try {
      if (data !== undefined) {
        console.log(TAG + " " + message + " " + JSON.stringify(data));
      } else {
        console.log(TAG + " " + message);
      }
    } catch (_) {
      console.log(TAG + " " + message);
    }
  }

  function safeJSON(text) {
    try {
      return JSON.parse(text);
    } catch (_) {
      return null;
    }
  }

  function pick(obj, path) {
    let value = obj;

    for (const key of path) {
      if (value == null) return undefined;
      value = value[key];
    }

    return value;
  }

  function summarizeCurrentWeather(weather) {
    if (!weather || typeof weather !== "object") return null;

    return {
      temperature:
        pick(weather, ["temperature", "value"]) ??
        pick(weather, ["temperature"]),

      apparentTemperature:
        pick(weather, ["apparentTemperature", "value"]) ??
        pick(weather, ["apparentTemperature"]),

      humidity: weather.humidity,
      cloudCover: weather.cloudCover,
      precipitationIntensity: weather.precipitationIntensity,

      condition:
        weather.condition ??
        weather.conditionCode,

      uvIndex:
        pick(weather, ["uvIndex", "value"]) ??
        weather.uvIndex,

      pressure:
        pick(weather, ["pressure", "value"]) ??
        weather.pressure,

      visibility:
        pick(weather, ["visibility", "value"]) ??
        weather.visibility,

      wind: weather.wind
        ? {
            speed:
              pick(weather, ["wind", "speed", "value"]) ??
              pick(weather, ["wind", "speed"]),

            direction:
              pick(weather, ["wind", "direction", "value"]) ??
              pick(weather, ["wind", "direction"]),

            gust:
              pick(weather, ["wind", "gust", "value"]) ??
              pick(weather, ["wind", "gust"])
          }
        : undefined,

      date: weather.date,
      isDaylight: weather.isDaylight,
      symbolName: weather.symbolName
    };
  }

  function analyze(body) {
    const data = safeJSON(body);

    if (!data) {
      log("response is not JSON");
      return;
    }

    const result = {
      topLevelKeys: Object.keys(data),
      datasets: [],
      metadata: data.metadata || null
    };

    const possibleDatasets = [
      "currentWeather",
      "forecastDaily",
      "forecastHourly",
      "forecastNextHour",
      "weatherAlerts",
      "airQuality",
      "dataNotice",
      "news",
      "historicalComparisons",
      "weatherChanges"
    ];

    for (const name of possibleDatasets) {
      if (data[name] !== undefined) {
        result.datasets.push(name);
      }
    }

    if (data.currentWeather) {
      result.currentWeather =
        summarizeCurrentWeather(data.currentWeather);
    }

    if (data.forecastDaily) {
      result.dailyForecast = {
        keys:
          typeof data.forecastDaily === "object"
            ? Object.keys(data.forecastDaily)
            : []
      };
    }

    if (data.forecastHourly) {
      result.hourlyForecast = {
        keys:
          typeof data.forecastHourly === "object"
            ? Object.keys(data.forecastHourly)
            : []
      };
    }

    if (data.forecastNextHour) {
      result.nextHourForecast = {
        keys:
          typeof data.forecastNextHour === "object"
            ? Object.keys(data.forecastNextHour)
            : []
      };
    }

    if (data.weatherAlerts) {
      result.weatherAlerts = {
        type: typeof data.weatherAlerts,
        count: Array.isArray(data.weatherAlerts)
          ? data.weatherAlerts.length
          : undefined
      };
    }

    log("WeatherKit analysis:", result);
  }

  try {
    if (typeof $response !== "undefined" && $response.body) {
      analyze($response.body);
    }
  } catch (error) {
    log("error:", String(error));
  }

  $done($response);
})();
