import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
} from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { Calendar } from "react-native-calendars";
import { Keyboard, TouchableWithoutFeedback } from "react-native";
import { useFocusEffect } from "expo-router";
import React from "react";
import * as Haptics from "expo-haptics";

export default function AddExpense() {
  const params = useLocalSearchParams();
  const returnModal = params.returnModal;
  const paramType = params.type as "expense" | "income" | undefined;

  const editId = params.id as string | undefined;
  const isEditMode = !!editId;

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [type, setType] = useState<"expense" | "income">("expense");
  const [categories, setCategories] = useState<any[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [date, setDate] = useState(new Date());
  const [showCalendar, setShowCalendar] = useState(false);

  /* LOAD EXPENSE */

  const loadExpense = async () => {
    if (!editId) return;

    const data = await AsyncStorage.getItem("expenses");
    const expenses = JSON.parse(data || "[]");

    const expense = expenses.find((e: any) => e.id.toString() === editId);

    if (!expense) return;

    setAmount(expense.amount.toString());
    setCategory(expense.category);
    setNote(expense.note);
    setType(expense.type);
    setDate(new Date(expense.date));

    loadCategories(expense.type);
  };

  /* LOAD CATEGORIES */

  const loadCategories = async (activeType?: "expense" | "income") => {
    const data = await AsyncStorage.getItem("categories");
    const categoriesObj = JSON.parse(data || "{}");

    const t = activeType || type;

    setCategories(categoriesObj[t] || []);
  };

  /* INITIAL LOAD */

  useEffect(() => {
    if (isEditMode) {
      loadExpense();
    } else {
      loadCategories(type);
    }
  }, []);

  useEffect(() => {
    if (paramType) {
      setType(paramType);
      loadCategories(paramType);
    }

    if (returnModal) {
      setTimeout(() => {
        setShowCategoryModal(true);
      }, 200);
    }
  }, [paramType, returnModal]);

  useFocusEffect(
    React.useCallback(() => {
      loadCategories(type);
    }, [type]),
  );
  /* RELOAD CATEGORIES WHEN TYPE CHANGES */

  useFocusEffect(
    React.useCallback(() => {
      loadCategories(type);
    }, [type]),
  );

  /* CHANGE TYPE */

  const changeType = (newType: "expense" | "income") => {
    setType(newType);
    setCategory("");
  };

  /* SAVE */

  const handleSave = async () => {
    if (!amount || Number(amount) <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      alert("Please enter a valid amount");
      return;
    }

    if (!category) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      alert("Please select a category");
      return;
    }

    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const data = await AsyncStorage.getItem("expenses");
    const expenses = JSON.parse(data || "[]");

    if (isEditMode) {
      const updated = expenses.map((e: any) =>
        e.id.toString() === editId
          ? {
              ...e,
              amount: Number(amount),
              category,
              note,
              type,
              date: date.toISOString(),
            }
          : e,
      );

      await AsyncStorage.setItem("expenses", JSON.stringify(updated));
    } else {
      const newExpense = {
        id: Date.now(),
        type,
        amount: Number(amount),
        category,
        note,
        date: date.toISOString(),
      };

      expenses.push(newExpense);

      await AsyncStorage.setItem("expenses", JSON.stringify(expenses));
    }

    router.back();
  };

  function formatDisplayDate(date: Date) {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === yesterday.toDateString()) return "Yesterday";

    return date.toDateString();
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <Text style={styles.title}>
          {isEditMode ? "Edit Transaction" : "Add Transaction"}
        </Text>

        {/* TYPE SWITCH */}

        <View style={styles.typeContainer}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              type === "expense" && styles.activeExpense,
            ]}
            onPress={() => changeType("expense")}
          >
            <Text style={styles.typeText}>Expense</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              type === "income" && styles.activeIncome,
            ]}
            onPress={() => changeType("income")}
          >
            <Text style={styles.typeText}>Income</Text>
          </TouchableOpacity>
        </View>

        {/* AMOUNT */}

        <TextInput
          placeholder="Enter amount"
          placeholderTextColor="#888"
          keyboardType="numeric"
          style={styles.input}
          value={amount}
          returnKeyType="done"
          onSubmitEditing={() => Keyboard.dismiss()}
          onChangeText={setAmount}
        />

        {/* CATEGORY */}

        <Text style={styles.label}>Category</Text>

        <TouchableOpacity
          style={styles.dropdown}
          onPress={() => setShowCategoryModal(true)}
        >
          <Text style={styles.dropdownText}>
            {category || "Select Category"}
          </Text>
        </TouchableOpacity>

        {/* NOTE */}

        <TextInput
          placeholder="Note"
          placeholderTextColor="#888"
          style={styles.input}
          value={note}
          returnKeyType="done"
          onSubmitEditing={() => Keyboard.dismiss()}
          onChangeText={setNote}
        />

        <Text style={styles.label}>Date</Text>

        <View style={styles.dateBox}>
          <TouchableOpacity
            onPress={() => {
              const newDate = new Date(date);
              newDate.setDate(newDate.getDate() - 1);
              setDate(newDate);
            }}
          >
            <Text style={styles.dateArrow}>{"<"}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={{ flex: 1, alignItems: "center" }}
            onPress={() => setShowCalendar(true)}
          >
            <Text style={styles.dropdownText}>{formatDisplayDate(date)}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            disabled={date.toDateString() === new Date().toDateString()}
            onPress={() => {
              const tomorrow = new Date(date);
              tomorrow.setDate(tomorrow.getDate() + 1);
              setDate(tomorrow);
            }}
          >
            <Text
              style={[
                styles.dateArrow,
                date.toDateString() === new Date().toDateString() && {
                  color: "#ccc",
                },
              ]}
            >
              {">"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* SAVE BUTTON */}

        <TouchableOpacity
          style={[
            styles.button,
            (!amount || !category) && { backgroundColor: "#ccc" },
          ]}
          disabled={!amount || !category}
          onPress={handleSave}
        >
          <Text style={styles.buttonText}>
            {isEditMode ? "Update Transaction" : "Add Transaction"}
          </Text>
        </TouchableOpacity>

        {/* CATEGORY MODAL */}

        <Modal visible={showCategoryModal} transparent animationType="slide">
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Select Category</Text>

              <FlatList
                data={categories}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                  <View style={styles.categoryItem}>
                    {/* EDIT CATEGORY */}

                    <TouchableOpacity
                      onPress={() => {
                        setShowCategoryModal(false);
                        router.push(
                          `/add-category?type=${type}&name=${item.name}&icon=${item.icon}&returnModal=true`,
                        );
                      }}
                    >
                      <Text style={styles.categoryIcon}>{item.icon}</Text>
                    </TouchableOpacity>

                    {/* SELECT CATEGORY */}

                    <TouchableOpacity
                      style={{ flex: 1 }}
                      onPress={() => {
                        setCategory(item.name);
                        setShowCategoryModal(false);
                      }}
                    >
                      <Text style={styles.categoryText}>{item.name}</Text>
                    </TouchableOpacity>
                  </View>
                )}
              />

              <TouchableOpacity
                style={styles.addCategoryButton}
                onPress={() => {
                  setShowCategoryModal(false);
                  router.push(`/add-category?type=${type}&returnModal=true`);
                }}
              >
                <Text style={styles.addCategoryText}>+ Add Category</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCategoryModal(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <Modal visible={showCalendar} transparent animationType="slide">
          <View style={styles.modalContainer}>
            <View style={styles.calendarModal}>
              <Calendar
                maxDate={new Date().toISOString().split("T")[0]}
                onDayPress={(day) => {
                  setDate(new Date(day.dateString));
                  setShowCalendar(false);
                }}
                markedDates={{
                  [date.toISOString().split("T")[0]]: {
                    selected: true,
                    selectedColor: "#007AFF",
                  },
                }}
              />

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowCalendar(false)}
              >
                <Text style={styles.cancelText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </TouchableWithoutFeedback>
  );
}

