// Enhanced Timeline Screen with photo management
import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  RefreshControl,
  Alert,
  Dimensions
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { PhotoContext } from "../context/PhotoContext";
import { useTheme } from "../context/ThemeContext";
import Loading from "../components/Loading";
import EmptyState from "../components/EmptyState";

const { width } = Dimensions.get("window");
const ITEM_SIZE = (width - 60) / 3;

export default function TimelineScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const { photos, loading, loadPhotos, removePhoto } = useContext(PhotoContext);
  const { theme } = useTheme();
  
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  useEffect(() => {
    if (user) {
      loadPhotos(user.uid);
    }
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    if (user) {
      await loadPhotos(user.uid);
    }
    setRefreshing(false);
  };

  const handlePhotoPress = (photo) => {
    if (isSelectionMode) {
      togglePhotoSelection(photo.public_id);
    } else {
      navigation.navigate("Detail", { photo });
    }
  };

  const togglePhotoSelection = (photoId) => {
    setSelectedPhotos(prev => 
      prev.includes(photoId) 
        ? prev.filter(id => id !== photoId)
        : [...prev, photoId]
    );
  };

  const toggleSelectionMode = () => {
    setIsSelectionMode(!isSelectionMode);
    setSelectedPhotos([]);
  };

  const handleDeleteSelected = () => {
    if (selectedPhotos.length === 0) return;

    Alert.alert(
      "Xóa ảnh",
      `Bạn có chắc muốn xóa ${selectedPhotos.length} ảnh đã chọn?`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              for (const photoId of selectedPhotos) {
                await removePhoto(photoId, user.uid);
              }
              setSelectedPhotos([]);
              setIsSelectionMode(false);
            } catch (error) {
              Alert.alert("Lỗi", "Không thể xóa một số ảnh");
            }
          }
        }
      ]
    );
  };

  const renderPhoto = ({ item: photo }) => {
    const isSelected = selectedPhotos.includes(photo.public_id);
    
    return (
      <TouchableOpacity
        style={[
          styles.photoContainer,
          isSelected && styles.selectedPhoto
        ]}
        onPress={() => handlePhotoPress(photo)}
        onLongPress={() => {
          if (!isSelectionMode) {
            setIsSelectionMode(true);
            setSelectedPhotos([photo.public_id]);
          }
        }}
      >
        <Image
          source={{ uri: photo.secure_url }}
          style={styles.photo}
          resizeMode="cover"
        />
        
        {isSelectionMode && (
          <View style={styles.selectionOverlay}>
            <Ionicons
              name={isSelected ? "checkmark-circle" : "ellipse-outline"}
              size={24}
              color={isSelected ? theme.colors.primary : "white"}
            />
          </View>
        )}
        
        <View style={styles.photoInfo}>
          <Text style={[styles.photoDate, { color: theme.colors.textSecondary }]}>
            {new Date(photo.created_at).toLocaleDateString('vi-VN')}
          </Text>
          {photo.tags && photo.tags.length > 0 && (
            <Text style={[styles.photoTags, { color: theme.colors.textSecondary }]}>
              {photo.tags.slice(0, 2).join(", ")}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={[styles.title, { color: theme.colors.text }]}>
        Timeline ({photos.length} ảnh)
      </Text>
      
      <View style={styles.headerActions}>
        {photos.length > 0 && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={toggleSelectionMode}
          >
            <Ionicons
              name={isSelectionMode ? "close" : "checkmark-circle-outline"}
              size={24}
              color={theme.colors.primary}
            />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  const renderSelectionBar = () => {
    if (!isSelectionMode) return null;

    return (
      <View style={[styles.selectionBar, { backgroundColor: theme.colors.surface }]}>
        <Text style={[styles.selectionText, { color: theme.colors.text }]}>
          {selectedPhotos.length} ảnh đã chọn
        </Text>
        
        <View style={styles.selectionActions}>
          <TouchableOpacity
            style={styles.selectionButton}
            onPress={handleDeleteSelected}
            disabled={selectedPhotos.length === 0}
          >
            <Ionicons name="trash" size={20} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading && photos.length === 0) {
    return <Loading />;
  }

  if (photos.length === 0) {
    return (
      <EmptyState
        icon="camera-outline"
        title="Chưa có ảnh nào"
        description="Hãy chụp ảnh đầu tiên của bạn!"
        actionText="Chụp ảnh"
        onAction={() => navigation.navigate("Camera")}
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {renderHeader()}
      {renderSelectionBar()}
      
      <FlatList
        data={photos}
        renderItem={renderPhoto}
        keyExtractor={(item) => item.public_id}
        numColumns={3}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
  },
  headerActions: {
    flexDirection: "row",
  },
  actionButton: {
    padding: 8,
  },
  selectionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E5EA",
  },
  selectionText: {
    fontSize: 16,
    fontWeight: "500",
  },
  selectionActions: {
    flexDirection: "row",
  },
  selectionButton: {
    padding: 8,
  },
  listContainer: {
    paddingHorizontal: 15,
  },
  photoContainer: {
    width: ITEM_SIZE,
    height: ITEM_SIZE + 40,
    margin: 5,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#F2F2F7",
  },
  selectedPhoto: {
    borderWidth: 2,
    borderColor: "#007AFF",
  },
  photo: {
    width: "100%",
    height: ITEM_SIZE,
  },
  selectionOverlay: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 12,
    padding: 2,
  },
  photoInfo: {
    padding: 8,
    flex: 1,
  },
  photoDate: {
    fontSize: 12,
    fontWeight: "500",
  },
  photoTags: {
    fontSize: 10,
    marginTop: 2,
  },
});