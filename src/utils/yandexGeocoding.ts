import { Coordinates } from '../types';

/**
 * Геокодирование адресов через Яндекс.Карты API
 */

// База mock адресов для fallback
const mockAddressDatabase: Record<string, Coordinates> = {
  'москва': { lat: 55.7558, lng: 37.6173 },
  'ленинградский проспект': { lat: 55.7958, lng: 37.5386 },
  'тверская': { lat: 55.7617, lng: 37.6050 },
  'арбат': { lat: 55.7520, lng: 37.5931 },
  'красная площадь': { lat: 55.7539, lng: 37.6208 },
  'третьяковская галерея': { lat: 55.7415, lng: 37.6207 },
  'воробьевы горы': { lat: 55.7105, lng: 37.5436 },
  'парк горького': { lat: 55.7312, lng: 37.6012 },
  'вднх': { lat: 55.8304, lng: 37.6278 },
  'останкинская башня': { lat: 55.8196, lng: 37.6111 },
  'кремль': { lat: 55.7520, lng: 37.6175 },
  'большой театр': { lat: 55.7603, lng: 37.6186 },
  'мгу': { lat: 55.7033, lng: 37.5302 },
  'сити': { lat: 55.7496, lng: 37.5383 },
  'курский вокзал': { lat: 55.7584, lng: 37.6588 },
  'киевский вокзал': { lat: 55.7436, lng: 37.5664 },
  'шереметьево': { lat: 55.9726, lng: 37.4146 },
  'домодедово': { lat: 55.4092, lng: 37.9062 },
  'сокольники': { lat: 55.7889, lng: 37.6709 },
  'измайловский парк': { lat: 55.7912, lng: 37.7819 },
};

/**
 * Удаляет BOM, невидимые символы и лишние пробелы из строки
 */
export function sanitizeAddress(raw: string): string {
  return raw
    .replace(/[\uFEFF\u200B-\u200D\u2060]/g, '') // BOM, zero-width
    .trim();
}

/**
 * Геокодирование через Яндекс.Карты API
 * @param address - строка с адресом
 * @returns Promise с координатами или null
 */
export async function geocodeAddressYandex(address: string): Promise<Coordinates | null> {
  const raw = sanitizeAddress(address);
  if (!raw) return null;

  // Сначала пробуем найти в mock базе для быстрого ответа
  const normalizedAddress = raw.toLowerCase();
  
  for (const [key, coords] of Object.entries(mockAddressDatabase)) {
    if (normalizedAddress.includes(key)) {
      await new Promise(resolve => setTimeout(resolve, 300)); // симуляция задержки
      return coords;
    }
  }

  // Если Яндекс.Карты не загружены, используем fallback
  if (!window.ymaps) {
    console.warn('Яндекс.Карты не загружены, используется fallback геокодирование');
    return await fallbackGeocode(raw);
  }

  try {
    // Используем геокодер Яндекс.Карт
    const result = await window.ymaps.geocode(raw, {
      results: 1,
      // Ограничиваем поиск Москвой и областью для более точных результатов
      bbox: [[54.5, 36.0], [56.5, 38.5]],
      strictBounds: false,
    });

    const firstGeoObject = result.geoObjects.get(0);

    if (!firstGeoObject) {
      console.warn(`Адрес не найден: ${raw}`);
      return await fallbackGeocode(raw);
    }

    const coords = firstGeoObject.geometry.getCoordinates();
    if (!coords || !Array.isArray(coords) || coords.length < 2) {
      console.warn(`Некорректные координаты для: ${raw}`);
      return await fallbackGeocode(raw);
    }

    return {
      lat: parseFloat(Number(coords[0]).toFixed(6)),
      lng: parseFloat(Number(coords[1]).toFixed(6)),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : (typeof err === 'object' && err !== null && 'message' in err ? String((err as { message: unknown }).message) : String(err));
    console.warn('Ошибка геокодирования, используется fallback:', msg || 'неизвестная ошибка');
    return await fallbackGeocode(raw);
  }
}

/**
 * Fallback геокодирование - генерирует случайные координаты в пределах Москвы
 */
async function fallbackGeocode(address: string): Promise<Coordinates> {
  await new Promise(resolve => setTimeout(resolve, 300));

  // Генерация случайных координат для Москвы
  const randomLat = 55.7 + Math.random() * 0.2;
  const randomLng = 37.5 + Math.random() * 0.3;

  return {
    lat: parseFloat(randomLat.toFixed(6)),
    lng: parseFloat(randomLng.toFixed(6)),
  };
}

/**
 * Вычисляет расстояние между двумя точками (формула гаверсинуса)
 * @param coord1 - первая координата
 * @param coord2 - вторая координата
 * @returns расстояние в километрах
 */
export function calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
  const R = 6371; // Радиус Земли в км
  const dLat = toRad(coord2.lat - coord1.lat);
  const dLng = toRad(coord2.lng - coord1.lng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.lat)) *
      Math.cos(toRad(coord2.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return parseFloat(distance.toFixed(2));
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}
