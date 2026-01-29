/**
 * Типы данных для приложения курьера
 */

export interface Address {
  id: string;
  address: string;
  coordinates?: Coordinates;
  order?: number;
  isStartPoint?: boolean; // Флаг стартовой точки
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface OptimizedRoute {
  addresses: Address[];
  totalDistance: number;
  estimatedTime: number;
  startPoint?: Address; // Стартовая точка маршрута
}

export interface RouteSegment {
  from: Address;
  to: Address;
  distance: number;
}