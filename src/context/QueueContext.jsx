import { createContext, useContext } from 'react';
import { useQueueStore } from '../hooks/useQueueStore';

const QueueContext = createContext(null);

export function QueueProvider({ children }) {
  const store = useQueueStore();
  return <QueueContext.Provider value={store}>{children}</QueueContext.Provider>;
}

export function useQueue() {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error('useQueue must be used inside QueueProvider');
  return ctx;
}
