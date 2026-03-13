import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";
import React from "react";
import { PieChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";
import AnimatedNumber from "@/components/AnimatedNumbers";
import { Animated } from "react-native";
import { LineChart } from "react-native-chart-kit";
import * as Haptics from "expo-haptics";

type ChartItem = {
  name: string;
  amount: number;
  color: string;
  legendFontColor: string;
  legendFontSize: number;
};

const chartColors = [
  "#5B5FEF", // purple (app theme)
  "#FF7A59", // orange
  "#22C55E", // green
  "#F59E0B", // amber
  "#36A2EB", // blue
  "#EF4444", // red
  "#14B8A6", // teal
  "#A855F7", // violet
  "#F97316", // dark orange
  "#84CC16", // lime
  "#06B6D4", // cyan
  "#EC4899", // pink
  "#10B981", // emerald
  "#8B5CF6", // deep purple
  "#EAB308", // yellow
];
export default function HomeScreen() {
  const [totalSpent, setTotalSpent] = useState(0);
  const [chartData, setChartData] = useState<ChartItem[]>([]);
  const [expenseCount, setExpenseCount] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [progress, setProgress] = useState(0);
  const animatedProgress = useState(new Animated.Value(0))[0];
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [trendData, setTrendData] = useState<number[]>([]);
  const [trendLabels, setTrendLabels] = useState<string[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [topCategory, setTopCategory] = useState({
    name: "",
    amount: 0,
  });
  const [lastMonthSpent, setLastMonthSpent] = useState(0);
  const [largestExpense, setLargestExpense] = useState({
    amount: 0,
    category: "",
  });
  const [weeklyData, setWeeklyData] = useState<number[]>([]);
  const [weeklyLabels, setWeeklyLabels] = useState<string[]>([]);

  const hasExpenses = chartData.length > 0;
  const percentChange =
    lastMonthSpent > 0
      ? Math.round(((totalSpent - lastMonthSpent) / lastMonthSpent) * 100)
      : 0;
  const budgetUsage =
    monthlyBudget > 0 ? Math.round((totalSpent / monthlyBudget) * 100) : 0;

  const isNearLimit =
    monthlyBudget > 0 && budgetUsage >= 80 && budgetUsage < 100;
  const isOverLimit = monthlyBudget > 0 && budgetUsage >= 100;
  const handleAddExpense = () => {
    router.push("/add-expense");
  };

  const loadExpenses = async () => {
    const data = await AsyncStorage.getItem("expenses");
    const expenses = JSON.parse(data || "[]");
    const budgetData = await AsyncStorage.getItem("monthlyBudgets");
    const budgets = JSON.parse(budgetData || "{}");

    const key = `${selectedYear}-${selectedMonth}`;

    setMonthlyBudget(budgets[key] || 0);

    setExpenseCount(expenses.length);

    let income = 0;
    let expense = 0;

    const totals: Record<string, number> = {};
    const dailyTotals: Record<number, number> = {};
    const weeklyTotals: Record<string, number> = {};
    let lastMonthExpense = 0;

    let biggestExpense = {
      amount: 0,
      category: "",
    };
    expenses.forEach((item: any) => {
      const transactionDate = new Date(item.date);

      const isCurrentMonth =
        transactionDate.getMonth() === selectedMonth &&
        transactionDate.getFullYear() === selectedYear;

      const lastMonth = selectedMonth === 0 ? 11 : selectedMonth - 1;

      const lastMonthYear =
        selectedMonth === 0 ? selectedYear - 1 : selectedYear;

      const isLastMonth =
        transactionDate.getMonth() === lastMonth &&
        transactionDate.getFullYear() === lastMonthYear;

      if (isLastMonth && item.type === "expense") {
        lastMonthExpense += item.amount;
      }

      if (!isCurrentMonth) return;

      if (item.type === "income") {
        income += item.amount;
      } else {
        expense += item.amount;

        totals[item.category] = (totals[item.category] || 0) + item.amount;

        const day = transactionDate.getDate();
        dailyTotals[day] = (dailyTotals[day] || 0) + item.amount;
        const dateKey = transactionDate.toISOString().split("T")[0];

        weeklyTotals[dateKey] = (weeklyTotals[dateKey] || 0) + item.amount;

        if (item.amount > biggestExpense.amount) {
          biggestExpense = {
            amount: item.amount,
            category: item.category,
          };
        }
      }
    });

    setTotalIncome(income);
    setTotalSpent(expense);
    setRemaining(income - expense);
    setLastMonthSpent(lastMonthExpense);
    setLargestExpense(biggestExpense);

    /* PROGRESS */

    const newProgress = income > 0 ? Math.min(expense / income, 1) : 0;

    setProgress(newProgress);

    /* PIE CHART */
    /* TOP CATEGORY */

    let maxCategory = "";
    let maxAmount = 0;

    Object.keys(totals).forEach((cat) => {
      if (totals[cat] > maxAmount) {
        maxAmount = totals[cat];
        maxCategory = cat;
      }
    });

    setTopCategory({
      name: maxCategory,
      amount: maxAmount,
    });

    const chart: ChartItem[] = Object.keys(totals).map((key, index) => ({
      name: key,
      amount: totals[key],
      color: chartColors[index % chartColors.length],
      legendFontColor: "#333",
      legendFontSize: 12,
    }));

    setChartData(chart);

    /* DAILY TREND DATA */

    const labels: string[] = [];
    const dataPoints: number[] = [];

    const sortedDays = Object.keys(dailyTotals)
      .map(Number)
      .sort((a, b) => a - b);

    sortedDays.forEach((day) => {
      labels.push(day.toString());
      dataPoints.push(dailyTotals[day]);
    });

    setTrendLabels(labels);
    setTrendData(dataPoints);

    /* WEEKLY TREND DATA */

    const weekLabels: string[] = [];
    const weekValues: number[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const key = date.toISOString().split("T")[0];

      weekLabels.push(date.toLocaleDateString("default", { weekday: "short" }));

      weekValues.push(weeklyTotals[key] || 0);
    }

    setWeeklyLabels(weekLabels);
    setWeeklyData(weekValues);
  };

  const setBudget = async () => {
    router.push({
      pathname: "/set-budget",
      params: {
        month: selectedMonth,
        year: selectedYear,
      },
    });
  };

  useFocusEffect(
    React.useCallback(() => {
      loadExpenses();
    }, [selectedMonth, selectedYear]),
  );

  React.useEffect(() => {
    if (totalSpent > monthlyBudget) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [totalSpent]);
  React.useEffect(() => {
    Animated.timing(animatedProgress, {
      toValue: progress,
      duration: 600,
      useNativeDriver: false,
    }).start();
  }, [progress]);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* <Text style={styles.title}>Budget Tracker</Text> */}
        <View style={styles.monthSelector}>
          <TouchableOpacity
            onPress={() =>
              setSelectedMonth((prev) => (prev === 0 ? 11 : prev - 1))
            }
          >
            <Text style={styles.monthArrow}>◀</Text>
          </TouchableOpacity>

          <Text style={styles.monthText}>
            {new Date(selectedYear, selectedMonth).toLocaleString("default", {
              month: "long",
              year: "numeric",
            })}
          </Text>

          <TouchableOpacity
            onPress={() =>
              setSelectedMonth((prev) => (prev === 11 ? 0 : prev + 1))
            }
          >
            <Text style={styles.monthArrow}>▶</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.cardsContainer}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Total Income</Text>
            <AnimatedNumber value={totalIncome} />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Remaining</Text>
            <AnimatedNumber value={remaining} />
          </View>
        </View>
        <View style={styles.cardsContainer}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Total Spent</Text>
            <AnimatedNumber value={totalSpent} />
          </View>

          <TouchableOpacity
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: "/history",
                params: {
                  month: selectedMonth,
                  year: selectedYear,
                },
              })
            }
          >
            <Text style={styles.cardTitle}>Expenses</Text>
            <Text style={styles.cardValue}>{expenseCount}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.budgetCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Monthly Budget</Text>

            <Text style={styles.budgetAmount}>
              {monthlyBudget ? `₹${monthlyBudget}` : "Not set"}
            </Text>
          </View>

          <TouchableOpacity onPress={setBudget}>
            <Text style={styles.setBudget}>Set</Text>
          </TouchableOpacity>
        </View>
        {monthlyBudget > 0 && (
          <View style={styles.budgetProgress}>
            <Text style={styles.budgetText}>
              ₹{totalSpent} / ₹{monthlyBudget}
            </Text>

            {totalSpent > monthlyBudget && (
              <Text style={styles.budgetWarning}>⚠ Budget exceeded</Text>
            )}
          </View>
        )}
        {isNearLimit && (
          <View style={styles.warningCard}>
            <Text style={styles.warningText}>
              ⚠ You have used {budgetUsage}% of your monthly budget
            </Text>
          </View>
        )}

        {isOverLimit && (
          <View style={styles.dangerCard}>
            <Text style={styles.dangerText}>
              🚨 You have exceeded your monthly budget!
            </Text>
          </View>
        )}

        {/* Spending Progress */}
        {hasExpenses ? (
          <>
            <View style={styles.progressContainer}>
              <Text style={styles.progressTitle}>Spending Progress</Text>

              <View style={styles.progressBarBackground}>
                <Animated.View
                  style={[
                    styles.progressBarSpent,
                    {
                      flex: animatedProgress,
                    },
                  ]}
                />

                <Animated.View
                  style={[
                    styles.progressBarRemaining,
                    {
                      flex: animatedProgress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 0],
                      }),
                    },
                  ]}
                />
              </View>

              <Text style={styles.progressText}>
                {Math.round(progress * 100)}% of income spent
              </Text>
            </View>

            <View style={styles.topCategoryCard}>
              <Text style={styles.cardTitle}>Top Spending Category</Text>

              {topCategory.name ? (
                <>
                  <Text style={styles.topCategoryName}>{topCategory.name}</Text>
                  <Text style={styles.topCategoryAmount}>
                    ₹{topCategory.amount}
                  </Text>
                </>
              ) : (
                <Text style={styles.noCategory}>No expenses yet</Text>
              )}
            </View>

            <View style={styles.insightsCard}>
              <Text style={styles.insightTitle}>Spending Insights</Text>

              {lastMonthSpent > 0 && (
                <Text style={styles.insightText}>
                  📈 You spent {Math.abs(percentChange)}%
                  {percentChange >= 0 ? " more" : " less"} than last month
                </Text>
              )}

              {topCategory.name && (
                <Text style={styles.insightText}>
                  🍔 {topCategory.name} is your top category
                </Text>
              )}

              {largestExpense.amount > 0 && (
                <Text style={styles.insightText}>
                  💸 Largest expense was ₹{largestExpense.amount} on{" "}
                  {largestExpense.category}
                </Text>
              )}
            </View>

            <Text style={styles.chartTitle}>Expense Breakdown</Text>
            {chartData.length > 0 && (
              <PieChart
                data={chartData}
                width={Dimensions.get("window").width - 40}
                height={220}
                accessor="amount"
                backgroundColor="transparent"
                paddingLeft="15"
                chartConfig={{
                  backgroundGradientFrom: "#ffffff",
                  backgroundGradientTo: "#ffffff",
                  color: () => "#000",
                }}
              />
            )}

            <TouchableOpacity
              style={styles.analyticsButton}
              onPress={() => router.push("/category-analytics")}
            >
              <Text style={styles.analyticsText}>View Category Analytics</Text>
            </TouchableOpacity>

            <Text style={styles.chartTitle}>Weekly Spending</Text>

            {weeklyData.length > 0 && (
              <LineChart
                data={{
                  labels: weeklyLabels,
                  datasets: [
                    {
                      data: weeklyData,
                    },
                  ],
                }}
                width={Dimensions.get("window").width - 40}
                height={220}
                chartConfig={{
                  backgroundGradientFrom: "#ffffff",
                  backgroundGradientTo: "#ffffff",
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
                  labelColor: () => "#333",
                  propsForDots: {
                    r: "5",
                    strokeWidth: "2",
                    stroke: "#FF6384",
                  },
                }}
                bezier
                style={{
                  borderRadius: 16,
                  marginBottom: 20,
                }}
              />
            )}

            <Text style={styles.chartTitle}>Monthly Spending</Text>

            {trendData.length > 0 && (
              <LineChart
                data={{
                  labels: trendLabels,
                  datasets: [
                    {
                      data: trendData,
                    },
                  ],
                }}
                width={Dimensions.get("window").width - 40}
                height={220}
                yAxisSuffix=""
                chartConfig={{
                  backgroundGradientFrom: "#ffffff",
                  backgroundGradientTo: "#ffffff",
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(255, 138, 101, ${opacity})`,
                  labelColor: () => "#333",
                  propsForDots: {
                    r: "5",
                    strokeWidth: "2",
                    stroke: "#007AFF",
                  },
                }}
                bezier
                style={{
                  borderRadius: 16,
                }}
              />
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No expenses for this month.</Text>

            <Text style={styles.emptySubText}>
              Add your first expense to see spending insights.
            </Text>
          </View>
        )}
        <TouchableOpacity
          style={styles.reportButton}
          onPress={() => router.push("/monthly-report")}
        >
          <Text style={styles.reportText}>View Monthly Report</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.historyButton}
          onPress={() => router.replace("/history")}
        >
          <Text style={styles.historyText}>View Expense History</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Floating Button OUTSIDE ScrollView */}
      <TouchableOpacity style={styles.fab} onPress={handleAddExpense}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#EEF1FF",
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 25,
    paddingBottom: 120,
  },

  title: {
    fontSize: 30,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 20,
    textAlign: "center",
  },

  cardsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },

  card: {
    backgroundColor: "#FFFFFF",
    width: "48%",
    padding: 18,
    borderRadius: 18,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 6,
    borderTopWidth: 4,
    borderTopColor: "#5B5FEF",
  },

  cardTitle: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 10,
  },

  cardValue: {
    fontSize: 28,
    fontWeight: "bold",
  },

  historyButton: {
    marginTop: 20,
    padding: 12,
    alignItems: "center",
    backgroundColor: "#5B5FEF",
    borderRadius: 14,
    paddingVertical: 14,
  },

  historyText: {
    color: "white",
    fontWeight: 600,
  },

  fab: {
    position: "absolute",
    bottom: 40,
    right: 20,
    backgroundColor: "#6C63FF",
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

  progressContainer: {
    marginBottom: 25,
  },

  progressTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },

  progressBarBackground: {
    flexDirection: "row",
    height: 14,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#ddd",
  },

  progressBarSpent: {
    backgroundColor: "#ff4d4d",
  },

  progressBarRemaining: {
    backgroundColor: "#2ecc71",
  },

  progressText: {
    marginTop: 6,
    fontSize: 12,
    color: "#666",
  },

  chartTitle: {
    fontSize: 16,
    color: "#374151",
    fontWeight: "700",
    marginBottom: 10,
  },

  monthSelector: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  monthText: {
    fontSize: 16,
    fontWeight: "600",
    marginHorizontal: 20,
  },

  monthArrow: {
    fontSize: 20,
    fontWeight: "bold",
  },

  analyticsButton: {
    marginTop: 15,
    // backgroundColor: "#6C63FF",
    padding: 12,
    marginBottom: 15,
    // borderRadius: 10,
    alignItems: "center",
    backgroundColor: "#5B5FEF",
    borderRadius: 14,
    paddingVertical: 14,
  },

  analyticsText: {
    color: "white",
    fontWeight: "bold",
  },
  emptyState: {
    marginTop: 40,
    alignItems: "center",
  },

  emptyText: {
    fontSize: 18,
    color: "#777",
    fontWeight: "600",
  },

  emptySubText: {
    marginTop: 5,
    fontSize: 14,
    color: "#999",
  },
  budgetCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 14,
    marginBottom: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },

  budgetAmount: {
    fontSize: 22,
    fontWeight: "bold",
  },

  setBudget: {
    color: "#6C63FF",
    fontWeight: "bold",
    fontSize: 16,
  },
  budgetProgress: {
    marginBottom: 20,
  },

  budgetText: {
    fontSize: 14,
    color: "#666",
  },

  budgetWarning: {
    color: "#ff4d4d",
    fontWeight: "bold",
    marginTop: 5,
  },

  topCategoryCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 14,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },

  topCategoryName: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 5,
  },

  topCategoryAmount: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#ff4d4d",
  },

  noCategory: {
    color: "#777",
    marginTop: 5,
  },
  insightsCard: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 14,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },

  insightTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 10,
  },

  insightText: {
    fontSize: 14,
    marginBottom: 6,
    color: "#444",
  },

  warningCard: {
    backgroundColor: "#FFF4E5",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },

  warningText: {
    color: "#856404",
    fontWeight: "600",
  },

  dangerCard: {
    backgroundColor: "#FFE5E5",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },

  dangerText: {
    color: "#721C24",
    fontWeight: "bold",
  },
  reportButton: {
    backgroundColor: "#5B5FEF",
    padding: 14,
    borderRadius: 12,
    marginTop: 20,
    alignItems: "center",
  },

  reportText: {
    color: "white",
    fontWeight: "600",
  },
});
