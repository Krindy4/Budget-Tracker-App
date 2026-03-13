import { View, Text, StyleSheet, FlatList } from "react-native";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import React from "react";

type CategoryItem = {
  name: string;
  amount: number;
  icon: string;
  percent: number;
  color: string;
};

const barColors = [
  "#FF6384",
  "#36A2EB",
  "#FFCE56",
  "#4BC0C0",
  "#9966FF",
  "#FF9F40",
  "#2ECC71",
  "#F1C40F",
];

export default function CategoryAnalytics() {
  const [data, setData] = useState<CategoryItem[]>([]);

  const loadAnalytics = async () => {
    const expenseData = await AsyncStorage.getItem("expenses");
    const categoryData = await AsyncStorage.getItem("categories");

    const expenses = JSON.parse(expenseData || "[]");
    const categories = JSON.parse(categoryData || "{}");

    const iconMap: Record<string, string> = {};

    Object.values(categories).forEach((list: any) => {
      list.forEach((c: any) => {
        iconMap[c.name] = c.icon;
      });
    });

    const totals: Record<string, number> = {};

    let totalSpent = 0;

    expenses.forEach((item: any) => {
      if (item.type !== "expense") return;

      totals[item.category] = (totals[item.category] || 0) + item.amount;

      totalSpent += item.amount;
    });

    const result: CategoryItem[] = Object.keys(totals).map((key, index) => ({
      name: key,
      amount: totals[key],
      icon: iconMap[key] || "📦",
      percent: Math.round((totals[key] / totalSpent) * 100),
      color: barColors[index % barColors.length],
    }));

    result.sort((a, b) => b.amount - a.amount);

    setData(result);
  };

  useFocusEffect(
    React.useCallback(() => {
      loadAnalytics();
    }, []),
  );

  const renderItem = ({ item }: any) => {
    return (
      <View style={styles.item}>
        <View style={styles.row}>
          <Text style={styles.icon}>{item.icon}</Text>

          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.percent}>{item.percent}% of spending</Text>
          </View>

          <Text style={styles.amount}>₹{item.amount}</Text>
        </View>

        <View style={styles.barBackground}>
          <View
            style={[
              styles.barFill,
              {
                width: `${item.percent}%`,
                backgroundColor: item.color,
              },
            ]}
          />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Category Analytics</Text>

      <FlatList
        data={data}
        keyExtractor={(item) => item.name}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={{ alignItems: "center", marginTop: 80 }}>
            <Text style={{ fontSize: 50 }}>📊</Text>

            <Text
              style={{
                fontSize: 20,
                fontWeight: "600",
                marginTop: 10,
                color: "#374151",
              }}
            >
              No analytics yet
            </Text>

            <Text
              style={{
                color: "#6B7280",
                marginTop: 5,
              }}
            >
              Add some expenses to see category insights
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#EEF1FF",
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 20,
    color: "#374151",
  },

  item: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 4,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },

  icon: {
    fontSize: 22,
    marginRight: 10,
  },

  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },

  right: {
    position: "absolute",
    right: 15,
    top: 15,
    alignItems: "flex-end",
  },

  amount: {
    fontSize: 17,
    fontWeight: "700",
    color: "#5B5FEF",
  },

  percent: {
    fontSize: 12,
    color: "#6B7280",
  },

  barBackground: {
    height: 10,
    backgroundColor: "#E5E7EB",
    borderRadius: 8,
    marginTop: 12,
    overflow: "hidden",
  },

  barFill: {
    height: 10,
    borderRadius: 8,
  },
});
