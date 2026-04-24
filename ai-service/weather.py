import requests
import os
from dotenv import load_dotenv

# 👇 THIS LINE IS CRITICAL
load_dotenv()

API_KEY = os.getenv("OPENWEATHER_KEY")

def get_weather_info(city: str = None, lat: float = None, lon: float = None):
    print(f"DEBUG: Fetching weather for city={city}, lat={lat}, lon={lon}") 

    if not API_KEY:
        return {
            "summary": "Weather data unavailable (No API Key)",
            "temp": None,
            "rain_forecast": 0
        }

    try:
        if lat is not None and lon is not None:
            url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&units=metric&appid={API_KEY}"
        elif city:
            url = f"https://api.openweathermap.org/data/2.5/weather?q={city},IN&units=metric&appid={API_KEY}"
        else:
            raise Exception("No location provided")

        res = requests.get(url, timeout=5).json()
        
        if res.get("cod") != 200:
            print("WEATHER API ERROR:", res)
            raise Exception(res.get("message"))

        return {
            "summary": res["weather"][0]["description"],
            "temp": res["main"]["temp"],
            "rain_forecast": res.get("rain", {}).get("1h", 0) 
        }

    except Exception as e:
        print(f"WEATHER ERROR: {str(e)}")
        return {
            "summary": "Weather fetch failed",
            "temp": None,
            "rain_forecast": 0
        }
