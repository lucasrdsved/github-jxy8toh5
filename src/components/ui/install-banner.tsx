import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Download, X } from 'lucide-react';
import { usePWA } from '@/hooks/use-pwa';

export const InstallBanner = () => {
  const { isInstallable, installApp } = usePWA();
  const [isDismissed, setIsDismissed] = useState(false);

  if (!isInstallable || isDismissed) return null;

  return (
    <Card className="fixed bottom-4 left-4 right-4 p-4 md:left-auto md:right-4 md:w-96 bg-card/80 backdrop-blur-sm border-border z-50 animate-slide-up">
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <h3 className="font-semibold mb-1">Instalar App</h3>
          <p className="text-sm text-muted-foreground">
            Instale o Personal & Aluno para uma experiência completa offline
          </p>
        </div>
        <button
          onClick={() => setIsDismissed(true)}
          className="text-muted-foreground hover:text-foreground"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="mt-4 flex gap-2">
        <Button variant="default" className="w-full gap-2" onClick={installApp}>
          <Download className="w-4 h-4" />
          Instalar Agora
        </Button>
      </div>
    </Card>
  );
};