// types/navigation.ts
export interface Dose {
  id: string;
  scheduledDateTime: string; // e.g., "08:00 AM"
  taken: boolean;
  takenAt?: string; // ISO timestamp when marked taken
  missed: boolean
}

export interface Plan {
  id: string;
  name: string;
  amount: number;
  time: string; // primary time label (could be summary)
  foodTiming: string;
  durationDays: number;
  doses: Dose[]; // history/upcoming
}

export type RootStackParamList = {
  Home: undefined;
  InfoEdit: { plan: Plan };
  Plan: { existing?: Plan } | undefined;
  History: { planId?: string };
};
