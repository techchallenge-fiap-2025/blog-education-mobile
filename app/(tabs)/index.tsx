import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { PostCard } from "@/src/components/common/PostCard";
import { PostService } from "@/src/services/api";
import { Post } from "@/src/types";
import { APP_CONFIG } from "@/src/constants/config";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { CustomHeader } from "@/src/components/common/CustomHeader";
import { useAuth } from "@/src/contexts/AuthContext";

export default function HomeScreen() {
  const { user, token } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  const loadPosts = async (showLoading = true) => {
    try {
      if (showLoading && isFirstLoad) {
        setLoading(true);
      }
      const response = await PostService.getPosts(1, 10, token || undefined);
      setPosts(response.posts || []);
      setIsFirstLoad(false); // Após primeira carga, não mostrar mais loading
    } catch (error) {
      console.error("Erro ao carregar posts:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Carregar posts quando a tela receber foco (sem mostrar loading após primeira vez)
  // IMPORTANTE: Sempre recarregar do backend para garantir sincronização dos likes
  useFocusEffect(
    useCallback(() => {
      console.log("🔄 Tela principal recebeu foco - recarregando posts do backend");
      // Sempre recarregar do backend para garantir que os likes estejam sincronizados
      loadPosts(isFirstLoad); // Mostrar loading apenas na primeira vez
    }, [token, isFirstLoad])
  );

  const onRefresh = () => {
    setRefreshing(true);
    loadPosts(false); // false = não mostrar loading, apenas refresh
  };

  const handleLike = async (postId: string) => {
    if (!token) {
      console.log("Usuário não autenticado");
      return;
    }

    // Evitar múltiplos cliques simultâneos
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    try {
      console.log("🔍 Curtindo post:", postId, "Estado atual - liked:", post.isLiked, "likes:", post.likes);
      
      // Chamar o backend para dar like/deslike
      const response = await PostService.likePost(postId, token);
      
      console.log("✅ Resposta do backend:", response);
      
      // IMPORTANTE: Usar SEMPRE a resposta do backend para atualizar o estado
      // O backend retorna: { liked: boolean, likes: number, likesCount: number }
      const newLikedState = response.data?.liked ?? false;
      const newLikesCount = response.data?.likes ?? response.data?.likesCount ?? 0;
      
      console.log("✅ Novo estado do backend - liked:", newLikedState, "likes:", newLikesCount);
      
      // Atualizar estado local APENAS com os dados do backend
      setPosts((prevPosts) =>
        prevPosts.map((p) =>
          p.id === postId
            ? {
                ...p,
                isLiked: newLikedState,
                likes: newLikesCount,
              }
            : p
        )
      );
    } catch (error) {
      console.error("❌ Erro ao curtir post:", error);
      // Em caso de erro, recarregar posts do backend para garantir sincronização
      loadPosts(false);
    }
  };

  const handleComment = (postId: string) => {
    router.push(`/posts/${postId}`);
  };

  const handlePostPress = (postId: string) => {
    router.push(`/posts/${postId}`);
  };

  const handleAuthorPress = (authorId: string) => {
    router.push(`/profile/${authorId}`);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header personalizado */}
      <CustomHeader
        title="Posts"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        showSearch={true}
      />

      {/* Conteúdo principal */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Carregando posts...</Text>
          </View>
        ) : posts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum post encontrado</Text>
          </View>
        ) : (
          posts.map((post, index) => (
            <PostCard
              key={`${post.id}-${index}`}
              post={post}
              onLike={handleLike}
              onComment={handleComment}
              onAuthorPress={handleAuthorPress}
              onPress={() => handlePostPress(post.id)}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: "#666",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    color: "#666",
  },
});
