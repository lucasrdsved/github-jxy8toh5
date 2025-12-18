import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Bell, BellOff } from 'lucide-react';
import { useNotifications } from '@/hooks/use-notifications';

export const NotificationPermission = () => {
  const { permission, requestPermission } = useNotifications();

  if (permission === 'granted') return null;

  return (
    <Card className="p-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        {permission === 'default' ? (
          <Bell className="w-5 h-5 text-primary" />
        ) : (
          <BellOff className="w-5 h-5 text-destructive" />
        )}
        <div>
          <h4 className="font-medium">Ativar Notificações</h4>
          <p className="text-sm text-muted-foreground">
            {permission === 'default'
              ? 'Receba alertas de treinos e mensagens'
              : 'Notificações estão bloqueadas'}
          </p>
        </div>
      </div>

      {permission === 'default' && (
        <Button onClick={requestPermission} variant="outline" className="gap-2">
          <Bell className="w-4 h-4" />
          Ativar
        </Button>
      )}
    </Card>
  );
};