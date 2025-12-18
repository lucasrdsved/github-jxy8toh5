import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useChat } from '@/hooks/use-chat';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { 
  Send, 
  Image, 
  Mic, 
  Square, 
  Loader2,
  PlayCircle,
  PauseCircle
} from 'lucide-react';

interface ChatInterfaceProps {
  partnerId: string;
  partnerName: string;
  partnerAvatar?: string;
}

export const ChatInterface = ({
  partnerId,
  partnerName,
  partnerAvatar
}: ChatInterfaceProps) => {
  const {
    messages,
    isLoading,
    sendMessage,
    uploadMedia,
    sendAudioMessage
  } = useChat({ partnerId });

  const [newMessage, setNewMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  };

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    await sendMessage(newMessage);
    setNewMessage('');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const mediaUrl = await uploadMedia(file);
    if (mediaUrl) {
      await sendMessage(
        file.type.startsWith('image/')
          ? '📷 Imagem'
          : '📎 Arquivo',
        mediaUrl
      );
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        audioChunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        await sendAudioMessage(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);

      // Timer para mostrar duração da gravação
      const startTime = Date.now();
      const timer = setInterval(() => {
        setRecordingTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);

      mediaRecorderRef.current.addEventListener('stop', () => {
        clearInterval(timer);
        setRecordingTime(0);
      });
    } catch (err) {
      console.error('Erro ao iniciar gravação:', err);
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const toggleAudioPlayback = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const formatMessageTime = (date: string) => {
    return formatDistanceToNow(new Date(date), {
      addSuffix: true,
      locale: ptBR
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <Card className="flex flex-col h-[600px]">
      {/* Header */}
      <div className="p-4 border-b flex items-center gap-3">
        <Avatar>
          <AvatarImage src={partnerAvatar} />
          <AvatarFallback>{partnerName[0]}</AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-medium">{partnerName}</h3>
          <p className="text-sm text-muted-foreground">
            {messages.filter(m => !m.is_read).length} mensagens não lidas
          </p>
        </div>
      </div>

      {/* Messages */}
      <ScrollArea
        ref={scrollAreaRef}
        className="flex-1 p-4"
      >
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-2 ${
                message.sender_id === partnerId ? 'justify-start' : 'justify-end'
              }`}
            >
              <div
                className={`rounded-lg p-3 max-w-[80%] ${
                  message.sender_id === partnerId
                    ? 'bg-muted'
                    : 'bg-primary text-primary-foreground'
                }`}
              >
                {message.media_url ? (
                  message.media_url.includes('audio') ? (
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleAudioPlayback}
                      >
                        {isPlaying ? (
                          <PauseCircle className="w-6 h-6" />
                        ) : (
                          <PlayCircle className="w-6 h-6" />
                        )}
                      </Button>
                      <audio
                        ref={audioRef}
                        src={message.media_url}
                        onEnded={() => setIsPlaying(false)}
                      />
                      <span className="text-sm">Mensagem de áudio</span>
                    </div>
                  ) : (
                    <img
                      src={message.media_url}
                      alt="Mídia"
                      className="rounded max-w-full"
                    />
                  )
                ) : (
                  <p>{message.content}</p>
                )}
                <span className="text-xs opacity-70 mt-1 block">
                  {formatMessageTime(message.created_at)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t">
        {isRecording ? (
          <div className="flex items-center gap-3">
            <div className="flex-1 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
              <span>Gravando: {recordingTime}s</span>
            </div>
            <Button
              variant="destructive"
              size="icon"
              onClick={stopRecording}
            >
              <Square className="w-4 h-4" />
            </Button>
          </div>
        ) : (
          <div className="flex gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Digite sua mensagem..."
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            />
            
            <Button
              variant="outline"
              size="icon"
              onClick={startRecording}
            >
              <Mic className="w-4 h-4" />
            </Button>

            <div className="relative">
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={handleFileUpload}
              />
              <Button variant="outline" size="icon">
                <Image className="w-4 h-4" />
              </Button>
            </div>

            <Button size="icon" onClick={handleSend}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};