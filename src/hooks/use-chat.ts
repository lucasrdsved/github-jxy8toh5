import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  media_url?: string;
  is_read: boolean;
}

interface UseChatProps {
  partnerId: string;
}

export function useChat({ partnerId }: UseChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadMessages = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setIsLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('messages')
          .select('*')
          .or(`and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id})`)
          .order('created_at', { ascending: true });

        if (error) throw error;
        setMessages(data || []);
      } catch (err) {
        console.error('Erro ao carregar mensagens:', err);
        setError('Não foi possível carregar as mensagens');
      } finally {
        setIsLoading(false);
      }
    };

    loadMessages();
  }, [partnerId]);

  useEffect(() => {
    const channel = supabase
      .channel('messages-channel')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          const newMessage = payload.new as Message;
          setMessages((current) => [...current, newMessage]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const sendMessage = async (content: string, mediaUrl?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const message = {
        sender_id: user.id,
        receiver_id: partnerId,
        content,
        media_url: mediaUrl || null,
        is_read: false,
      };

      const { data, error } = await supabase
        .from('messages')
        .insert([message])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('Erro ao enviar mensagem:', err);
      toast.error('Não foi possível enviar a mensagem');
      return null;
    }
  };

  const markAsRead = async (messageId: string) => {
    try {
      const { error } = await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('id', messageId);

      if (error) throw error;
      
      setMessages((current) =>
        current.map((msg) =>
          msg.id === messageId ? { ...msg, is_read: true } : msg
        )
      );
    } catch (err) {
      console.error('Erro ao marcar mensagem como lida:', err);
    }
  };

  const uploadMedia = async (file: File) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('chat-media')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('chat-media')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (err) {
      console.error('Erro ao fazer upload:', err);
      toast.error('Não foi possível enviar o arquivo');
      return null;
    }
  };

  const sendAudioMessage = async (blob: Blob) => {
    try {
      const file = new File([blob], 'audio.webm', { type: 'audio/webm' });
      const mediaUrl = await uploadMedia(file);
      if (mediaUrl) {
        return sendMessage('🎤 Mensagem de áudio', mediaUrl);
      }
      return null;
    } catch (err) {
      console.error('Erro ao enviar áudio:', err);
      toast.error('Não foi possível enviar o áudio');
      return null;
    }
  };

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    markAsRead,
    uploadMedia,
    sendAudioMessage,
  };
}
