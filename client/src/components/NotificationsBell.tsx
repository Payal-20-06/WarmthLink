import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { apiRequest, getAccessToken, unwrapData } from '../services/api';

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

export function NotificationsBell() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [open, setOpen] = useState(false);
  const controllerRef = useRef<AbortController | null>(null);
  const unread = items.filter((item) => !item.is_read).length;

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await apiRequest<any>('/notifications', {}, true);
        if (active) setItems(unwrapData<NotificationItem[]>(response) || []);
      } catch { /* Keep the dashboard usable if notifications are temporarily unavailable. */ }
    };
    void load();

    const token = getAccessToken();
    if (token) {
      const controller = new AbortController();
      controllerRef.current = controller;
      const connect = async () => {
        try {
          const response = await fetch(`${(import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '')}/notifications/stream`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
          });
          if (!response.ok || !response.body) return;
          const reader = response.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          while (active) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const blocks = buffer.split('\n\n');
            buffer = blocks.pop() || '';
            for (const block of blocks) {
              if (!block.includes('event: notification')) continue;
              const dataLine = block.split('\n').find((line) => line.startsWith('data: '));
              if (!dataLine) continue;
              try {
                const incoming = JSON.parse(dataLine.slice(6)) as NotificationItem;
                setItems((current) => current.some((item) => item.id === incoming.id) ? current : [incoming, ...current].slice(0, 100));
              } catch { /* Ignore malformed event payloads. */ }
            }
          }
        } catch { /* Stream reconnects on the next page load. */ }
      };
      void connect();
    }
    return () => { active = false; controllerRef.current?.abort(); };
  }, []);

  const markAllRead = async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'PATCH' }, true);
      setItems((current) => current.map((item) => ({ ...item, is_read: true })));
    } catch { /* Keep current state if request fails. */ }
  };

  const markRead = async (item: NotificationItem) => {
    if (item.is_read) return;
    try {
      await apiRequest(`/notifications/${item.id}/read`, { method: 'PATCH' }, true);
      setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, is_read: true } : entry));
    } catch { /* Keep current state if request fails. */ }
  };

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-label="Notifications" className="relative rounded-full p-2 text-[#536579] hover:bg-[#f4f7fa]">
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-rose-600 px-1 text-center text-[10px] font-bold leading-4 text-white">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && <div className="absolute right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div><p className="text-sm font-semibold text-slate-800">Notifications</p><p className="text-xs text-slate-500">{unread} unread</p></div>
          <button type="button" onClick={markAllRead} className="flex items-center gap-1 text-xs font-medium text-sky-700"><CheckCheck className="h-4 w-4" /> Mark all read</button>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {items.length === 0 ? <p className="px-4 py-8 text-center text-sm text-slate-500">You're all caught up.</p> : items.map((item) => (
            <button key={item.id} type="button" onClick={() => void markRead(item)} className={`block w-full border-b border-slate-50 px-4 py-3 text-left hover:bg-slate-50 ${item.is_read ? '' : 'bg-sky-50/70'}`}>
              <p className="text-sm font-semibold text-slate-800">{item.title}</p><p className="mt-0.5 text-xs leading-5 text-slate-600">{item.message}</p><p className="mt-1 text-[10px] text-slate-400">{new Date(item.created_at).toLocaleString()}</p>
            </button>
          ))}
        </div>
      </div>}
    </div>
  );
}
