import { useState } from 'react';
import { Header } from './components/Header';
import { StartPointForm } from './components/StartPointForm';
import { AddressForm } from './components/AddressForm';
import { AddressList } from './components/AddressList';
import { YandexRouteMap } from './components/YandexRouteMap';
import { RouteStats } from './components/RouteStats';
import { ApiKeyInfo } from './components/ApiKeyInfo';
import { UserGuide } from './components/UserGuide';
import { useAddresses } from './hooks/useAddresses';
import { useStartPoint } from './hooks/useStartPoint';
import { useRouteOptimization } from './hooks/useRouteOptimization';
import { Zap, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';

export default function App() {
  const {
    addresses,
    isLoading,
    error,
    addAddress,
    removeAddress,
    updateAddresses,
    clearAddresses,
  } = useAddresses();

  const {
    startPoint,
    isLoading: isStartPointLoading,
    error: startPointError,
    setStartPointByAddress,
    setStartPointByCurrentLocation,
    clearStartPoint,
  } = useStartPoint();

  const { optimizedRoute, isOptimizing, optimize, resetOptimization } = useRouteOptimization();

  const [isOptimized, setIsOptimized] = useState(false);
  const [showGuide, setShowGuide] = useState(true);

  const handleOptimize = async () => {
    const result = await optimize(addresses, startPoint || undefined);
    if (result) {
      updateAddresses(result.addresses);
      setIsOptimized(true);
    }
  };

  const handleReset = () => {
    resetOptimization();
    setIsOptimized(false);
    // Сбрасываем order у всех адресов
    const resetAddresses = addresses.map(addr => ({ ...addr, order: undefined }));
    updateAddresses(resetAddresses);
  };

  const displayAddresses = isOptimized && optimizedRoute 
    ? optimizedRoute.addresses 
    : addresses;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Информационный блок */}
        <div className="mb-6 space-y-4">
          <ApiKeyInfo />
          
          {/* Сворачиваемое руководство */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setShowGuide(!showGuide)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-purple-100 transition"
            >
              <span className="font-medium text-purple-900">
                📖 Руководство пользователя
              </span>
              {showGuide ? (
                <ChevronUp className="w-5 h-5 text-purple-600" />
              ) : (
                <ChevronDown className="w-5 h-5 text-purple-600" />
              )}
            </button>
            {showGuide && (
              <div className="px-4 pb-4">
                <UserGuide />
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Левая колонка */}
          <div className="space-y-6">
            <StartPointForm
              startPoint={startPoint}
              onSetStartPoint={setStartPointByAddress}
              onUseCurrentLocation={setStartPointByCurrentLocation}
              onClearStartPoint={clearStartPoint}
              isLoading={isStartPointLoading}
              error={startPointError}
            />

            <AddressForm 
              onAddAddress={addAddress} 
              isLoading={isLoading} 
              error={error}
            />

            <AddressList
              addresses={displayAddresses}
              onRemoveAddress={removeAddress}
              onClearAll={clearAddresses}
            />

            {addresses.length >= 1 && (
              <div className="flex gap-3">
                {!isOptimized ? (
                  <button
                    onClick={handleOptimize}
                    disabled={isOptimizing}
                    className="flex-1 bg-gradient-to-r from-green-600 to-green-700 text-white py-4 px-6 rounded-lg hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition flex items-center justify-center gap-2 font-semibold shadow-lg"
                  >
                    {isOptimizing ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Оптимизация...
                      </>
                    ) : (
                      <>
                        <Zap className="w-5 h-5" />
                        Оптимизировать маршрут
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleReset}
                    className="flex-1 bg-gradient-to-r from-orange-600 to-orange-700 text-white py-4 px-6 rounded-lg hover:from-orange-700 hover:to-orange-800 transition flex items-center justify-center gap-2 font-semibold shadow-lg"
                  >
                    <RefreshCw className="w-5 h-5" />
                    Сбросить оптимизацию
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Правая колонка */}
          <div className="space-y-6">
            {optimizedRoute && isOptimized && (
              <RouteStats route={optimizedRoute} />
            )}
            
            <YandexRouteMap 
              addresses={displayAddresses}
              startPoint={startPoint}
              optimized={isOptimized}
            />
          </div>
        </div>
      </main>
    </div>
  );
}