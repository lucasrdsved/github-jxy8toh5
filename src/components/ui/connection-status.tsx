import { usePWA } from '@/hooks/use-pwa';
import { Wifi, WifiOff } from 'lucide-react';

export const ConnectionStatus = () => {
  const { isOnline } = usePWA();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-4 bg-destructive text-destructive-foreground px-3 py-2 rounded-lg flex items-center gap-2 animate-slide-up z-50">
      <WifiOff className="w-4 h-4" />
      <span className="text-sm font-medium">Offline</span>
    </div>
  );
};