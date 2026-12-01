import { useEffect, useRef, useState } from 'react';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => readStorage(key, initialValue));
  const prevKeyRef = useRef(key);

  useEffect(() => {
    if (prevKeyRef.current !== key) {
      prevKeyRef.current = key;
      setValue(readStorage(key, initialValue));
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage cheio ou indisponível — ignora silenciosamente
    }
  }, [key, value, initialValue]);

  return [value, setValue] as const;
}
