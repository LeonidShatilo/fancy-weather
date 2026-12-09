/* eslint-disable */
import { allData } from './data.js';

export let map;
export let marker;

export function changeLanguageOfMap() {
  const layers = map?.getStyle()?.layers;

  if (!layers) {
    return;
  }

  const BE = 'be';
  const RU = 'ru';
  const LANG = allData.currentLanguage === BE ? RU : allData.currentLanguage;

  return new Promise((resolve) => {
    layers.map((each) => {
      if (
        each.hasOwnProperty('layout') &&
        each.layout.hasOwnProperty('text-field')
      ) {
        if (!each.id.includes('road')) {
          map.setLayoutProperty(each.id, 'text-field', ['get', `name_${LANG}`]);
        }
      }
    });

    setTimeout(() => {
      resolve();
    }, 0);
  });
}

export function setMap(lat, lng) {
  const token = process.env.MAPBOX_ACCESS_TOKEN;

  if (!token) {
    return;
  }

  return new Promise((resolve) => {
    mapboxgl.accessToken = token;

    map = new mapboxgl.Map({
      container: 'map',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [lng, lat],
      zoom: 11,
    });

    marker = new mapboxgl.Marker().setLngLat([lng, lat]).addTo(map);
    setTimeout(() => {
      resolve();
    }, 0);
  });
}

export function updateMap(lat, lng) {
  if (!map) {
    return setMap(lat, lng);
  }

  map.flyTo({
    center: [lng, lat],
    essential: true,
  });

  marker.remove();
  marker = new mapboxgl.Marker().setLngLat([lng, lat]).addTo(map);
}
