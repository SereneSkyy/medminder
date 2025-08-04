// screens/HomeScreen.tsx
import { AntDesign, MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import React, { useState } from "react";
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MedicineCard from "../components/MedicineCard";
import { usePlans } from "../context/PlansContext";
import { RootStackParamList } from "../navigation/index";

type HomeNavProp = NativeStackNavigationProp<RootStackParamList, "Home">;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeNavProp>();
  const { plans } = usePlans();
  const [searchTerm, setSearchTerm] = useState("");

  // Filter plans by search term (case insensitive)
  const filteredPlans = plans.filter((plan) =>
    plan.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <AntDesign name="search1" size={18} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search medicine"
          placeholderTextColor="#999"
          value={searchTerm}
          onChangeText={setSearchTerm}
          accessibilityLabel="Search medicines"
          returnKeyType="search"
        />
      </View>

      <Text style={styles.sectionTitle}>Hello</Text>
      <Text style={styles.username}>Username</Text>
      <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Daily Review</Text>

      <FlatList
        data={filteredPlans}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 120 }} // leave room for bottom bar
        renderItem={({ item }) => (
          <MedicineCard
            item={item}
            onPress={() =>
              navigation.navigate("InfoEdit", {
                plan: item,
              })
            }
          />
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No medicines found.</Text>
        }
      />

      {/* Fixed bottom bar */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.historyBtn}
          onPress={() => navigation.navigate("History")}
        >
          <MaterialIcons name="history" size={28} color="#0F2F94" />
          <Text style={styles.bottomText}>History</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate("Plan")}
        >
          <AntDesign name="plus" size={28} color="#fff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default HomeScreen;

const BLUE = "#0F2F94";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E3E9F7",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: "#222",
    padding: 0,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: BLUE,
  },
  username: {
    fontSize: 16,
    fontWeight: "500",
    marginTop: 2,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 16,
    color: "#666",
  },
  bottomBar: {
    position: "absolute",
    bottom: 20,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 12,
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
  },
  historyBtn: {
    flexDirection: "row",
    alignItems: "center",
  },
  bottomText: {
    marginLeft: 6,
    fontSize: 14,
    fontWeight: "600",
    color: BLUE,
  },
  addBtn: {
    backgroundColor: BLUE,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
});
