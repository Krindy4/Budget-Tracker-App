import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function SetBudget() {
  const params = useLocalSearchParams();

  const month = Number(params.month);
  const year = Number(params.year);

  const [budget, setBudget] = useState("");

  const saveBudget = async () => {
    if (!budget) return;

    const data = await AsyncStorage.getItem("monthlyBudgets");
    const budgets = JSON.parse(data || "{}");

    const key = `${year}-${month}`;

    budgets[key] = Number(budget);

    await AsyncStorage.setItem("monthlyBudgets", JSON.stringify(budgets));

    router.back();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Set Monthly Budget</Text>

      <TextInput
        placeholder="Enter budget amount"
        keyboardType="numeric"
        value={budget}
        onChangeText={setBudget}
        style={styles.input}
      />

      <TouchableOpacity style={styles.button} onPress={saveBudget}>
        <Text style={styles.buttonText}>Save Budget</Text>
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
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  input: {
    backgroundColor: "white",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },

  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },

  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});
