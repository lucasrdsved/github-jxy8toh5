import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WifiOff, Wifi, Download, Check } from "lucide-react";

export const OfflineIndicator = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showOfflineData, setShowOfflineData] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showOfflineData) return null;

  return (
    <Card className="fixed bottom-4 right-4 p-3 z-50 shadow-lg">
      <div className="flex items-center gap-2">
        {isOnline ? (
          <>
            <Wifi className="w-4 h-4 text-green-500" />
            <span className="text-sm">Online</span>
            <Badge variant="secondary" className="text-xs">
              Sincronizando...
            </Badge>
          </>
        ) : (
          <>
            <WifiOff className="w-4 h-4 text-orange-500" />
            <span className="text-sm">Modo Offline</span>
            <Badge variant="outline" className="text-xs">
              <Download className="w-3 h-3 mr-1" />
              Dados salvos
            </Badge>
          </>
        )}
      </div>
      
      {!isOnline && (
        <div className="mt-2 text-xs text-muted-foreground">
          Seus treinos estão disponíveis offline
        </div>
      )}
    </Card>
  );
};