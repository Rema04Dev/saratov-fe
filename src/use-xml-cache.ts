// src/hooks/useXmlCache.ts
import { useCallback, useEffect, useMemo, useState } from 'react';
import { idbDel, idbGet, idbSet } from './idb';

const KEY = 'main-xml';

type CachedInfo = {
  name?: string;
  size?: number;
  lastModified?: number;
};

export function useXmlCache() {
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<CachedInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 1) Поднимаем кеш при монтировании
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const cached = (await idbGet<File>(KEY)) || null;
        if (!alive) return;
        if (cached) {
          setFile(cached);
          setInfo({
            name: cached.name,
            size: cached.size,
            lastModified: cached.lastModified,
          });

          // Не перегружаем UI: просто проверим, что XML валиден
          const text = await cached.text();
          const doc = new DOMParser().parseFromString(text, 'application/xml');
          const parseError = doc.querySelector('parsererror');
          if (parseError) console.warn('[IDB] XML parse error:', parseError.textContent);
        } else {
          setFile(null);
          setInfo(null);
        }
      } catch (e) {
        setError((e as Error).message || 'Ошибка чтения кеша');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  // 2) Обработчик выбора файла
  const handlePickFile = useCallback(async (picked: File) => {
    setError(null);
    try {
      await idbSet(KEY, picked);
      setFile(picked);
      setInfo({ name: picked.name, size: picked.size, lastModified: picked.lastModified });

      // Мини-проверка валидности
      const text = await picked.text();
      const doc = new DOMParser().parseFromString(text, 'application/xml');
      const parseError = doc.querySelector('parsererror');
      if (parseError) setError('Ошибка парсинга XML (см. консоль)');
      console.log('[XML] root:', doc.documentElement.tagName);
    } catch (e) {
      setError((e as Error).message || 'Не удалось сохранить файл');
    }
  }, []);

  // 3) Очистка кеша
  const clearCache = useCallback(async () => {
    await idbDel(KEY);
    setFile(null);
    setInfo(null);
  }, []);

  // 4) Утилита парсинга «по требованию»
  const parseXml = useCallback(async (): Promise<Document | null> => {
    if (!file) return null;
    const text = await file.text();
    const doc = new DOMParser().parseFromString(text, 'application/xml');
    const parseError = doc.querySelector('parsererror');
    if (parseError) {
      console.error('XML parse error:', parseError.textContent);
      return null;
    }
    return doc;
  }, [file]);

  const status = useMemo<'empty' | 'ready' | 'loading' | 'error'>(() => {
    if (loading) return 'loading';
    if (error) return 'error';
    return file ? 'ready' : 'empty';
  }, [loading, error, file]);

  const hasFile = !!file;
  
  return {
    // state
    file,
    info,
    loading,
    error,
    status,
    hasFile,
    // actions
    handlePickFile,
    clearCache,
    parseXml,
  };
}
