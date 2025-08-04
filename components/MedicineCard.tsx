// components/MedicineCard.tsx
import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  GestureResponderEvent,
  Pressable,
} from 'react-native';
import { Plan, Dose } from '../navigation/index';
import { usePlans } from '../context/PlansContext';
import { MaterialIcons } from '@expo/vector-icons';
import { isSameDay, getDoseStatus } from '../utils/time';

interface Props {
  item: Plan;
  onPress: (e: GestureResponderEvent) => void;
}

const getTodayDose = (doses: Dose[]): Dose | undefined => {
  return doses.find((d) => isSameDay(d.scheduledDateTime));
};

const MedicineCard: React.FC<Props> = ({ item, onPress }) => {
  const { toggleDoseTaken } = usePlans();
  const todayDose = getTodayDose(item.doses);
  const status = todayDose ? getDoseStatus(todayDose) : 'upcoming';

  const indicatorStyle = () => {
    if (status === 'taken') return styles.indicatorTaken;
    if (status === 'markable') return styles.indicatorMarkable;
    if (status === 'missed') return styles.indicatorMissed;
    return styles.indicatorUpcoming;
  };

  const canToggle = todayDose && status === 'markable';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.left}>
        <Text style={styles.icon}>💊</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.detail}>
          💊 {item.amount} · 🕒 {item.time} · {item.foodTiming}
        </Text>
      </View>
      <View style={styles.actions}>
        <Pressable
          style={({ pressed }) => [
            styles.indicator,
            indicatorStyle(),
            pressed && canToggle ? { opacity: 0.7 } : null,
          ]}
          onPress={(e) => {
            e.stopPropagation(); // prevent parent TouchableOpacity onPress
            if (todayDose && canToggle) {
              toggleDoseTaken(item.id, todayDose.id);
            }
          }}
          disabled={!canToggle}
          accessibilityLabel="Toggle taken status"
        >
          {status === 'taken' ? (
            <MaterialIcons name="check" size={16} color="#fff" />
          ) : status === 'markable' ? (
            <Text style={{ fontSize: 12, fontWeight: '600' }}>Take</Text>
          ) : (
            <View style={styles.emptyCircle} />
          )}
        </Pressable>
      </View>
    </TouchableOpacity>
  );
};

export default MedicineCard;

const BLUE = '#0F2F94';
const LIGHT_GREY = '#E3E9F7';

const styles = StyleSheet.create({
  card: {
    backgroundColor: LIGHT_GREY,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  left: {
    marginRight: 12,
    backgroundColor: '#dbe3f9',
    padding: 12,
    borderRadius: 12,
  },
  icon: {
    fontSize: 18,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: BLUE,
    marginBottom: 4,
  },
  detail: {
    fontSize: 12,
    color: '#333',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicator: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  indicatorTaken: {
    backgroundColor: '#28a745',
  },
  indicatorMarkable: {
    backgroundColor: '#f0ad4e',
  },
  indicatorMissed: {
    borderWidth: 2,
    borderColor: '#dc3545',
    backgroundColor: '#fff',
  },
  indicatorUpcoming: {
    backgroundColor: '#e2e8f7',
  },
  emptyCircle: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#999',
  },
});
