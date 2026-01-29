import { Trash2, MapPin, Navigation } from 'lucide-react';
import { Address } from '../types';

interface AddressListProps {
  addresses: Address[];
  onRemoveAddress: (id: string) => void;
  onClearAll: () => void;
}

export function AddressList({ addresses, onRemoveAddress, onClearAll }: AddressListProps) {
  if (addresses.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <p className="text-gray-500">Адреса не добавлены</p>
        <p className="text-sm text-gray-400 mt-1">Начните добавлять адреса доставки</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Navigation className="w-5 h-5 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">
            Адреса доставки ({addresses.length})
          </h2>
        </div>
        {addresses.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-sm text-red-600 hover:text-red-700 font-medium transition"
          >
            Очистить все
          </button>
        )}
      </div>

      <div className="space-y-2 max-h-96 overflow-y-auto">
        {addresses.map((address, index) => (
          <div
            key={address.id}
            className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition group"
          >
            <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-semibold">
              {address.order || index + 1}
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-gray-900 font-medium">{address.address}</p>
              {address.coordinates && (
                <p className="text-xs text-gray-500 mt-1">
                  📍 {address.coordinates.lat.toFixed(4)}, {address.coordinates.lng.toFixed(4)}
                </p>
              )}
            </div>

            <button
              onClick={() => onRemoveAddress(address.id)}
              className="flex-shrink-0 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition opacity-0 group-hover:opacity-100"
              title="Удалить адрес"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
