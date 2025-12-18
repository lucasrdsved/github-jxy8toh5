import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface UseNotificationsProps {
  onNewMessage?: () => void;
  onNewWorkout?: () => void;
}

type MessagePayload = {
  sender_name?: string;
  content?: string;
};

type WorkoutPayload = {
  id?: string;
  title?: string;
};

export function useNotifications({ onNewMessage, onNewWorkout }: UseNotificationsProps = {}) {
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');

  // Verifica permissão inicial
  useEffect(() => {
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  // Solicita permissão para notificações
  const requestPermission = async () => {
    if (!('Notification' in window)) {
      toast.error('Seu navegador não suporta notificações');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      setPermission(permission);
      
      if (permission === 'granted') {
        await subscribeToNotifications();
        return true;
      }
      
      if (permission === 'denied') {
        toast.error('Permissão para notificações negada');
      }
      
      return false;
    } catch (error) {
      console.error('Erro ao solicitar permissão:', error);
      return false;
    }
  };

  // Inscreve no service worker para notificações push
  const subscribeToNotifications = async () => {
    if (!('serviceWorker' in navigator)) {
      return false;
    }

    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: 'SEU_VAPID_PUBLIC_KEY',
      });

      // Envia subscription para o backend
      // push_subscriptions não está no schema gerado; usar any no call para evitar erro de tipo
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        .from('push_subscriptions')
        .upsert([
          {
            user_id: (await supabase.auth.getUser()).data.user?.id,
            subscription: JSON.stringify(subscription),
          }
        ] as any);

      if (error) throw error;
      
      setIsSubscribed(true);
      return true;
    } catch (error) {
      console.error('Erro ao inscrever nas notificações:', error);
      return false;
    }
  };

  // Escuta eventos do Supabase Realtime
  useEffect(() => {
    const setupRealtimeSubscriptions = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Inscreve em mensagens novas
      const messagesChannel = supabase
        .channel('messages')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'messages',
            filter: `receiver_id=eq.${user.id}`,
          },
          (payload) => {
            const message = payload.new as unknown as MessagePayload;
            const sender = message.sender_name ?? 'Contato';
            const content = message.content ?? '';

            showNotification('Nova Mensagem', `${sender}: ${content}`, '/chat');
            onNewMessage?.();
          }
        )
        .subscribe();

      // Inscreve em novos treinos
      const workoutsChannel = supabase
        .channel('workouts')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'workouts',
            filter: `student_id=eq.${user.id}`,
          },
          (payload) => {
            const workout = payload.new as unknown as WorkoutPayload;
            // We don't need to expose workout fields here yet; just notify
            showNotification('Novo Treino', 'Seu personal criou um novo treino para você!', '/student/workout');
            onNewWorkout?.();
          }
        )
        .subscribe();

      return () => {
        messagesChannel.unsubscribe();
        workoutsChannel.unsubscribe();
      };
    };

    setupRealtimeSubscriptions();
  }, [onNewMessage, onNewWorkout]);

  // Helper para mostrar notificações
  const showNotification = (title: string, body: string, url: string) => {
    if (Notification.permission === 'granted') {
      const notification = new Notification(title, {
        body,
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge-72x72.png',
      });

      notification.onclick = () => {
        window.focus();
        window.location.href = url;
      };
    }
  };

  // Agenda uma notificação
  const scheduleNotification = async (
    title: string,
    body: string,
    url: string,
    delay: number
  ) => {
    if (!('serviceWorker' in navigator)) return false;

    try {
      const registration = await navigator.serviceWorker.ready;
      // TimestampTrigger is not widely supported/typed; fallback to setTimeout in the page scope
      setTimeout(() => {
        registration.showNotification(title, {
          body,
          icon: '/icons/icon-192x192.png',
          badge: '/icons/badge-72x72.png',
          data: { url },
        });
      }, delay);

      return true;
    } catch (error) {
      console.error('Erro ao agendar notificação:', error);
      return false;
    }
  };

  return {
    isSubscribed,
    permission,
    requestPermission,
    showNotification,
    scheduleNotification,
  };
}