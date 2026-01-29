import { useState, useCallback } from 'react';
import { Address } from '../types';
import { geocodeAddressYandex, sanitizeAddress } from '../utils/yandexGeocoding';

/**
 * Хук для управления списком адресов доставки
 */
export function useAddresses() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Добавляет новый адрес в список
   */
  const addAddress = useCallback(async (addressString: string) => {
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

      const newAddress: Address = {
        id: `addr-${Date.now()}-${Math.random().toString(36).substring(2, 11)}`,
        address: cleaned,
        coordinates,
      };

      setAddresses(prev => [...prev, newAddress]);
      setIsLoading(false);
      return true;
    } catch (err) {
      setError('Ошибка при добавлении адреса');
      setIsLoading(false);
      return false;
    }
  }, []);

  /**
   * Удаляет адрес из списка
   */
  const removeAddress = useCallback((id: string) => {
    setAddresses(prev => prev.filter(addr => addr.id !== id));
  }, []);

  /**
   * Обновляет список адресов (используется после оптимизации)
   */
  const updateAddresses = useCallback((newAddresses: Address[]) => {
    setAddresses(newAddresses);
  }, []);

  /**
   * Очищает все адреса
   */
  const clearAddresses = useCallback(() => {
    setAddresses([]);
    setError(null);
  }, []);

  return {
    addresses,
    isLoading,
    error,
    addAddress,
    removeAddress,
    updateAddresses,
    clearAddresses,
  };
}