// screens/PlanScreen.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { AntDesign } from '@expo/vector-icons';
import { RootStackParamList, Plan, Dose } from '../navigation/index';
import { usePlans } from '../context/PlansContext';

type PlanRouteProp = RouteProp<RootStackParamList, 'Plan'>;
type PlanNavProp = NativeStackNavigationProp<RootStackParamList, 'Plan'>;
type InfoEditNavProp = NativeStackNavigationProp<RootStackParamList, 'InfoEdit'>;

const formatTime = (date: Date) => {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const minuteStr = minutes < 10 ? `0${minutes}` : minutes.toString();
  return `${hours}:${minuteStr} ${ampm}`;
};

const parseTimeString = (timeStr: string): Date => {
  const [time, modifier] = timeStr.split(' ');
  let [hoursStr, minutesStr] = time.split(':');
  let hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  if (modifier === 'PM' && hours !== 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d;
};

const createInitialDoses = (time: string, durationDays: number): Dose[] => {
  const doses: Dose[] = [];
  const baseDate = new Date(); // treat as starting today
  for (let i = 0; i < durationDays; i++) {
    const doseDate = new Date(baseDate);
    doseDate.setDate(baseDate.getDate() + i);
    const id = `${doseDate.getTime()}-${time}`;
    doses.push({
      id,
      scheduledDateTime: time,
      taken: false,
      missed: true
    });
  }
  return doses;
};

const PlanScreen: React.FC = () => {
  const route = useRoute<PlanRouteProp>();
  const navigation = useNavigation<PlanNavProp>();
  const { addPlan, updatePlan } = usePlans();
  const existing = route.params?.existing;

  const [name, setName] = useState<string>(existing?.name || 'Paracetamol');
  const [amount, setAmount] = useState<number>(existing?.amount || 2);
  const [durationDays, setDurationDays] = useState<number>(
    existing?.durationDays || 30
  );
  const [foodTiming, setFoodTiming] = useState<string>(
    existing?.foodTiming || 'After'
  );
  const [notificationDate, setNotificationDate] = useState<Date>(
    existing ? parseTimeString(existing.time) : new Date(new Date().setHours(10, 0, 0, 0))
  );
  const [showPicker, setShowPicker] = useState<boolean>(false);

  // keep track if core scheduling inputs changed to regenerate doses on edit
  const doses: Dose[] = useMemo(() => {
    if (existing) {
      const baseTime = formatTime(notificationDate);
      const changedTime = baseTime !== existing.time;
      const changedDuration = durationDays !== existing.durationDays;
      if (changedTime || changedDuration) {
        // regenerate fresh schedule (loses prior taken marks)
        return createInitialDoses(baseTime, durationDays);
      }
      return existing.doses;
    }
    // new plan
    return createInitialDoses(formatTime(notificationDate), durationDays);
  }, [existing, notificationDate, durationDays]);

  const handleTimeChange = (
    event: DateTimePickerEvent,
    selected?: Date | undefined
  ) => {
    // Android closes picker automatically; iOS stays open
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }
    if (selected) {
      setNotificationDate(selected);
    }
  };

  const handleDone = () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Medicine name cannot be empty.');
      return;
    }

    const newPlan: Plan = {
      id: existing?.id || String(Date.now()),
      name,
      amount,
      durationDays,
      foodTiming,
      time: formatTime(notificationDate),
      doses,
    };

    if (existing?.id) {
      updatePlan(newPlan);
    } else {
      addPlan(newPlan);
    }

    // After saving, go back to Home so updated list reflects
    navigation.navigate('Home');
  };

  const toggleFoodTiming = (timing: string) => {
    setFoodTiming(timing);
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity
        style={styles.backBtn}
        onPress={() => navigation.goBack()}
        accessibilityLabel="Go back"
      >
        <AntDesign name="arrowleft" size={20} color="#fff" />
      </TouchableOpacity>

      <Text style={styles.title}>{existing ? 'Edit Plan' : 'Add Plan'}</Text>

      <Text style={styles.label}>Medicine Name</Text>
      <View style={styles.inputBox}>
        <TextInput
          style={styles.inputText}
          value={name}
          onChangeText={setName}
          placeholder="Paracetamol"
          placeholderTextColor="#666"
          accessibilityLabel="Medicine name input"
        />
      </View>

      <Text style={styles.label}>Duration & Amount</Text>
      <View style={styles.row}>
        <View style={styles.selector}>
          <Text style={styles.selectorLabel}>Pills</Text>
          <View style={styles.selectorInner}>
            <TouchableOpacity
              style={styles.adjustBtn}
              onPress={() => setAmount((a) => Math.max(1, a - 1))}
              accessibilityLabel="Decrease pills"
            >
              <AntDesign name="minus" size={16} />
            </TouchableOpacity>
            <Text style={styles.selectorBig}>{amount}</Text>
            <TouchableOpacity
              style={styles.adjustBtn}
              onPress={() => setAmount((a) => a + 1)}
              accessibilityLabel="Increase pills"
            >
              <AntDesign name="plus" size={16} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.selector}>
          <Text style={styles.selectorLabel}>Days</Text>
          <View style={styles.selectorInner}>
            <TouchableOpacity
              style={styles.adjustBtn}
              onPress={() => setDurationDays((d) => Math.max(1, d - 1))}
              accessibilityLabel="Decrease days"
            >
              <AntDesign name="minus" size={16} />
            </TouchableOpacity>
            <Text style={styles.selectorBig}>{durationDays}</Text>
            <TouchableOpacity
              style={styles.adjustBtn}
              onPress={() => setDurationDays((d) => d + 1)}
              accessibilityLabel="Increase days"
            >
              <AntDesign name="plus" size={16} />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <Text style={styles.label}>Food Timing</Text>
      <View style={styles.foodRow}>
        {['Before', 'During', 'After'].map((t) => (
          <TouchableOpacity
            key={t}
            style={[
              styles.foodIcon,
              foodTiming === t && styles.foodIconSelected,
            ]}
            onPress={() => toggleFoodTiming(t)}
            accessibilityLabel={`Select food timing ${t}`}
          >
            <Text
              style={[
                styles.foodText,
                foodTiming === t && { color: '#fff', fontWeight: '700' },
              ]}
            >
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Notification</Text>
      <View style={styles.notificationRow}>
        <TouchableOpacity
          style={styles.notificationBox}
          onPress={() => setShowPicker(true)}
          accessibilityLabel="Open time picker"
        >
          <Text style={styles.notificationText}>
            {formatTime(notificationDate)}
          </Text>
          <AntDesign name="down" size={16} />
        </TouchableOpacity>
      </View>

      {showPicker && (
        <DateTimePicker
          value={notificationDate}
          mode="time"
          is24Hour={false}
          display="spinner"
          onChange={handleTimeChange}
        />
      )}

      <TouchableOpacity style={styles.doneBtn} onPress={handleDone}>
        <Text style={styles.doneText}>Done</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default PlanScreen;

const BLUE = '#0F2F94';
const LIGHT_BG = '#E3E9F7';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  backBtn: {
    width: 48,
    height: 48,
    backgroundColor: BLUE,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
    color: BLUE,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 6,
  },
  inputBox: {
    backgroundColor: LIGHT_BG,
    borderRadius: 12,
    padding: 16,
    justifyContent: 'center',
  },
  inputText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
    padding: 0,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  selector: {
    flex: 1,
    backgroundColor: LIGHT_BG,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  selectorLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginBottom: 4,
    color: '#555',
  },
  selectorInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  adjustBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#fff',
    elevation: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectorBig: {
    fontSize: 18,
    fontWeight: '700',
    marginHorizontal: 8,
  },
  foodRow: {
    flexDirection: 'row',
    marginTop: 4,
    gap: 12,
  },
  foodIcon: {
    flex: 1,
    backgroundColor: LIGHT_BG,
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodIconSelected: {
    backgroundColor: BLUE,
  },
  foodText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  notificationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 12,
  },
  notificationBox: {
    flex: 1,
    backgroundColor: LIGHT_BG,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notificationText: {
    fontSize: 16,
    fontWeight: '600',
  },
  doneBtn: {
    marginTop: 32,
    backgroundColor: BLUE,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
