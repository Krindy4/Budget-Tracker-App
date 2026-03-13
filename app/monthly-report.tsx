import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import React from "react";

export default function MonthlyReport() {
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [transactions, setTransactions] = useState(0);
  const [topCategory, setTopCategory] = useState("");
  const [largestExpense, setLargestExpense] = useState(0);

  const loadReport = async () => {
    const data = await AsyncStorage.getItem("expenses");
    const expensesData = JSON.parse(data || "[]");

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    let incomeTotal = 0;
    let expenseTotal = 0;

    const categoryTotals: Record<string, number> = {};

    let biggest = 0;
    let count = 0;

    expensesData.forEach((item: any) => {
      const d = new Date(item.date);

      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        count++;

        if (item.type === "income") {
          incomeTotal += item.amount;
        } else {
          expenseTotal += item.amount;

          categoryTotals[item.category] =
            (categoryTotals[item.category] || 0) + item.amount;

          if (item.amount > biggest) biggest = item.amount;
        }
      }
    });

    let top = "";

    Object.keys(categoryTotals).forEach((cat) => {
      if (!top || categoryTotals[cat] > categoryTotals[top]) {
        top = cat;
      }
    });

    setIncome(incomeTotal);
    setExpenses(expenseTotal);
    setTransactions(count);
    setTopCategory(top);
    setLargestExpense(biggest);
  };

  useFocusEffect(
    React.useCallback(() => {
      loadReport();
    }, []),
  );

  const savings = income - expenses;

  const savingsRate = income > 0 ? Math.round((savings / income) * 100) : 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Monthly Report</Text>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>This Month</Text>

        <Text style={styles.stat}>Income: ₹{income}</Text>
        <Text style={styles.stat}>Expenses: ₹{expenses}</Text>
        <Text style={styles.stat}>Savings: ₹{savings}</Text>

        <Text style={styles.rate}>Savings Rate: {savingsRate}%</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Top Category</Text>
        <Text style={styles.cardValue}>{topCategory || "N/A"}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Largest Expense</Text>
        <Text style={styles.cardValue}>₹{largestExpense}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Transactions</Text>
        <Text style={styles.cardValue}>{transactions}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#EEF1FF",
    flexGrow: 1,
  },

  title: {
    fontSize: 26,
    fontWeight: "700",
    marginBottom: 20,
  },

  summaryCard: {
    backgroundColor: "#5B5FEF",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
  },

  summaryTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 10,
  },

  stat: {
    color: "white",
    fontSize: 16,
    marginBottom: 4,
  },

  rate: {
    color: "white",
    marginTop: 10,
    fontWeight: "700",
  },

  card: {
    backgroundColor: "white",
    padding: 18,
    borderRadius: 14,
    marginBottom: 15,
  },

  cardTitle: {
    fontSize: 14,
    color: "#666",
    marginBottom: 6,
  },

  cardValue: {
    fontSize: 20,
    fontWeight: "700",
  },
});
