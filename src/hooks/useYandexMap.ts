import { useEffect, useState, useRef } from 'react';

// Типы для Яндекс.Карт
declare global {
  interface Window {
    ymaps: any;
  }
}

// Конфигурация API ключа
// Оставьте пустым для работы без ключа (с ограничениями)
// или добавьте свой ключ с https://developer.tech.yandex.ru/
const YANDEX_MAP_API_KEY = '';

/**
 * Хук для инициализации Яндекс.Карт
 */
export function useYandexMap() {
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scriptLoadedRef = useRef(false);

  useEffect(() => {
    // Проверяем, не загружен ли уже скрипт
    if (window.ymaps) {
      setIsLoaded(true);
      return;
    }

    // Избегаем повторной загрузки скрипта
    if (scriptLoadedRef.current) {
      return;
    }

    scriptLoadedRef.current = true;

    // Загружаем скрипт Яндекс.Карт
    const script = document.createElement('script');

    // Формируем URL с ключом или без него
    const apiUrl = YANDEX_MAP_API_KEY
      ? `https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=${YANDEX_MAP_API_KEY}`
      : 'https://api-maps.yandex.ru/2.1/?lang=ru_RU';

    script.src = apiUrl;
    script.async = true;

    script.onload = () => {
      if (window.ymaps) {
        window.ymaps.ready(() => {
          setIsLoaded(true);
        });
      }
    };

    script.onerror = () => {
      setError('Не удалось загрузить Яндекс.Карты');
      scriptLoadedRef.current = false;
    };

    document.head.appendChild(script);

    return () => {
      // Cleanup при необходимости
    };
  }, []);

  return { isLoaded, error };
}
