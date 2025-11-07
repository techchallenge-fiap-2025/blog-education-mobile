import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Image,
} from "react-native";
import { APP_CONFIG } from "@/src/constants/config";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { CustomHeader } from "@/src/components/common/CustomHeader";
import { useAuth } from "@/src/contexts/AuthContext";
import { UserService } from "@/src/services/api";

interface User {
  _id: string;
  name: string;
  email: string;
  userType: "professor" | "aluno";
  school: string;
  age: number;
  profileImage?: string;
  subjects?: string[];
  class?: string;
  guardian?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function UsersScreen() {
  const { user, token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  console.log("🔍 UsersScreen: Renderizando componente");
  console.log("🔍 UsersScreen: user:", user?.name, user?.userType);
  console.log("🔍 UsersScreen: token disponível:", !!token);

  // Verificar se o usuário é admin (TEMPORARIAMENTE DESABILITADO PARA DEBUG)
  // if (user?.userType !== "admin") {
  //   return (
  //     <SafeAreaView style={styles.container}>
  //       <CustomHeader title="Usuários" showSearch={false} />
  //       <View style={styles.accessDeniedContainer}>
  //         <FontAwesome
  //           name="lock"
  //           size={64}
  //           color={APP_CONFIG.PRIMARY_COLOR}
  //           style={styles.accessDeniedIcon}
  //         />
  //         <Text style={styles.accessDeniedTitle}>Acesso Restrito</Text>
  //         <Text style={styles.accessDeniedMessage}>
  //           Apenas administradores podem acessar a gestão de usuários.
  //         </Text>
  //         <Text style={styles.accessDeniedSubMessage}>
  //           Entre em contato com o administrador do sistema para mais
  //           informações.
  //         </Text>
  //       </View>
  //     </SafeAreaView>
  //   );
  // }

  // Dados mock de usuários (fallback)
  const mockUsers: User[] = [
    {
      _id: "1",
      name: "José Matos",
      email: "jose@exemplo.com",
      userType: "professor",
      school: "Escola Seu Manuel",
      age: 35,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      _id: "2",
      name: "Maria Silva",
      email: "maria@exemplo.com",
      userType: "aluno",
      school: "Escola Seu Manuel",
      age: 16,
      class: "3º Ano",
      guardian: "João Silva",
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  const loadUsers = async () => {
    try {
      console.log("🔍 loadUsers: Iniciando carregamento de usuários");
      console.log("🔍 loadUsers: Token disponível?", !!token);
      console.log("🔍 loadUsers: Token:", token?.substring(0, 20) + "...");

      if (!token) {
        throw new Error("Token não disponível");
      }

      console.log("🔍 loadUsers: Chamando UserService.getAllUsers");
      const response = await UserService.getAllUsers(token);
      console.log("🔍 loadUsers: Resposta da API:", response);
      console.log(
        "🔍 loadUsers: Usuários recebidos:",
        response.users?.length || 0
      );

      setUsers(response.users || []);
      console.log("✅ loadUsers: Usuários carregados com sucesso");
    } catch (error) {
      console.error("❌ loadUsers: Erro ao carregar usuários:", error);
      console.log("🔄 loadUsers: Usando dados mock como fallback");
      setUsers(mockUsers);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    console.log("🔍 useEffect: Executando loadUsers");
    console.log("🔍 useEffect: user?.userType:", user?.userType);
    console.log("🔍 useEffect: token:", !!token);

    if (user?.userType === "admin" && token) {
      console.log("🔍 useEffect: Condições atendidas, chamando loadUsers");
      loadUsers();
    } else {
      console.log("🔍 useEffect: Condições não atendidas, usando mock");
      setUsers(mockUsers);
      setLoading(false);
    }
  }, [user, token]);

  const onRefresh = () => {
    setRefreshing(true);
    loadUsers();
  };

  const handleEditUser = (userId: string) => {
    console.log("Editar usuário:", userId);
  };

  const handleDeleteUser = (userId: string) => {
    console.log("Excluir usuário:", userId);
  };

  const handleAddUser = () => {
    console.log("Adicionar novo usuário");
  };

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header personalizado */}
      <CustomHeader
        title="Usuários"
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        showSearch={true}
      />

      {/* Botão Adicionar */}
      <View style={styles.addButtonContainer}>
        <TouchableOpacity style={styles.addButton} onPress={handleAddUser}>
          <Text style={styles.addButtonText}>Adicionar</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de usuários */}
      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Carregando usuários...</Text>
          </View>
        ) : filteredUsers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum usuário encontrado</Text>
          </View>
        ) : (
          filteredUsers.map((user) => (
            <View key={user._id} style={styles.userCard}>
              <View style={styles.userInfo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {user.name.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.userDetails}>
                  <Text style={styles.userName}>{user.name}</Text>
                  <Text style={styles.userRole}>
                    {user.userType === "professor" ? "Professor" : "Aluno"}
                  </Text>
                  <Text style={styles.userEmail}>{user.email}</Text>
                  <Text style={styles.userSchool}>{user.school}</Text>
                </View>
              </View>
              <View style={styles.userActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEditUser(user._id)}
                >
                  <FontAwesome name="pencil" size={20} color="#2196F3" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDeleteUser(user._id)}
                >
                  <FontAwesome name="trash" size={20} color="#F44336" />
                </TouchableOpacity>
              </View>
            </View>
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
  addButtonContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    alignItems: "flex-end",
  },
  addButton: {
    backgroundColor: APP_CONFIG.PRIMARY_COLOR,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  addButtonText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  userCard: {
    backgroundColor: "#E0E0E0",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: APP_CONFIG.PRIMARY_COLOR,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  avatarText: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 18,
    fontWeight: "bold",
    color: APP_CONFIG.PRIMARY_COLOR,
    marginBottom: 4,
  },
  userRole: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  userEmail: {
    fontSize: 12,
    color: "#888",
    marginBottom: 2,
  },
  userSchool: {
    fontSize: 12,
    color: "#888",
  },
  userActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionButton: {
    padding: 8,
    marginLeft: 8,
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
  accessDeniedContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    backgroundColor: "#F5F5F5",
  },
  accessDeniedIcon: {
    marginBottom: 20,
  },
  accessDeniedTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 16,
    textAlign: "center",
  },
  accessDeniedMessage: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 12,
    lineHeight: 24,
  },
  accessDeniedSubMessage: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    lineHeight: 20,
  },
});
