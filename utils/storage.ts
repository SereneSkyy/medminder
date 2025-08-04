// import AsyncStorage from '@react-native-async-storage/async-storage';

// const STORAGE_KEY = 'MEDICINE_PLANS';

// export const getPlans = async () => {
//   const json = await AsyncStorage.getItem(STORAGE_KEY);
//   return json ? JSON.parse(json) : [];
// };

// export const savePlans = async (plans) => {
//   await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
// };

// export const deletePlan = async (id) => {
//   const plans = await getPlans();
//   const updated = plans.filter((p) => p.id !== id);
//   await savePlans(updated);
// };
