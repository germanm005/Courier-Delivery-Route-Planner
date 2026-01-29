import { Address, OptimizedRoute, Coordinates } from '../types';
import { calculateDistance } from './yandexGeocoding';

/**
 * Оптимизирует маршрут доставки используя жадный алгоритм ближайшего соседа
 * Для production можно использовать более сложные алгоритмы (например, генетический)
 * или API оптимизации маршрутов (Google Maps Routes API, Mapbox Optimization API)
 */
export function optimizeRoute(
  addresses: Address[],
  startPointAddress?: Address
): OptimizedRoute {
  if (addresses.length === 0) {
    return {
      addresses: [],
      totalDistance: 0,
      estimatedTime: 0,
      startPoint: startPointAddress,
    };
  }

  // Фильтруем адреса с координатами
  const validAddresses = addresses.filter(addr => addr.coordinates);

  if (validAddresses.length === 0) {
    return {
      addresses,
      totalDistance: 0,
      estimatedTime: 0,
      startPoint: startPointAddress,
    };
  }

  if (validAddresses.length === 1) {
    return {
      addresses: validAddresses.map((addr, idx) => ({ ...addr, order: idx + 1 })),
      totalDistance: startPointAddress 
        ? calculateDistance(startPointAddress.coordinates!, validAddresses[0].coordinates!)
        : 0,
      estimatedTime: 10, // 10 минут на одну доставку
      startPoint: startPointAddress,
    };
  }

  // Жадный алгоритм ближайшего соседа
  const optimized: Address[] = [];
  const remaining = [...validAddresses];
  
  // Определяем стартовую точку
  let currentPoint = startPointAddress?.coordinates || validAddresses[0].coordinates!;
  let totalDistance = 0;

  // Строим маршрут, каждый раз выбирая ближайший адрес
  while (remaining.length > 0) {
    const nearest = findNearestAddress(currentPoint, remaining);
    optimized.push({ ...nearest.address, order: optimized.length + 1 });
    remaining.splice(nearest.index, 1);
    totalDistance += nearest.distance;
    currentPoint = nearest.address.coordinates!;
  }

  // Рассчитываем примерное время доставки
  // Средняя скорость курьера в городе: 20 км/ч
  // Плюс 10 минут на каждую точку доставки
  const travelTime = (totalDistance / 20) * 60; // минуты
  const deliveryTime = optimized.length * 10; // 10 минут на доставку
  const estimatedTime = Math.ceil(travelTime + deliveryTime);

  return {
    addresses: optimized,
    totalDistance: parseFloat(totalDistance.toFixed(2)),
    estimatedTime,
    startPoint: startPointAddress,
  };
}

/**
 * Находит ближайший адрес к текущей точке
 */
function findNearestAddress(
  currentPoint: Coordinates,
  addresses: Address[]
): { address: Address; distance: number; index: number } {
  let minDistance = Infinity;
  let nearestIndex = 0;

  addresses.forEach((addr, index) => {
    if (addr.coordinates) {
      const distance = calculateDistance(currentPoint, addr.coordinates);
      if (distance < minDistance) {
        minDistance = distance;
        nearestIndex = index;
      }
    }
  });

  return {
    address: addresses[nearestIndex],
    distance: minDistance,
    index: nearestIndex,
  };
}

/**
 * Получает центр карты на основе всех адресов
 */
export function getMapCenter(addresses: Address[]): Coordinates {
  const validAddresses = addresses.filter(addr => addr.coordinates);

  if (validAddresses.length === 0) {
    // Центр Москвы по умолчанию
    return { lat: 55.7558, lng: 37.6173 };
  }

  const sum = validAddresses.reduce(
    (acc, addr) => ({
      lat: acc.lat + addr.coordinates!.lat,
      lng: acc.lng + addr.coordinates!.lng,
    }),
    { lat: 0, lng: 0 }
  );

  return {
    lat: sum.lat / validAddresses.length,
    lng: sum.lng / validAddresses.length,
  };
}