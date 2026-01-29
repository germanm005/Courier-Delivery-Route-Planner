import { OptimizedRoute } from '../types';
import { Clock, TrendingUp, MapPin } from 'lucide-react';

interface RouteStatsProps {
  route: OptimizedRoute | null;
}

export function RouteStats({ route }: RouteStatsProps) {
  if (!route || route.addresses.length === 0) {
    return null;
  }

  const hours = Math.floor(route.estimatedTime / 60);
  const minutes = route.estimatedTime % 60;

  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg shadow-lg p-6 text-white">
      <h3 className="text-lg font-semibold mb-4">Статистика маршрута</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5" />
            <span className="text-sm opacity-90">Точек доставки</span>
          </div>
          <p className="text-3xl font-bold">{route.addresses.length}</p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-5 h-5" />
            <span className="text-sm opacity-90">Общее расстояние</span>
          </div>
          <p className="text-3xl font-bold">{route.totalDistance} <span className="text-lg">км</span></p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-5 h-5" />
            <span className="text-sm opacity-90">Время в пути</span>
          </div>
          <p className="text-3xl font-bold">
            {hours > 0 && `${hours}ч `}
            {minutes}м
          </p>
        </div>
      </div>

      <div className="mt-4 p-3 bg-white/10 backdrop-blur-sm rounded-lg">
        <p className="text-sm">
          {route.startPoint && (
            <>
              🏢 <strong>Старт:</strong> {route.startPoint.address}<br />
            </>
          )}
          ✅ Маршрут оптимизирован по принципу ближайшего соседа. 
          Адреса упорядочены от ближайшего к самому дальнему.
        </p>
      </div>
    </div>
  );
}