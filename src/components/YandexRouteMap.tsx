import { useEffect, useRef } from 'react';
import { Address } from '../types';
import { getMapCenter } from '../utils/routeOptimizer';
import { MapPin, Loader2 } from 'lucide-react';
import { useYandexMap } from '../hooks/useYandexMap';

interface YandexRouteMapProps {
  addresses: Address[];
  startPoint?: Address | null;
  optimized?: boolean;
}

export function YandexRouteMap({ addresses, startPoint, optimized = false }: YandexRouteMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const { isLoaded, error } = useYandexMap();

  const center = getMapCenter(startPoint ? [startPoint, ...addresses] : addresses);
  const validAddresses = addresses.filter(addr => addr.coordinates);

  useEffect(() => {
    if (!isLoaded || !mapRef.current || !window.ymaps) return;

    // Удаляем предыдущую карту, если она есть
    if (mapInstanceRef.current) {
      mapInstanceRef.current.destroy();
      mapInstanceRef.current = null;
    }

    // Создаем карту
    const map = new window.ymaps.Map(mapRef.current, {
      center: [center.lat, center.lng],
      zoom: validAddresses.length === 0 ? 10 : 11,
      controls: ['zoomControl', 'typeSelector', 'fullscreenControl'],
    });

    mapInstanceRef.current = map;

    // Добавляем стартовую точку, если есть
    if (startPoint && startPoint.coordinates) {
      const startPlacemark = new window.ymaps.Placemark(
        [startPoint.coordinates.lat, startPoint.coordinates.lng],
        {
          balloonContent: `
            <div style="padding: 8px;">
              <strong>🏢 Точка отправления</strong><br/>
              ${startPoint.address}<br/>
              <small style="color: #666;">
                ${startPoint.coordinates.lat.toFixed(6)}, ${startPoint.coordinates.lng.toFixed(6)}
              </small>
            </div>
          `,
          iconContent: '🏢',
        },
        {
          preset: 'islands#greenStretchyIcon',
          iconColor: '#059669',
        }
      );

      map.geoObjects.add(startPlacemark);
    }

    // Если нет адресов, просто показываем карту
    if (validAddresses.length === 0) {
      return;
    }

    // Добавляем маркеры адресов доставки
    validAddresses.forEach((address, index) => {
      const isFirst = optimized && index === 0;
      const isLast = optimized && index === validAddresses.length - 1;

      let iconColor = '#3b82f6'; // синий
      let iconContent = String(address.order || index + 1);

      if (isFirst && !startPoint) {
        iconColor = '#10b981'; // зеленый (если нет стартовой точки)
      } else if (isLast) {
        iconColor = '#ef4444'; // красный
      }

      const placemark = new window.ymaps.Placemark(
        [address.coordinates!.lat, address.coordinates!.lng],
        {
          balloonContent: `
            <div style="padding: 8px;">
              <strong>Точка ${address.order || index + 1}</strong><br/>
              ${address.address}<br/>
              <small style="color: #666;">
                ${address.coordinates!.lat.toFixed(6)}, ${address.coordinates!.lng.toFixed(6)}
              </small>
            </div>
          `,
          iconContent: iconContent,
        },
        {
          preset: 'islands#blueStretchyIcon',
          iconColor: iconColor,
        }
      );

      map.geoObjects.add(placemark);
    });

    // Добавляем линии маршрута, если оптимизирован
    if (optimized && validAddresses.length > 0) {
      const coordinates = [];
      
      // Добавляем стартовую точку, если есть
      if (startPoint && startPoint.coordinates) {
        coordinates.push([startPoint.coordinates.lat, startPoint.coordinates.lng]);
      }
      
      // Добавляем все адреса доставки
      validAddresses.forEach(addr => {
        coordinates.push([addr.coordinates!.lat, addr.coordinates!.lng]);
      });

      const polyline = new window.ymaps.Polyline(
        coordinates,
        {
          balloonContent: 'Оптимизированный маршрут',
        },
        {
          strokeColor: '#3b82f6',
          strokeWidth: 4,
          strokeOpacity: 0.7,
        }
      );

      map.geoObjects.add(polyline);

      // Автоматически подстраиваем границы карты под все точки
      map.setBounds(map.geoObjects.getBounds(), {
        checkZoomRange: true,
        zoomMargin: 50,
      });
    } else if (validAddresses.length > 1) {
      // Если не оптимизирован, просто центрируем по всем точкам
      map.setBounds(map.geoObjects.getBounds(), {
        checkZoomRange: true,
        zoomMargin: 50,
      });
    }

    // Cleanup
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
        mapInstanceRef.current = null;
      }
    };
  }, [isLoaded, validAddresses, optimized, center, startPoint]);

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="bg-red-50 rounded-lg p-12">
          <p className="text-red-600 font-medium">{error}</p>
          <p className="text-sm text-red-500 mt-2">
            Проверьте подключение к интернету и API ключ Яндекс.Карт
          </p>
        </div>
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8">
        <div className="bg-gray-100 rounded-lg p-12 text-center">
          <Loader2 className="w-12 h-12 text-blue-500 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Загрузка Яндекс.Карт...</p>
        </div>
      </div>
    );
  }

  if (validAddresses.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 border-b border-gray-200">
          <p className="text-sm text-gray-600 text-center">
            Добавьте адреса для отображения на карте
          </p>
        </div>
        <div ref={mapRef} style={{ width: '100%', height: '500px' }}></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900">
              {optimized ? 'Оптимизированный маршрут' : 'Карта доставки'}
            </h3>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-gray-600">Старт</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-gray-600">Точки</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span className="text-gray-600">Финиш</span>
            </div>
          </div>
        </div>
      </div>
      <div ref={mapRef} style={{ width: '100%', height: '500px' }}></div>
    </div>
  );
}