import { useState, useEffect } from "react";

export const useSplashScreen = () => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Splash screen sempre aparece por pelo menos 1.5 segundos
    // Isso garante que o usuário sempre veja: Splash → Login → Tela Principal
    // A ordem é garantida pela sincronização com AuthContext (que usa 2s)
    // Sempre resetar quando o componente monta (app abre)
    setIsVisible(true);

    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 1500); // 1.5 segundos para garantir que sempre apareça

    return () => clearTimeout(timer);
  }, []); // Array vazio garante que sempre execute quando o app abre

  return { isVisible, hideSplash: () => setIsVisible(false) };
};
