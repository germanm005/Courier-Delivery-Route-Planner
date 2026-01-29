import { useState } from 'react';
import { MapPin, Loader2, Locate, X } from 'lucide-react';
import { Address } from '../types';

interface StartPointFormProps {
  startPoint: Address | null;
  onSetStartPoint: (address: string) => Promise<boolean>;
  onUseCurrentLocation: () => Promise<boolean>;
  onClearStartPoint: () => void;
  isLoading: boolean;
  error: string | null;
}

export function StartPointForm({ 
  startPoint, 
  onSetStartPoint, 
  onUseCurrentLocation,
  onClearStartPoint,
  isLoading, 
  error 
}: StartPointFormProps) {
  const [input, setInput] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const success = await onSetStartPoint(input);
    if (success) {
      setInput('');
    }
  };

  const handleCurrentLocation = async () => {
    await onUseCurrentLocation();
  };

  const handleEdit = () => {
    if (startPoint) {
      setInput(startPoint.address);
      onClearStartPoint();
    }
  };

  const handleClear = () => {
    onClearStartPoint();
    setInput('');
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="bg-green-100 p-2 rounded-lg">
          <MapPin className="w-5 h-5 text-green-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Точка отправления</h2>
      </div>

      {startPoint ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="text-sm text-green-700 font-medium mb-1">База/склад:</p>
              <p className="text-gray-900 font-semibold">{startPoint.address}</p>
              {startPoint.coordinates && (
                <p className="text-xs text-gray-500 mt-1">
                  {startPoint.coordinates.lat.toFixed(6)}, {startPoint.coordinates.lng.toFixed(6)}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 ml-2">
              <button
                type="button"
                onClick={handleEdit}
                className="text-sm text-green-600 hover:text-green-700 underline"
              >
                Изменить
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                title="Сбросить"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-600 mb-4">
            Укажите адрес базы/склада, откуда вы начнете маршрут
          </p>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Например: Москва, ул. Ленина, 1"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition font-medium"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  'Установить'
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleCurrentLocation}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition font-medium"
            >
              <Locate className="w-5 h-5" />
              Использовать мое местоположение
            </button>
          </form>
        </>
      )}

      {error && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}
    </div>
  );
}
