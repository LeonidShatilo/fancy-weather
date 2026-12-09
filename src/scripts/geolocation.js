import { allData } from './data.js';
import { getWeather } from './weather.js';
import { LANGUAGE } from './language.js';
import { showError } from './error.js';
import { updateBackground } from './header.js';
import { updateMap } from './map.js';
import { updateTime } from './utils.js';
import {
  getApproximateCoordinates,
  getCurrentCoordinates,
  requestGeocode,
} from './location-source.js';

const TITLE_LOCATION = document.querySelector('.title__location');
export const LATITUDE = document.querySelector('.latitude');
export const LONGITUDE = document.querySelector('.longitude');
export const TITLE_LATITUDE = document.querySelector('.title-latitude');
export const TITLE_LONGITUDE = document.querySelector('.title-longitude');

export function insertTextLocation(lat, lng) {
  LATITUDE.textContent = convertCoordinates(lat, 'latitude');
  LONGITUDE.textContent = convertCoordinates(lng, 'longitude');
}

export async function loadInitialCoordinates() {
  try {
    allData.coordinates = await getApproximateCoordinates(
      allData.currentLanguage
    );
  } catch (error) {
    showError(LANGUAGE.error.currentCoordinates[allData.currentLanguage]);
    console.error('Initial location lookup failed:', error);
  }
}

export async function getUserLocation() {
  try {
    allData.coordinates = await getCurrentCoordinates(allData.currentLanguage);
  } catch (error) {
    showError(LANGUAGE.error.currentCoordinates[allData.currentLanguage]);
    console.error('IP location fallback failed:', error);
    return;
  }

  const { lat, lng } = allData.coordinates;
  await updateMap(lat, lng);
  insertTextLocation(lat, lng);
  await getPlace(lat, lng);
  updateTime(allData.offset);
  await getWeather(lat, lng);
  updateBackground();
}

export function convertCoordinates(value, axis) {
  const tenths = Math.round(Math.abs(value) * 36000);
  const degrees = Math.floor(tenths / 36000);
  const minutes = String(Math.floor(tenths / 600) % 60).padStart(2, '0');
  const seconds = ((tenths % 600) / 10).toFixed(1).padStart(4, '0');
  const [positive, negative] = axis === 'latitude' ? ['N', 'S'] : ['E', 'W'];

  return `${degrees}°${minutes}'${seconds}"${value < 0 ? negative : positive}`;
}

export const getPlace = async (lat, lng) => {
  try {
    const data = await requestGeocode(
      `${lat}, ${lng}`,
      allData.currentLanguage
    );

    const { city, county, country, state } = data.results[0].components;
    const OFFSET = data.results[0].annotations.timezone.offset_sec;

    allData.city = city || county;
    allData.country = country;
    allData.state = state;
    allData.offset = OFFSET;

    if (city || county) {
      TITLE_LOCATION.textContent = `${allData.city}, ${allData.country}`;
    } else if (state) {
      TITLE_LOCATION.textContent = `${allData.state}, ${allData.country}`;
    } else {
      TITLE_LOCATION.textContent = `${allData.country}`;
    }

    return 'ok';
  } catch (error) {
    console.error('getPlace:', error);
  }
};

export const findCity = async (query) => {
  try {
    const data = await requestGeocode(query, allData.currentLanguage);

    const CITY = data.results[0].components.city;
    const COUNTY = data.results[0].components.county;
    const COUNTRY = data.results[0].components.country;
    const STATE = data.results[0].components.state;
    const OFFSET = data.results[0].annotations.timezone.offset_sec;
    const LAT = data.results[0].geometry.lat;
    const LNG = data.results[0].geometry.lng;

    if (CITY) {
      allData.city = CITY;
    } else {
      allData.city = COUNTY;
    }
    allData.country = COUNTRY;
    allData.state = STATE;
    allData.coordinates = { lat: LAT, lng: LNG };
    allData.offset = OFFSET;

    if (CITY || COUNTY) {
      TITLE_LOCATION.textContent = `${allData.city}, ${allData.country}`;
    } else if (STATE) {
      TITLE_LOCATION.textContent = `${allData.state}, ${allData.country}`;
    } else {
      TITLE_LOCATION.textContent = `${allData.country}`;
    }

    return data.total_results;
  } catch (error) {
    showError(LANGUAGE.error.query[allData.currentLanguage]);
    console.error('findCity:', error);
  }
};
