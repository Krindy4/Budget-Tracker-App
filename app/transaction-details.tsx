import { View, Text, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLocalSearchParams, useFocusEffect, router } from "expo-router";
import React from "react";

export default function TransactionDetails() {
  const params = useLocalSearchParams();
  const id = Number(params.id);

  const [transaction, setTransaction] = useState<any>(null);

  const loadTransaction = async () => {
    const data = await AsyncStorage.getItem("expenses");
    const expenses = JSON.parse(data || "[]");

    const found = expenses.find((e: any) => e.id === id);

    setTransaction(found);
  };

  const deleteTransaction = async () => {
    Alert.alert(
      "Delete Transaction",
      "Are you sure you want to delete this transaction?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            const data = await AsyncStorage.getItem("expenses");
            const expenses = JSON.parse(data || "[]");

            const updated = expenses.filter((e: any) => e.id !== id);

            await AsyncStorage.setItem("expenses", JSON.stringify(updated));

            router.replace("/history");
          },
        },
      ],
    );
  };

  useFocusEffect(
    React.useCallback(() => {
      loadTransaction();
    }, []),
  );

  if (!transaction) return null;

  const date = new Date(transaction.date).toDateString();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Transaction Details</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Amount</Text>
        <Text
          style={[
            styles.amount,
            transaction.type === "income" ? styles.income : styles.expense,
          ]}
        >
          ₹{transaction.amount}
        </Text>

        <Text style={styles.label}>Category</Text>
        <Text style={styles.value}>{transaction.category}</Text>

        <Text style={styles.label}>Note</Text>
        <Text style={styles.value}>{transaction.note || "No note"}</Text>

        <Text style={styles.label}>Date</Text>
        <Text style={styles.value}>{date}</Text>
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => router.push(`/add-expense?id=${id}`)}
      >
        <Text style={styles.editText}>Edit Transaction</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteButton} onPress={deleteTransaction}>
        <Text style={styles.deleteText}>Delete Transaction</Text>
      </TouchableOpacity>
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
    marginBottom: 20,
  },

  card: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
    marginBottom: 30,
  },

  label: {
    fontSize: 12,
    color: "#777",
    marginTop: 10,
  },

  value: {
    fontSize: 18,
    fontWeight: "500",
  },

  amount: {
    fontSize: 28,
    fontWeight: "bold",
  },

  income: {
    color: "#2ecc71",
  },

  expense: {
    color: "#ff4d4d",
  },

  editButton: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginBottom: 10,
  },

  editText: {
    color: "white",
    fontWeight: "bold",
  },

  deleteButton: {
    backgroundColor: "#ff4d4d",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  deleteText: {
    color: "white",
    fontWeight: "bold",
  },
});
