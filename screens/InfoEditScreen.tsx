// screens/InfoEditScreen.tsx
import { AntDesign } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { usePlans } from "../context/PlansContext";
import { Plan, RootStackParamList } from "../navigation/index";

type InfoEditProps = NativeStackScreenProps<RootStackParamList, "InfoEdit">;

const InfoEditScreen: React.FC<InfoEditProps> = ({ navigation, route }) => {
  const { getPlanById } = usePlans();
  const original = route.params.plan;

  // Prefer the up-to-date plan from context if available, otherwise fall back
  const plan: Plan = original.id
    ? getPlanById(original.id) ?? original
    : original;

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => navigation.goBack()}
        accessibilityLabel="Go back"
      >
        <AntDesign name="arrowleft" size={20} color="#fff" />
      </TouchableOpacity>

      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>{plan.name}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.overviewRow}>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewBig}>{plan.amount} pills</Text>
            <Text style={styles.overviewSmall}>Daily Dose</Text>
          </View>
          <View style={styles.overviewCard}>
            <Text style={styles.overviewBig}>{plan.durationDays} Days</Text>
            <Text style={styles.overviewSmall}>Left</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Schedule</Text>
        <View style={styles.scheduleList}>
          <View style={styles.scheduleItem}>
            <Text style={styles.scheduleText}>{plan.time}</Text>
          </View>
          {/* Additional scheduled times could go here */}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Food Timing</Text>
        <View style={styles.foodTimingRow}>
          <TouchableOpacity
            style={[
              styles.foodBtn,
              plan.foodTiming === "Before" && styles.selectedFood,
            ]}
          >
            <Text
              style={[
                styles.foodText,
                plan.foodTiming === "Before" && { color: "#fff" },
              ]}
            >
              Before
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.foodBtn,
              plan.foodTiming === "During" && styles.selectedFood,
            ]}
          >
            <Text
              style={[
                styles.foodText,
                plan.foodTiming === "During" && { color: "#fff" },
              ]}
            >
              During
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.foodBtn,
              plan.foodTiming === "After" && styles.selectedFood,
            ]}
          >
            <Text
              style={[
                styles.foodText,
                plan.foodTiming === "After" && { color: "#fff" },
              ]}
            >
              After
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={styles.editButton}
        onPress={() => navigation.navigate("Plan", { existing: plan })}
      >
        <Text style={styles.editButtonText}>Edit Plan</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default InfoEditScreen;

const BLUE = "#0F2F94";
const LIGHT_BG = "#E3E9F7";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  backBtn: {
    width: 48,
    height: 48,
    backgroundColor: BLUE,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  headerCard: {
    backgroundColor: BLUE,
    borderRadius: 16,
    padding: 20,
    marginBottom: 18,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
  },
  section: {
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: BLUE,
    marginBottom: 8,
  },
  overviewRow: {
    flexDirection: "row",
    gap: 12,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: LIGHT_BG,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginRight: 8,
  },
  overviewBig: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  overviewSmall: {
    fontSize: 12,
    color: "#555",
  },
  scheduleList: {
    marginTop: 4,
  },
  scheduleItem: {
    backgroundColor: LIGHT_BG,
    padding: 14,
    borderRadius: 12,
    marginTop: 8,
  },
  scheduleText: {
    fontSize: 14,
    fontWeight: "600",
  },
  foodTimingRow: {
    flexDirection: "row",
    marginTop: 8,
    gap: 8,
  },
  foodBtn: {
    flex: 1,
    backgroundColor: LIGHT_BG,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginRight: 6,
  },
  selectedFood: {
    backgroundColor: BLUE,
  },
  foodText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  editButton: {
    marginTop: 24,
    backgroundColor: BLUE,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  editButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
