import { Info, MapPin, Navigation, Zap } from 'lucide-react';

export function UserGuide() {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <Info className="w-5 h-5 text-purple-600" />
        <h3 className="font-semibold text-gray-900">Как пользоваться</h3>
      </div>

      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <MapPin className="w-4 h-4 text-green-600" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-1">1. Укажите точку отправления</h4>
            <p className="text-sm text-gray-600">
              Введите адрес базы/склада или используйте ваше текущее местоположение
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <Navigation className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-1">2. Добавьте адреса доставки</h4>
            <p className="text-sm text-gray-600">
              Введите все адреса клиентов, каждый адрес будет отображен на карте
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="flex-shrink-0 w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
            <Zap className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900 mb-1">3. Оптимизируйте маршрут</h4>
            <p className="text-sm text-gray-600">
              Нажмите кнопку оптимизации — система построит оптимальный маршрут от базы
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
