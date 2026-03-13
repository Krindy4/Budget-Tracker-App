import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  TouchableOpacity,
  TextInput,
  SectionList,
} from "react-native";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import React from "react";
import { router } from "expo-router";
import { Swipeable } from "react-native-gesture-handler";
import { useLocalSearchParams } from "expo-router";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import * as Haptics from "expo-haptics";

type Expense = {
  id: number;
  amount: number;
  category: string;
  note: string;
  date: string;
};

export default function HistoryScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categoryIcons, setCategoryIcons] = useState<Record<string, string>>(
    {},
  );
  const [search, setSearch] = useState("");
  const [sections, setSections] = useState<any[]>([]);

  const params = useLocalSearchParams();

  const filterMonth = params.month ? Number(params.month) : null;
  const filterYear = params.year ? Number(params.year) : null;

  const loadCategoryIcons = async () => {
    const data = await AsyncStorage.getItem("categories");

    if (!data) return;

    const categories = JSON.parse(data);

    const iconMap: Record<string, string> = {};

    Object.values(categories).forEach((list: any) => {
      list.forEach((c: any) => {
        iconMap[c.name] = c.icon;
      });
    });

    setCategoryIcons(iconMap);
  };

  const loadExpenses = async () => {
    const data = await AsyncStorage.getItem("expenses");
    if (!data) return;

    const allExpenses = JSON.parse(data).reverse();

    setExpenses(allExpenses);

    buildSections(allExpenses, search);
  };

  const buildSections = (data: Expense[], searchText: string) => {
    let filtered = data;

    if (searchText.trim()) {
      const query = searchText.toLowerCase();

      filtered = data.filter((item) => {
        const date = new Date(item.date);

        const formattedDate = date.toDateString().toLowerCase();

        return (
          item.category.toLowerCase().includes(query) ||
          item.note?.toLowerCase().includes(query) ||
          item.amount.toString().includes(query) ||
          formattedDate.includes(query)
        );
      });
    }

    const grouped: Record<string, any> = {};

    filtered.forEach((item) => {
      const date = new Date(item.date);

      if (
        filterMonth !== null &&
        filterYear !== null &&
        (date.getMonth() !== filterMonth || date.getFullYear() !== filterYear)
      ) {
        return;
      }
      const month = date.toLocaleString("default", {
        month: "long",
        year: "numeric",
      });

      const day = date.toDateString();

      if (!grouped[month]) grouped[month] = {};

      if (!grouped[month][day]) grouped[month][day] = [];

      grouped[month][day].push(item);
    });

    const result = Object.keys(grouped).map((month) => ({
      title: month,
      data: Object.keys(grouped[month]).map((day) => ({
        day,
        items: grouped[month][day],
      })),
    }));

    setSections(result);
  };
  const deleteExpense = async (id: number) => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    const data = await AsyncStorage.getItem("expenses");
    const expenses = JSON.parse(data || "[]");

    const updated = expenses.filter((e: any) => e.id !== id);

    await AsyncStorage.setItem("expenses", JSON.stringify(updated));

    const reversed = updated.reverse();
    setExpenses(reversed);
    buildSections(reversed, search);
  };
  const deleteExpenses = async (id: any) => {
    Alert.alert(
      "Delete Expense",
      "Are you sure you want to delete this expense?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const data = await AsyncStorage.getItem("expenses");
            if (!data) return;

            const expenses = JSON.parse(data);

            const updatedExpenses = expenses.filter(
              (expense: { id: any }) => expense.id !== id,
            );

            await AsyncStorage.setItem(
              "expenses",
              JSON.stringify(updatedExpenses),
            );

            setExpenses(updatedExpenses.reverse());
          },
        },
      ],
    );
  };

  const exportCSV = async () => {
    const data = await AsyncStorage.getItem("expenses");
    const expenses = JSON.parse(data || "[]");

    if (expenses.length === 0) {
      Alert.alert("No data", "There are no transactions to export.");
      return;
    }

    let filteredExpenses = expenses;

    /* Apply month filter if active */

    if (filterMonth !== null && filterYear !== null) {
      filteredExpenses = expenses.filter((item: any) => {
        const date = new Date(item.date);

        return (
          date.getMonth() === filterMonth && date.getFullYear() === filterYear
        );
      });
    }

    if (filteredExpenses.length === 0) {
      Alert.alert("No data", "No transactions found for this period.");
      return;
    }

    let csv = "Date,Type,Category,Amount,Note\n";

    filteredExpenses.forEach((item: any) => {
      const date = new Date(item.date).toLocaleDateString();

      csv += `${date},${item.type},${item.category},${item.amount},"${
        item.note || ""
      }"\n`;
    });

    const fileUri = FileSystem.documentDirectory + "transactions.csv";

    await FileSystem.writeAsStringAsync(fileUri, csv);

    await Sharing.shareAsync(fileUri);
  };

  useFocusEffect(
    React.useCallback(() => {
      loadExpenses();
      loadCategoryIcons();
    }, []),
  );

  React.useEffect(() => {
    buildSections(expenses, search);
  }, [search]);

  const handleAddExpense = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/add-expense");
  };

  const renderRightActions = (id: number) => {
    Haptics.selectionAsync();
    return (
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deleteExpense(id)}
      >
        <Text style={styles.deleteText}>Delete</Text>
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item }: any) => (
    <Swipeable renderRightActions={() => renderRightActions(item.id)}>
      <TouchableOpacity
        style={styles.item}
        onPress={() => router.push(`/add-expense?id=${item.id}`)}
      >
        <Text
          style={[
            styles.amount,
            item.type === "income" ? styles.incomeAmount : styles.expenseAmount,
          ]}
        >
          ₹{item.amount}
        </Text>

        <View style={styles.categoryRow}>
          <Text style={styles.icon}>
            {categoryIcons[item.category] || "📦"}
          </Text>
          <Text style={styles.category}>{item.category}</Text>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {filterMonth !== null
          ? new Date(filterYear!, filterMonth).toLocaleString("default", {
              month: "long",
              year: "numeric",
            }) + " Expenses"
          : "Expense History"}
      </Text>
      <TouchableOpacity style={styles.exportCard} onPress={exportCSV}>
        <View style={styles.exportRow}>
          <Text style={styles.exportIcon}>📄</Text>

          <View style={{ flex: 1 }}>
            <Text style={styles.exportTitle}>
              {filterMonth !== null
                ? "Export This Month"
                : "Export All Transactions"}
            </Text>

            <Text style={styles.exportSubtitle}>
              Download transactions as CSV file
            </Text>
          </View>

          <Text style={styles.exportArrow}>›</Text>
        </View>
      </TouchableOpacity>
      <TextInput
        placeholder="Search category, note, amount or date..."
        placeholderTextColor="#888"
        style={styles.search}
        value={search}
        onChangeText={setSearch}
      />

      {search.length > 0 && (
        <TouchableOpacity onPress={() => setSearch("")}>
          <Text style={{ color: "#007AFF", marginBottom: 10 }}>Clear</Text>
        </TouchableOpacity>
      )}
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.day}
        renderSectionHeader={({ section }) => (
          <Text style={styles.monthHeader}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <View>
            <Text style={styles.dayHeader}>{item.day}</Text>

            {item.items.map((expense: any) => (
              <Swipeable
                key={expense.id}
                renderRightActions={() => renderRightActions(expense.id)}
              >
                <TouchableOpacity
                  style={styles.item}
                  onPress={() =>
                    router.push(`/transaction-details?id=${expense.id}`)
                  }
                >
                  <Text
                    style={[
                      styles.amount,
                      expense.type === "income"
                        ? styles.incomeAmount
                        : styles.expenseAmount,
                    ]}
                  >
                    ₹{expense.amount}
                  </Text>

                  <View style={styles.categoryRow}>
                    <Text style={styles.icon}>
                      {categoryIcons[expense.category] || "📦"}
                    </Text>
                    <Text style={styles.category}>{expense.category}</Text>
                  </View>
                </TouchableOpacity>
              </Swipeable>
            ))}
          </View>
        )}
      />
      <TouchableOpacity style={styles.fab} onPress={handleAddExpense}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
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
    fontWeight: "bold",
    marginBottom: 20,
  },
  item: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: "#5B5FEF",
  },
  amount: {
    fontSize: 18,
    fontWeight: "bold",
  },
  incomeAmount: {
    color: "#22C55E",
    fontWeight: "700",
  },
  expenseAmount: {
    color: "#EF4444",
    fontWeight: "700",
  },
  category: {
    fontSize: 16,
  },
  note: {
    fontSize: 12,
    color: "gray",
  },
  deleteButton: {
    backgroundColor: "#5B5FEF",
    justifyContent: "center",
    alignItems: "center",
    width: 90,
    borderRadius: 10,
    marginBottom: 10,
  },

  deleteText: {
    color: "white",
    fontWeight: "bold",
  },

  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  icon: {
    fontSize: 20,
    marginRight: 6,
  },
  /* Floating Button */
  fab: {
    position: "absolute",
    bottom: 40,
    right: 20,
    backgroundColor: "#5B5FEF",
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
  },
  fabText: {
    fontSize: 30,
    color: "white",
    fontWeight: "bold",
  },

  search: {
    backgroundColor: "#FFFFFF",
    padding: 12,
    borderRadius: 14,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#E0E4FF",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  monthHeader: {
    fontSize: 18,
    fontWeight: "700",
    marginTop: 10,
    marginBottom: 8,
    color: "#374151",
  },

  dayHeader: {
    fontSize: 13,
    color: "#6B7280",
    marginBottom: 6,
    marginLeft: 4,
  },
  exportButton: {
    backgroundColor: "#007AFF",
    padding: 10,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 15,
  },

  exportText: {
    color: "white",
    fontWeight: "bold",
  },
  exportCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 16,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 4,
    borderLeftWidth: 4,
    borderLeftColor: "#5B5FEF",
  },

  exportRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  exportIcon: {
    fontSize: 22,
    marginRight: 12,
  },

  exportTitle: {
    fontSize: 16,
    fontWeight: "600",
  },

  exportSubtitle: {
    fontSize: 12,
    color: "#777",
  },

  exportArrow: {
    fontSize: 22,
    color: "#aaa",
  },
});
