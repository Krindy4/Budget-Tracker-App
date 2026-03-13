import { View, Text, StyleSheet, TextInput, TouchableOpacity, Modal, FlatList } from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, router } from "expo-router";

const categories = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Entertainment",
];

export default function EditExpense() {
  const { id } = useLocalSearchParams();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [note, setNote] = useState("");
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  useEffect(() => {
    loadExpense();
  }, []);

  const loadExpense = async () => {
    const data = await AsyncStorage.getItem("expenses");
    const expenses = JSON.parse(data || "[]");

    const expense = expenses.find((e: any) => e.id.toString() === id);

    if (!expense) return;

    setAmount(expense.amount.toString());
    setCategory(expense.category);
    setNote(expense.note);
  };

  const updateExpense = async () => {
    const data = await AsyncStorage.getItem("expenses");
    const expenses = JSON.parse(data || "[]");

    const updated = expenses.map((e: any) =>
      e.id.toString() === id
        ? { ...e, amount: Number(amount), category, note }
        : e
    );

    await AsyncStorage.setItem("expenses", JSON.stringify(updated));

    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Edit Expense</Text>

      <TextInput
        style={styles.input}
        value={amount}
        onChangeText={setAmount}
        keyboardType="numeric"
        placeholder="Amount"
        placeholderTextColor="#888"
      />

      <Text style={styles.label}>Category</Text>

      <TouchableOpacity
        style={styles.dropdown}
        onPress={() => setShowCategoryModal(true)}
      >
        <Text style={styles.dropdownText}>
          {category || "Select Category"}
        </Text>
      </TouchableOpacity>

      <TextInput
        style={styles.input}
        value={note}
        onChangeText={setNote}
        placeholder="Note"
        placeholderTextColor="#888"
      />

      <TouchableOpacity style={styles.button} onPress={updateExpense}>
        <Text style={styles.buttonText}>Save Changes</Text>
      </TouchableOpacity>

      {/* CATEGORY MODAL */}

      <Modal visible={showCategoryModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>

            <Text style={styles.modalTitle}>Select Category</Text>

            <FlatList
              data={categories}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.categoryItem}
                  onPress={() => {
                    setCategory(item);
                    setShowCategoryModal(false);
                  }}
                >
                  <Text style={styles.categoryText}>{item}</Text>
                </TouchableOpacity>
              )}
            />

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowCategoryModal(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 30,
  },

  input: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
    color: "black",
  },

  label: {
    fontSize: 14,
    marginBottom: 5,
    color: "#555",
  },

  dropdown: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },

  dropdownText: {
    fontSize: 16,
  },

  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },

  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
  },

  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.3)",
  },

  modalContent: {
    backgroundColor: "white",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
  },

  categoryItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },

  categoryText: {
    fontSize: 16,
  },

  cancelButton: {
    marginTop: 10,
    alignItems: "center",
  },

  cancelText: {
    color: "red",
    fontSize: 16,
  },
});