import axios from 'axios';

import {
  IPINFO_API_ROUTE,
  OPENCAGEDATA_API_ROUTE,
} from '../constants/index.js';

const LOOKUP_TIMEOUT = 5000;

export async function requestGeocode(query, language) {
  const { data } = await axios.get(OPENCAGEDATA_API_ROUTE, {
    params: { q: query, language },
    timeout: LOOKUP_TIMEOUT,
  });

  return data;
}

function validCoordinates(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  );
}

export async function getApproximateCoordinates(language) {
  const { data } = await axios.get(IPINFO_API_ROUTE, {
    timeout: LOOKUP_TIMEOUT,
  });
  const { city, loc } = data ?? {};
  const parts =
    typeof loc === 'string' ? loc.split(',').map((part) => part.trim()) : [];

  if (parts.length === 2 && parts.every(Boolean)) {
    const [lat, lng] = parts.map(Number);

    if (validCoordinates(lat, lng)) {
      return { lat, lng };
    }
  }

  if (city) {
    const { results } = await requestGeocode(city, language);
    const { lat, lng } = results?.[0]?.geometry ?? {};

    if (validCoordinates(lat, lng)) {
      return { lat, lng };
    }
  }

  throw new Error('IP lookup did not return usable coordinates');
}

export async function getCurrentCoordinates(language) {
  try {
    const { coords } = await new Promise((resolve, reject) => {
      const geolocation = navigator.geolocation;

      if (!geolocation) {
        reject(new Error('Browser geolocation is unavailable'));
        return;
      }

      geolocation.getCurrentPosition(resolve, reject, {
        timeout: LOOKUP_TIMEOUT,
        maximumAge: 60000,
      });
    });
    const { latitude: lat, longitude: lng } = coords;

    if (validCoordinates(lat, lng)) {
      return { lat, lng };
    }
  } catch (error) {
    console.warn('Browser geolocation failed:', error.code ?? error.message);
  }

  return getApproximateCoordinates(language);
}
