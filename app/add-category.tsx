import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { useState, useEffect } from "react";
import { router, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

/* DEFAULT ICON GROUPS */

const defaultIconGroups = [
  {
    title: "Food & Drinks",
    icons: [
      "🍔",
      "🍕",
      "🍎",
      "🍌",
      "🍇",
      "🍓",
      "🍉",
      "🍗",
      "🍟",
      "🥗",
      "🍜",
      "🍣",
      "🍩",
      "🍪",
      "🍰",
      "🍫",
      "☕",
      "🍺",
      "🍷",
      "🥤",
    ],
  },
  {
    title: "Transport",
    icons: [
      "🚗",
      "🚕",
      "🚙",
      "🚓",
      "🏍️",
      "🚲",
      "🛴",
      "✈️",
      "🚆",
      "🚄",
      "🚇",
      "🚉",
      "🚢",
      "⛽",
      "🛣️",
    ],
  },
  {
    title: "Shopping",
    icons: ["🛒", "🛍️", "👕", "👗", "👟", "🧥", "⌚", "👜", "💍", "🎒"],
  },
  {
    title: "Finance",
    icons: ["💰", "💳", "🏦", "📈", "📉", "💵", "💶", "💷", "🧾", "📊"],
  },
  {
    title: "Entertainment",
    icons: ["🎬", "🎮", "🎵", "🎧", "🎤", "🎸", "📺", "🎟️", "🎭", "🎲"],
  },
  {
    title: "Home & Utilities",
    icons: ["🏠", "🏡", "💡", "🔌", "📱", "💻", "🖥️", "🛏️", "🚿", "🧹"],
  },
  {
    title: "Health & Fitness",
    icons: ["🏥", "💊", "🩺", "🧘", "🏋️", "⚽", "🏀", "🏏", "🏸", "🎾"],
  },
  {
    title: "Misc",
    icons: ["📚", "✏️", "📝", "📦", "🎁", "🧳", "🌍", "🌴", "🌞", "🌙"],
  },
];

export default function AddCategory() {
  const params = useLocalSearchParams();

  const type = params.type as "expense" | "income";
  const editName = params.name as string | undefined;
  const editIcon = params.icon as string | undefined;

  const [name, setName] = useState(editName || "");
  const [icon, setIcon] = useState(editIcon || "");
  const [customIcons, setCustomIcons] = useState<Record<number, string[]>>({});
  const [iconGroups, setIconGroups] = useState(defaultIconGroups);
  const [addingGroup, setAddingGroup] = useState<number | null>(null);
  const [customIcon, setCustomIcon] = useState("");

  const isEditMode = !!editName;

  /* LOAD CUSTOM ICONS */

  useEffect(() => {
    loadCustomIcons();
  }, []);

  const loadCustomIcons = async () => {
    const data = await AsyncStorage.getItem("customIcons");

    if (!data) return;

    const parsed = JSON.parse(data);

    setCustomIcons(parsed);

    const updated = defaultIconGroups.map((group, index) => ({
      ...group,

      icons: [...group.icons, ...(parsed[index] || [])],
    }));

    setIconGroups(updated);
  };

  const removeCustomIcon = async (groupIndex: number, icon: string) => {
    Alert.alert("Remove Icon", "Do you want to remove this icon?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          const data = await AsyncStorage.getItem("customIcons");
          const parsed = JSON.parse(data || "{}");

          const updated = (parsed[groupIndex] || []).filter(
            (i: string) => i !== icon,
          );

          parsed[groupIndex] = updated;

          await AsyncStorage.setItem("customIcons", JSON.stringify(parsed));

          loadCustomIcons();
        },
      },
    ]);
  };

  /* SAVE CUSTOM ICON */

  const saveCustomIcon = async (groupIndex: number) => {
    if (!customIcon.trim()) return;

    const data = await AsyncStorage.getItem("customIcons");
    const customIcons = JSON.parse(data || "{}");

    if (!customIcons[groupIndex]) customIcons[groupIndex] = [];

    customIcons[groupIndex].push(customIcon);

    await AsyncStorage.setItem("customIcons", JSON.stringify(customIcons));

    setAddingGroup(null);
    setCustomIcon("");

    loadCustomIcons();
  };

  /* SAVE / UPDATE CATEGORY */

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Category Name Required", "Please enter a category name.");
      return;
    }

    if (!icon) {
      Alert.alert("Icon Required", "Please select an icon.");
      return;
    }

    const data = await AsyncStorage.getItem("categories");
    const categoriesObj = JSON.parse(data || "{}");

    const list = categoriesObj[type] || [];

    if (isEditMode) {
      const updated = list.map((c: any) =>
        c.name === editName ? { name, icon } : c,
      );

      categoriesObj[type] = updated;
    } else {
      const existing = list.some(
        (c: any) => c.name.toLowerCase() === name.toLowerCase(),
      );

      if (existing) {
        Alert.alert(
          "Category Exists",
          "A category with this name already exists.",
        );
        return;
      }

      list.push({ name, icon });
      categoriesObj[type] = list;
    }

    await AsyncStorage.setItem("categories", JSON.stringify(categoriesObj));

    router.replace(`/add-expense?type=${type}&returnModal=true`);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {isEditMode ? "Edit Category" : "Add Category"}
      </Text>

      <TextInput
        placeholder="Enter category name (example: Food, Rent, Salary)"
        placeholderTextColor="#888"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />

      <Text style={styles.label}>Select Icon</Text>

      <ScrollView showsVerticalScrollIndicator={false}>
        {iconGroups.map((group, index) => (
          <View key={index} style={styles.groupContainer}>
            <Text style={styles.groupTitle}>{group.title}</Text>

            <View style={styles.iconGrid}>
              {group.icons.map((item) => {
                const isCustom = (customIcons[index] || []).includes(item);

                return (
                  <TouchableOpacity
                    key={item}
                    onPress={() => setIcon(item)}
                    onLongPress={() => {
                      if (isCustom) {
                        removeCustomIcon(index, item);
                      }
                    }}
                    style={[
                      styles.iconButton,
                      icon === item && styles.iconSelected,
                    ]}
                  >
                    <Text style={styles.icon}>{item}</Text>
                  </TouchableOpacity>
                );
              })}

              {/* ADD ICON BUTTON */}

              <TouchableOpacity
                style={styles.iconAddButton}
                onPress={() => setAddingGroup(index)}
              >
                <Text style={{ fontSize: 22 }}>➕</Text>
              </TouchableOpacity>
            </View>

            {addingGroup === index && (
              <View style={styles.customIconContainer}>
                <TextInput
                  placeholder="Add emoji"
                  value={customIcon}
                  onChangeText={setCustomIcon}
                  style={styles.customInput}
                />

                <TouchableOpacity
                  style={styles.addEmojiButton}
                  onPress={() => saveCustomIcon(index)}
                >
                  <Text style={{ color: "white" }}>Add</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={[styles.saveButton, (!name || !icon) && styles.disabledButton]}
        onPress={handleSave}
        disabled={!name || !icon}
      >
        <Text style={styles.saveText}>
          {isEditMode ? "Update Category" : "Save Category"}
        </Text>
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
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "white",
    padding: 12,
    borderRadius: 10,
    marginBottom: 20,
  },

  label: {
    fontSize: 16,
    marginBottom: 10,
  },

  groupContainer: {
    marginBottom: 20,
  },

  groupTitle: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 10,
    color: "#555",
  },

  iconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },

  iconButton: {
    width: 50,
    height: 50,
    margin: 6,
    borderRadius: 10,
    backgroundColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
  },

  iconAddButton: {
    width: 50,
    height: 50,
    margin: 6,
    borderRadius: 10,
    backgroundColor: "#a5a5a5",
    alignItems: "center",
    justifyContent: "center",
  },

  iconSelected: {
    backgroundColor: "#007AFF",
  },

  icon: {
    fontSize: 24,
  },

  customIconContainer: {
    flexDirection: "row",
    marginTop: 10,
  },

  customInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 10,
    borderRadius: 8,
  },

  addEmojiButton: {
    backgroundColor: "#007AFF",
    padding: 10,
    marginLeft: 10,
    borderRadius: 8,
  },

  saveButton: {
    marginTop: 10,
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },

  disabledButton: {
    backgroundColor: "#bbb",
  },

  saveText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
});