/* STYLES (UNCHANGED) */

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#EEF1FF" },
  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 25,
    color: "#374151",
  },
  input: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E0E4FF",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  label: { fontSize: 14, marginBottom: 5, color: "#555" },
  dropdown: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E0E4FF",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  dropdownText: { fontSize: 16 },
  button: {
    backgroundColor: "#5B5FEF",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#5B5FEF",
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 6,
  },
  buttonText: { color: "white", fontSize: 16, fontWeight: "bold" },
  typeContainer: { flexDirection: "row", marginBottom: 20 },
  typeButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    marginRight: 10,
  },
  activeExpense: { backgroundColor: "#EF4444" },
  activeIncome: { backgroundColor: "#22C55E" },
  typeText: { color: "white", fontWeight: "bold" },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  modalContent: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "65%",
  },
  modalTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 15 },
  categoryItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  categoryIcon: { fontSize: 22, marginRight: 10 },
  categoryText: { fontSize: 16 },
  addCategoryButton: { marginTop: 10 },
  addCategoryText: { color: "#007AFF", fontWeight: "bold" },
  cancelButton: { marginTop: 10, alignItems: "center" },
  cancelText: { color: "red", fontSize: 16 },
  dateContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 15,
  },

  dateBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E0E4FF",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  dateArrow: {
    fontSize: 22,
    fontWeight: "bold",
    paddingHorizontal: 10,
  },
  calendarModal: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
});
