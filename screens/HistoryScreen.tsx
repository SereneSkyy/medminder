// screens/HistoryScreen.tsx
import { AntDesign } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import React from "react";
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { usePlans } from "../context/PlansContext";
import { Plan, RootStackParamList } from "../navigation/index";
import { getDoseStatus } from "../utils/time";

type HistoryProps = NativeStackScreenProps<RootStackParamList, "History">;

const formatTakenAt = (iso?: string) => {
  if (!iso) return "-";
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    day: "numeric",
  });
};

const formatScheduledDateTime = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    day: "numeric",
  });
};

const HistoryScreen: React.FC<HistoryProps> = ({ navigation, route }) => {
  const { plans } = usePlans();
  const planId = route.params?.planId;
  const displayedPlans: Plan[] = planId
    ? plans.filter((p) => p.id === planId)
    : plans;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.back}
        >
          <AntDesign name="arrowleft" size={20} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>History</Text>
      </View>

      <FlatList
        data={displayedPlans}
        keyExtractor={(p) => p.id}
        contentContainerStyle={{ paddingBottom: 140 }}
        renderItem={({ item }) => (
          <View style={styles.planBlock}>
            <Text style={styles.planName}>{item.name}</Text>
            <FlatList
              data={item.doses}
              keyExtractor={(d) => d.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item: dose }) => {
                const status = getDoseStatus(dose);
                return (
                  <View style={styles.doseCard}>
                    <Text style={styles.doseTime}>
                      {formatScheduledDateTime(dose.scheduledDateTime)}
                    </Text>
                    <Text
                      style={[
                        styles.statusText,
                        status === "taken"
                          ? styles.taken
                          : status === "missed"
                          ? styles.missed
                          : status === "pending"
                          ? styles.pending
                          : styles.upcoming,
                      ]}
                    >
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </Text>
                    {dose.taken && (
                      <Text style={styles.takenAt}>
                        {formatTakenAt(dose.takenAt)}
                      </Text>
                    )}
                  </View>
                );
              }}
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
};

export default HistoryScreen;

const BLUE = "#0F2F94";
const LIGHT_BG = "#E3E9F7";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  back: {
    width: 44,
    height: 44,
    backgroundColor: BLUE,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: BLUE,
  },
  planBlock: {
    marginTop: 16,
  },
  planName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 8,
    color: "#222",
  },
  doseCard: {
    backgroundColor: LIGHT_BG,
    borderRadius: 12,
    padding: 12,
    marginRight: 10,
    minWidth: 120,
  },
  doseTime: {
    fontSize: 14,
    fontWeight: "600",
  },
  statusText: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: "600",
  },
  taken: {
    color: "#28a745",
  },
  missed: {
    color: "#dc3545",
  },
  pending: {
    color: "#999",
  },
  upcoming: {
    color: "#0F2F94",
  },
  takenAt: {
    fontSize: 10,
    color: "#666",
    marginTop: 2,
  },
});
