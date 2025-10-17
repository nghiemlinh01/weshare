// Complete Friend Service for managing friends and user interactions
import AsyncStorage from "@react-native-async-storage/async-storage";

const FRIENDS_KEY = "friends";
const USERS_KEY = "users";

// Mock user database - in real app, this would be a backend API
const mockUsers = [
  {
    uid: "user1",
    email: "john@example.com",
    displayName: "John Doe",
    avatar: "https://via.placeholder.com/100x100?text=JD",
    lastSeen: new Date().toISOString(),
  },
  {
    uid: "user2", 
    email: "jane@example.com",
    displayName: "Jane Smith",
    avatar: "https://via.placeholder.com/100x100?text=JS",
    lastSeen: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
  },
  {
    uid: "user3",
    email: "bob@example.com", 
    displayName: "Bob Wilson",
    avatar: "https://via.placeholder.com/100x100?text=BW",
    lastSeen: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
  },
];

export async function getFriends(userId) {
  try {
    const friendsData = await AsyncStorage.getItem(`${FRIENDS_KEY}_${userId}`);
    if (!friendsData) return [];
    
    const friends = JSON.parse(friendsData);
    
    // Merge with user data
    return friends.map(friendId => 
      mockUsers.find(user => user.uid === friendId)
    ).filter(Boolean);
  } catch (error) {
    console.error("Error getting friends:", error);
    return [];
  }
}

export async function addFriend(userId, friendId) {
  try {
    const friendsData = await AsyncStorage.getItem(`${FRIENDS_KEY}_${userId}`);
    const friends = friendsData ? JSON.parse(friendsData) : [];
    
    if (!friends.includes(friendId)) {
      friends.push(friendId);
      await AsyncStorage.setItem(`${FRIENDS_KEY}_${userId}`, JSON.stringify(friends));
    }
    
    return true;
  } catch (error) {
    console.error("Error adding friend:", error);
    throw error;
  }
}

export async function removeFriend(userId, friendId) {
  try {
    const friendsData = await AsyncStorage.getItem(`${FRIENDS_KEY}_${userId}`);
    if (!friendsData) return;
    
    const friends = JSON.parse(friendsData);
    const updatedFriends = friends.filter(id => id !== friendId);
    
    await AsyncStorage.setItem(`${FRIENDS_KEY}_${userId}`, JSON.stringify(updatedFriends));
    return true;
  } catch (error) {
    console.error("Error removing friend:", error);
    throw error;
  }
}

export async function searchUsers(query, currentUserId) {
  try {
    const searchTerm = query.toLowerCase();
    
    // Filter out current user and existing friends
    const friends = await getFriends(currentUserId);
    const friendIds = friends.map(friend => friend.uid);
    
    const results = mockUsers.filter(user => 
      user.uid !== currentUserId &&
      !friendIds.includes(user.uid) &&
      (user.email.toLowerCase().includes(searchTerm) ||
       user.displayName.toLowerCase().includes(searchTerm))
    );
    
    return results;
  } catch (error) {
    console.error("Error searching users:", error);
    return [];
  }
}

export async function getUserById(userId) {
  try {
    return mockUsers.find(user => user.uid === userId) || null;
  } catch (error) {
    console.error("Error getting user by ID:", error);
    return null;
  }
}

export async function updateUserProfile(userId, profileData) {
  try {
    // In real app, this would update the backend
    const userIndex = mockUsers.findIndex(user => user.uid === userId);
    if (userIndex !== -1) {
      mockUsers[userIndex] = { ...mockUsers[userIndex], ...profileData };
    }
    return true;
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
}

export async function getFriendRequests(userId) {
  try {
    // Mock implementation - in real app, this would come from backend
    return [];
  } catch (error) {
    console.error("Error getting friend requests:", error);
    return [];
  }
}

export async function sendFriendRequest(userId, friendId) {
  try {
    // Mock implementation - in real app, this would send to backend
    return true;
  } catch (error) {
    console.error("Error sending friend request:", error);
    throw error;
  }
}

export async function acceptFriendRequest(userId, requestId) {
  try {
    // Mock implementation - in real app, this would update backend
    return true;
  } catch (error) {
    console.error("Error accepting friend request:", error);
    throw error;
  }
}

export async function declineFriendRequest(userId, requestId) {
  try {
    // Mock implementation - in real app, this would update backend
    return true;
  } catch (error) {
    console.error("Error declining friend request:", error);
    throw error;
  }
}