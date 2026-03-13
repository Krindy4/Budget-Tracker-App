import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ThemeProvider } from "@/context/ThemeContext";

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <Stack
          screenOptions={{
            headerTitle: "Budget Tracker",
            headerStyle: {
              backgroundColor: "#5B5FEF",
            },
            headerTintColor: "#fff",
            headerTitleAlign: "center",
            headerShadowVisible: false,
            headerBackTitle: "Back",
            headerTitleStyle: {
              fontSize: 22,
              fontWeight: "700",
            },
          }}
        />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
