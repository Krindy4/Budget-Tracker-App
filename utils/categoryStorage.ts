import AsyncStorage from "@react-native-async-storage/async-storage";

export const getCategories = async () => {
  const data = await AsyncStorage.getItem("categories");
  return JSON.parse(data || "{}");
};

export const saveCategory = async (type: string, category: any) => {
  const data = await AsyncStorage.getItem("categories");
  const categories = JSON.parse(data || "{}");

  if (!categories[type]) categories[type] = [];

  categories[type].push(category);

  await AsyncStorage.setItem("categories", JSON.stringify(categories));
};