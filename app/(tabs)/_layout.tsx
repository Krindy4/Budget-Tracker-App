import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: "#5B5FEF",
        },
        headerShown: false,
        headerTintColor: "#fff",
        tabBarActiveTintColor: "#ffffff",
        tabBarInactiveTintColor: "#C7C9FF",
        tabBarStyle: {
          backgroundColor: "#5B5FEF",
          borderTopWidth: 0,
          height: 70,
          paddingBottom: 10,
          paddingTop: 5,
          elevation: 10,
          borderTopColor: "transparent",
        },
        tabBarLabelStyle: {
          fontWeight: "600",
          fontSize: 12,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pie-chart" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="history"
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate("history");
          },
        })}
        options={{
          title: "History",

          tabBarIcon: ({ color, size }) => (
            <Ionicons name="list" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="category-analytics"
        options={{
          title: "Analytics",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="bar-chart" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
