import { useState, useCallback } from 'react';
import { Address, OptimizedRoute } from '../types';
import { optimizeRoute } from '../utils/routeOptimizer';

/**
 * Хук для оптимизации маршрута доставки
 */
export function useRouteOptimization() {
  const [optimizedRoute, setOptimizedRoute] = useState<OptimizedRoute | null>(null);
  const [isOptimizing, setIsOptimizing] = useState(false);

  /**
   * Запускает оптимизацию маршрута
   */
  const optimize = useCallback(async (addresses: Address[], startPoint?: Address) => {
    if (addresses.length === 0) {
      setOptimizedRoute(null);
      return null;
    }

    setIsOptimizing(true);

    // Симулируем задержку для реалистичности
    await new Promise(resolve => setTimeout(resolve, 500));

    const result = optimizeRoute(addresses, startPoint);
    setOptimizedRoute(result);
    setIsOptimizing(false);

    return result;
  }, []);

  /**
   * Сбрасывает оптимизированный маршрут
   */
  const resetOptimization = useCallback(() => {
    setOptimizedRoute(null);
  }, []);

  return {
    optimizedRoute,
    isOptimizing,
    optimize,
    resetOptimization,
  };
}