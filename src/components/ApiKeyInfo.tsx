import { Info } from 'lucide-react';

export function ApiKeyInfo() {
  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div className="flex gap-3">
        <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <h4 className="font-semibold text-blue-900 mb-1">
            Приложение работает без API ключа
          </h4>
          <p className="text-sm text-blue-800">
            Используется бесплатный доступ к Яндекс.Картам. 
            Для расширенных лимитов вы можете добавить свой API ключ в настройках.
          </p>
          <a
            href="https://developer.tech.yandex.ru/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-2 text-sm text-blue-700 hover:text-blue-900 underline font-medium"
          >
            Получить API ключ →
          </a>
        </div>
      </div>
    </div>
  );
}
