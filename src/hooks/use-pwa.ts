import { useState, useEffect } from 'react';
import { toast } from 'sonner';

/**
 * Interface para o evento 'beforeinstallprompt' nativo do navegador.
 * Este evento não é padrão em todos os navegadores (principalmente Chrome/Android).
 */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * Hook personalizado para gerenciar funcionalidades de Progressive Web App (PWA).
 *
 * Responsabilidades:
 * - Detectar se o app pode ser instalado (evento 'beforeinstallprompt').
 * - Detectar se o app já está rodando em modo standalone (instalado).
 * - Monitorar status da conexão (Online/Offline).
 * - Expor função para disparar o prompt de instalação.
 *
 * @returns {Object} Objeto contendo estados e funções do PWA.
 * @property {boolean} isInstallable - Se o app está disponível para instalação.
 * @property {boolean} isInstalled - Se o app já está instalado/rodando como app.
 * @property {boolean} isOnline - Status da conexão com a internet.
 * @property {Function} installApp - Função para invocar o prompt de instalação do navegador.
 * @property {Function} registerServiceWorker - Função auxiliar para registrar o SW (se necessário manualmente).
 */
export function usePWA() {
  const [isInstallable, setIsInstallable] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    // Verifica se o app está rodando no modo standalone (instalado)
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    setIsInstalled(isStandalone);

    // Listener para capturar o evento de instalação antes que o navegador o dispare automaticamente
    const beforeInstallPromptHandler = (e: Event) => {
      // Previne o comportamento padrão (mini-infobar no mobile)
      e.preventDefault();
      // Armazena o evento para ser disparado posteriormente pelo usuário
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsInstallable(true);
    };

    // Listeners para monitorar mudanças na conectividade de rede
    const onlineHandler = () => {
      setIsOnline(true);
      toast.success('Conexão restaurada');
    };

    const offlineHandler = () => {
      setIsOnline(false);
      toast.error('Você está offline');
    };

    window.addEventListener('beforeinstallprompt', beforeInstallPromptHandler);
    window.addEventListener('online', onlineHandler);
    window.addEventListener('offline', offlineHandler);

    // Cleanup dos listeners ao desmontar
    return () => {
      window.removeEventListener('beforeinstallprompt', beforeInstallPromptHandler);
      window.removeEventListener('online', onlineHandler);
      window.removeEventListener('offline', offlineHandler);
    };
  }, []);

  /**
   * Aciona o prompt de instalação nativo do navegador.
   * Deve ser chamado em resposta a uma ação do usuário (ex: clique em botão).
   */
  const installApp = async () => {
    if (!deferredPrompt) return;

    try {
      // Mostra o prompt
      await deferredPrompt.prompt();
      // Aguarda a escolha do usuário
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        toast.success('App instalado com sucesso!');
        setIsInstalled(true);
      }
      
      // Limpa o evento pois ele não pode ser reutilizado
      setDeferredPrompt(null);
      setIsInstallable(false);
    } catch (error) {
      toast.error('Erro ao instalar o app');
      console.error('Erro de instalação:', error);
    }
  };

  /**
   * Registra o Service Worker manualmente, se necessário.
   * Geralmente isso é feito automaticamente pelo plugin vite-plugin-pwa.
   */
  const registerServiceWorker = async () => {
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.register('/service-worker.js');
        console.log('Service Worker registrado:', registration);
      } catch (error) {
        console.error('Erro ao registrar Service Worker:', error);
      }
    }
  };

  return {
    isInstallable,
    isInstalled,
    isOnline,
    installApp,
    registerServiceWorker,
  };
}
