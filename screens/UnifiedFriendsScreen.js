// Complete Friends System with unified friends management
import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  TextInput,
  Alert,
  RefreshControl
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { getFriends, addFriend, removeFriend, searchUsers } from "../services/friendService";
import Loading from "../components/Loading";
import EmptyState from "../components/EmptyState";

export default function UnifiedFriendsScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const { theme } = useTheme();
  
  const [friends, setFriends] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("friends"); // "friends" or "search"

  useEffect(() => {
    loadFriends();
  }, []);

  const loadFriends = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const friendsList = await getFriends(user.uid);
      setFriends(friendsList);
    } catch (error) {
      console.error("Error loading friends:", error);
      Alert.alert("Lỗi", "Không thể tải danh sách bạn bè");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFriends();
    setRefreshing(false);
  };

  const handleSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const results = await searchUsers(query, user.uid);
      setSearchResults(results);
    } catch (error) {
      console.error("Error searching users:", error);
      Alert.alert("Lỗi", "Không thể tìm kiếm người dùng");
    }
  };

  const handleAddFriend = async (friendId) => {
    try {
      await addFriend(user.uid, friendId);
      Alert.alert("Thành công", "Đã gửi lời mời kết bạn!");
      loadFriends();
    } catch (error) {
      console.error("Error adding friend:", error);
      Alert.alert("Lỗi", "Không thể gửi lời mời kết bạn");
    }
  };

  const handleRemoveFriend = async (friendId) => {
    Alert.alert(
      "Xóa bạn bè",
      "Bạn có chắc muốn xóa người này khỏi danh sách bạn bè?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              await removeFriend(user.uid, friendId);
              loadFriends();
            } catch (error) {
              console.error("Error removing friend:", error);
              Alert.alert("Lỗi", "Không thể xóa bạn bè");
            }
          }
        }
      ]
    );
  };

  const renderFriend = ({ item: friend }) => (
    <TouchableOpacity
      style={[styles.friendItem, { backgroundColor: theme.colors.card }]}
      onPress={() => navigation.navigate("FriendProfile", { friend })}
    >
      <Image
        source={{ 
          uri: friend.avatar || "https://via.placeholder.com/50x50?text=U" 
        }}
        style={styles.avatar}
      />
      
      <View style={styles.friendInfo}>
        <Text style={[styles.friendName, { color: theme.colors.text }]}>
          {friend.displayName || friend.email}
        </Text>
        <Text style={[styles.friendEmail, { color: theme.colors.textSecondary }]}>
          {friend.email}
        </Text>
        {friend.lastSeen && (
          <Text style={[styles.lastSeen, { color: theme.colors.textSecondary }]}>
            Hoạt động: {new Date(friend.lastSeen).toLocaleDateString('vi-VN')}
          </Text>
        )}
      </View>
      
      <View style={styles.friendActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate("FriendAlbum", { friend })}
        >
          <Ionicons name="images" size={20} color={theme.colors.primary} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleRemoveFriend(friend.uid)}
        >
          <Ionicons name="trash" size={20} color={theme.colors.error} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderSearchResult = ({ item: user }) => (
    <TouchableOpacity
      style={[styles.friendItem, { backgroundColor: theme.colors.card }]}
      onPress={() => navigation.navigate("FriendProfile", { friend: user })}
    >
      <Image
        source={{ 
          uri: user.avatar || "https://via.placeholder.com/50x50?text=U" 
        }}
        style={styles.avatar}
      />
      
      <View style={styles.friendInfo}>
        <Text style={[styles.friendName, { color: theme.colors.text }]}>
          {user.displayName || user.email}
        </Text>
        <Text style={[styles.friendEmail, { color: theme.colors.textSecondary }]}>
          {user.email}
        </Text>
      </View>
      
      <TouchableOpacity
        style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
        onPress={() => handleAddFriend(user.uid)}
      >
        <Ionicons name="person-add" size={20} color="white" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderTabBar = () => (
    <View style={[styles.tabBar, { backgroundColor: theme.colors.surface }]}>
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === "friends" && styles.activeTab,
          activeTab === "friends" && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab("friends")}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === "friends" ? "white" : theme.colors.text }
        ]}>
          Bạn bè ({friends.length})
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[
          styles.tab,
          activeTab === "search" && styles.activeTab,
          activeTab === "search" && { backgroundColor: theme.colors.primary }
        ]}
        onPress={() => setActiveTab("search")}
      >
        <Text style={[
          styles.tabText,
          { color: activeTab === "search" ? "white" : theme.colors.text }
        ]}>
          Tìm kiếm
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderSearchBar = () => (
    <View style={[styles.searchContainer, { backgroundColor: theme.colors.surface }]}>
      <Ionicons name="search" size={20} color={theme.colors.textSecondary} />
      <TextInput
        style={[styles.searchInput, { color: theme.colors.text }]}
        placeholder="Tìm kiếm người dùng..."
        placeholderTextColor={theme.colors.textSecondary}
        value={searchQuery}
        onChangeText={(text) => {
          setSearchQuery(text);
          handleSearch(text);
        }}
      />
    </View>
  );

  if (loading && friends.length === 0) {
    return <Loading />;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {renderTabBar()}
      
      {activeTab === "search" && renderSearchBar()}
      
      <FlatList
        data={activeTab === "friends" ? friends : searchResults}
        renderItem={activeTab === "friends" ? renderFriend : renderSearchResult}
        keyExtractor={(item) => item.uid}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={() => (
          <EmptyState
            icon={activeTab === "friends" ? "people-outline" : "search-outline"}
            title={activeTab === "friends" ? "Chưa có bạn bè" : "Không tìm thấy kết quả"}
            description={
              activeTab === "friends" 
                ? "Hãy tìm kiếm và kết bạn với mọi người!"
                : "Thử tìm kiếm với từ khóa khác"
            }
          />
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBar: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: "center",
    marginHorizontal: 5,
  },
  activeTab: {
    borderRadius: 20,
  },
  tabText: {
    fontSize: 16,
    fontWeight: "600",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 20,
    marginVertical: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 25,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  friendItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    marginVertical: 5,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  friendInfo: {
    flex: 1,
  },
  friendName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  friendEmail: {
    fontSize: 14,
    marginBottom: 2,
  },
  lastSeen: {
    fontSize: 12,
  },
  friendActions: {
    flexDirection: "row",
  },
  actionButton: {
    padding: 8,
    marginLeft: 5,
  },
  addButton: {
    padding: 10,
    borderRadius: 20,
  },
});