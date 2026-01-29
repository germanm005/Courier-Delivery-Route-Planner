import { useState, FormEvent } from 'react';
import { MapPin, Plus, Loader2 } from 'lucide-react';

interface AddressFormProps {
  onAddAddress: (address: string) => Promise<boolean>;
  isLoading: boolean;
  error: string | null;
}

export function AddressForm({ onAddAddress, isLoading, error }: AddressFormProps) {
  const [inputValue, setInputValue] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim()) return;

    const success = await onAddAddress(inputValue);
    
    if (success) {
      setInputValue('');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <div className="bg-blue-100 p-2 rounded-lg">
          <MapPin className="w-5 h-5 text-blue-600" />
        </div>
        <h2 className="text-xl font-semibold text-gray-900">Адреса доставки</h2>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Добавьте все точки доставки для построения оптимального маршрута
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Введите адрес (например: Тверская улица, 1)"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            disabled={isLoading}
          />
          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading || !inputValue.trim()}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 font-medium"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Добавление...
            </>
          ) : (
            <>
              <Plus className="w-5 h-5" />
              Добавить адрес
            </>
          )}
        </button>
      </form>

      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          💡 <strong>Совет:</strong> Добавьте все адреса доставки, затем нажмите "Оптимизировать маршрут" 
          для автоматического построения оптимального пути.
        </p>
      </div>
    </div>
  );
}
