import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "./context/AuthContext";
import { PhotoProvider } from "./context/PhotoContext";
import { LocationProvider } from "./context/LocationContext";
import { ThemeProvider } from "./context/ThemeContext";
import AppNavigator from "./navigation/AppNavigator";

export default function App() {
  return (
    <AuthProvider>
      <PhotoProvider>
        <LocationProvider>
          <ThemeProvider>
            <NavigationContainer>
              <StatusBar style="auto" />
              <AppNavigator />
            </NavigationContainer>
          </ThemeProvider>
        </LocationProvider>
      </PhotoProvider>
    </AuthProvider>
  );
}