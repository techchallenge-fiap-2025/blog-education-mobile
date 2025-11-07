import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import "react-native-reanimated";

import { useColorScheme } from "@/components/useColorScheme";
import SplashScreenComponent from "@/components/SplashScreen";
import { useSplashScreen } from "@/hooks/useSplashScreen";
import { AuthProvider, useAuth } from "@/src/contexts/AuthContext";
import Toast from "react-native-toast-message";

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from "expo-router";

export const unstable_settings = {
  // Ensure that reloading on `/modal` keeps a back button present.
  initialRouteName: "(tabs)",
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const colorScheme = useColorScheme();
  const { isAuthenticated, isLoading } = useAuth();
  const { isVisible } = useSplashScreen();

  // SEMPRE mostrar splash screen primeiro
  // A ordem será sempre: Splash (1.5s) → Login → Tela Principal
  // O splash aparece enquanto isLoading=true OU isVisible=true
  // Isso garante que sempre vejamos: Splash → Login → Tela Principal
  if (isLoading || isVisible) {
    return <SplashScreenComponent visible={true} />;
  }

  // Após o splash, mostrar login ou tela principal baseado na autenticação
  // Como sempre limpamos a autenticação ao iniciar, sempre começará no login
  const key = isAuthenticated ? "authenticated" : "not-authenticated";

  return (
    <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
      <Stack key={key} screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          // Usuário não autenticado → mostrar tela de login
          <Stack.Screen name="login" />
        ) : (
          // Usuário autenticado → mostrar tela principal e outras rotas
          <>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="posts/[id]"
              options={{ title: "Detalhes do Post" }}
            />
            <Stack.Screen
              name="profile/[userId]"
              options={{ title: "Perfil do Usuário" }}
            />
            <Stack.Screen
              name="create-post"
              options={{ title: "Criar Post" }}
            />
            <Stack.Screen
              name="edit-post"
              options={{ title: "Editar Post" }}
            />
            <Stack.Screen name="modal" options={{ presentation: "modal" }} />
          </>
        )}
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <AuthProvider>
      <RootLayoutNav />
      <Toast />
    </AuthProvider>
  );
}
