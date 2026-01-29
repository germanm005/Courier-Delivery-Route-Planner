import { useState, useCallback } from 'react';
import { Address } from '../types';
import { geocodeAddressYandex, sanitizeAddress } from '../utils/yandexGeocoding';

/**
 * Хук для управления стартовой точкой маршрута
 */
export function useStartPoint() {
  const [startPoint, setStartPoint] = useState<Address | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Устанавливает стартовую точку по адресу
   */
  const setStartPointByAddress = useCallback(async (addressString: string) => {
    const cleaned = sanitizeAddress(addressString);
    if (!cleaned) {
      setError('Введите адрес');
      return false;
    }

    setIsLoading(true);
    setError(null);

    try {
      const coordinates = await geocodeAddressYandex(cleaned);

      if (!coordinates) {
        setError('Не удалось найти адрес');
        setIsLoading(false);
        return false;
      }

      const newStartPoint: Address = {
        id: 'start-point',
        address: cleaned,
        coordinates,
        isStartPoint: true,
      };

      setStartPoint(newStartPoint);
      setIsLoading(false);
      return true;
    } catch (err) {
      setError('Ошибка при установке стартовой точки');
      setIsLoading(false);
      return false;
    }
  }, []);

  /**
   * Устанавливает стартовую точку по текущему местоположению
   */
  const setStartPointByCurrentLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      setError('Геолокация не поддерживается вашим браузером');
      return false;
    }

    setIsLoading(true);
    setError(null);

    return new Promise<boolean>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;

          try {
            // Обратное геокодирование для получения адреса
            if (window.ymaps) {
              const result = await window.ymaps.geocode([latitude, longitude]);
              const firstGeoObject = result.geoObjects.get(0);
              const addressString = firstGeoObject 
                ? firstGeoObject.getAddressLine()
                : `Координаты: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

              const newStartPoint: Address = {
                id: 'start-point',
                address: addressString,
                coordinates: {
                  lat: parseFloat(latitude.toFixed(6)),
                  lng: parseFloat(longitude.toFixed(6)),
                },
                isStartPoint: true,
              };

              setStartPoint(newStartPoint);
              setIsLoading(false);
              resolve(true);
            } else {
              // Fallback если Яндекс.Карты не загружены
              const newStartPoint: Address = {
                id: 'start-point',
                address: `Моё местоположение: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
                coordinates: {
                  lat: parseFloat(latitude.toFixed(6)),
                  lng: parseFloat(longitude.toFixed(6)),
                },
                isStartPoint: true,
              };

              setStartPoint(newStartPoint);
              setIsLoading(false);
              resolve(true);
            }
          } catch (err) {
            setError('Ошибка при определении адреса');
            setIsLoading(false);
            resolve(false);
          }
        },
        (error) => {
          let errorMessage = 'Не удалось определить местоположение';
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Вы запретили доступ к местоположению';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Местоположение недоступно';
              break;
            case error.TIMEOUT:
              errorMessage = 'Превышено время ожидания';
              break;
          }

          setError(errorMessage);
          setIsLoading(false);
          resolve(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  }, []);

  /**
   * Очищает стартовую точку
   */
  const clearStartPoint = useCallback(() => {
    setStartPoint(null);
    setError(null);
  }, []);

  return {
    startPoint,
    isLoading,
    error,
    setStartPointByAddress,
    setStartPointByCurrentLocation,
    clearStartPoint,
  };
}
