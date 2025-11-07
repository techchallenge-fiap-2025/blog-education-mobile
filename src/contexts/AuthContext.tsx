import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface User {
  _id: string;
  email: string;
  name: string;
  userType: "professor" | "aluno" | "admin";
  school: string;
  age: number;
  profileImage?: string;
  subjects?: string[];
  class?: string;
  guardian?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  checkAuthStatus: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Sempre limpar autenticação ao iniciar o app
    // O fluxo sempre será: Splash → Login → Tela Principal
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      setIsLoading(true);

      // SEMPRE limpar dados de autenticação ao iniciar o app
      // Isso garante que o usuário sempre passe pela tela de login
      // Mesmo que o app tenha sido fechado com dados salvos
      await AsyncStorage.removeItem("auth_token");
      await AsyncStorage.removeItem("user_data");

      // Limpar estado IMEDIATAMENTE
      setToken(null);
      setUser(null);

      // App iniciado - autenticação limpa. Fluxo: Splash → Login → Tela Principal
    } catch (error) {
      // Mesmo em caso de erro, garantir que o estado seja limpo
      setToken(null);
      setUser(null);
    } finally {
      // Delay para garantir que o splash screen seja exibido antes de mostrar login
      // O splash screen tem 1.5s, então damos 2s aqui para garantir a sequência
      // Splash (1.5s) → Login → Tela Principal
      setTimeout(() => {
        setIsLoading(false);
      }, 2000); // 2 segundos para garantir que sempre apareça Splash primeiro
    }
  };

  const checkAuthStatus = async () => {
    // Esta função não é mais usada, mas mantida para compatibilidade
    // O app sempre inicia sem autenticação
    setIsLoading(false);
  };

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);

      const response = await fetch("http://127.0.0.1:3000/api/users/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      // Verificar se a resposta está ok antes de tentar parsear JSON
      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        throw new Error(
          "Erro ao comunicar com o servidor. Verifique se o backend está rodando."
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Erro no login");
      }

      // Armazenar token e dados do usuário
      await AsyncStorage.setItem("auth_token", data.data.token);
      await AsyncStorage.setItem("user_data", JSON.stringify(data.data.user));

      // Atualizar estado imediatamente
      setToken(data.data.token);
      setUser(data.data.user);

      // Pequeno delay para garantir que o estado seja atualizado
      await new Promise((resolve) => setTimeout(resolve, 100));
    } catch (error: any) {
      // Melhorar mensagem de erro para o usuário
      if (
        error.message?.includes("Network request failed") ||
        error.message?.includes("Failed to fetch") ||
        error instanceof TypeError
      ) {
        throw new Error(
          "Não foi possível conectar ao servidor. Verifique se o backend está rodando na porta 3000."
        );
      }

      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);

      // Limpar dados armazenados
      await AsyncStorage.removeItem("auth_token");
      await AsyncStorage.removeItem("user_data");

      // Limpar estado IMEDIATAMENTE
      setUser(null);
      setToken(null);
    } catch (error) {
      // Erro silencioso no logout
    } finally {
      setIsLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user && !!token,
    login,
    logout,
    checkAuthStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
