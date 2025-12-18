import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Send, Mic, Image, Phone, Video, Loader2 } from "lucide-react";
import { useChat } from "@/hooks/use-chat";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { supabase } from "@/integrations/supabase/client";

interface ChatPanelProps {
  partnerName: string;
  partnerType: "personal" | "student";
  partnerId?: string;
}

export const ChatPanel = ({ partnerName, partnerType, partnerId }: ChatPanelProps) => {
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [effectivePartnerId, setEffectivePartnerId] = useState<string>(partnerId || "demo-partner");
  
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setCurrentUserId(user.id);
      }
    };
    getUser();
  }, []);

  const { messages, isLoading, sendMessage } = useChat({ partnerId: effectivePartnerId });
  const [newMessage, setNewMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!newMessage.trim() || isSending) return;
    setIsSending(true);
    await sendMessage(newMessage);
    setNewMessage("");
    setIsSending(false);
  };

  return (
    <Card className="flex flex-col h-[500px]">
      <div className="p-4 border-b flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>{partnerName[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-medium">{partnerName}</h3>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-xs text-muted-foreground">Online</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon">
            <Phone className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon">
            <Video className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <p className="text-muted-foreground">Nenhuma mensagem ainda</p>
            <p className="text-sm text-muted-foreground">Envie uma mensagem para iniciar a conversa</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwn = message.sender_id === currentUserId;
              return (
                <div
                  key={message.id}
                  className={`flex gap-2 ${isOwn ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`rounded-lg p-3 max-w-[80%] ${
                      isOwn
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    {message.media_url && (
                      <img 
                        src={message.media_url} 
                        alt="Media" 
                        className="rounded mb-2 max-w-full"
                      />
                    )}
                    <p className="text-sm">{message.content}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs opacity-70">
                        {formatDistanceToNow(new Date(message.created_at), {
                          addSuffix: true,
                          locale: ptBR
                        })}
                      </span>
                      {isOwn && (
                        <Badge variant={message.is_read ? "default" : "secondary"} className="text-xs ml-2">
                          {message.is_read ? "Lida" : "Enviada"}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Digite sua mensagem..."
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1"
            disabled={isSending}
          />
          
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsRecording(!isRecording)}
            className={isRecording ? "bg-red-500 text-white" : ""}
          >
            <Mic className="w-4 h-4" />
          </Button>

          <Button variant="outline" size="icon">
            <Image className="w-4 h-4" />
          </Button>

          <Button size="icon" onClick={handleSend} disabled={isSending || !newMessage.trim()}>
            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
        
        {isRecording && (
          <div className="flex items-center gap-2 mt-2 text-sm text-red-500">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
            Gravando áudio...
          </div>
        )}
      </div>
    </Card>
  );
};
