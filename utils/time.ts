// utils/time.ts

/** Check if isoDate is today (based on local time) */
export const isSameDay = (isoDate: string): boolean => {
  const date1 = new Date(isoDate);
  const now = new Date();
  return (
    date1.getDate() === now.getDate() &&
    date1.getMonth() === now.getMonth() &&
    date1.getFullYear() === now.getFullYear()
  );
};

/** Dose status type */
export type DoseStatus = 'taken' | 'missed' | 'pending' | 'markable' | 'upcoming';

export interface Dose {
  taken: boolean;
  missed: boolean;
  takenAt?: string;
  scheduledDateTime: string;
}

/** Determine dose status based on current time and dose flags */
export const getDoseStatus = (dose: Dose): DoseStatus => {
  const now = new Date();
  const scheduled = new Date(dose.scheduledDateTime);

  if (dose.taken) return 'taken';
  if (dose.missed) return 'missed';

  // 30 min window after scheduled time
  const windowEnd = new Date(scheduled.getTime() + 30 * 60 * 1000);

  if (now >= scheduled && now <= windowEnd) {
    return 'markable'; // can mark taken now
  } else if (now < scheduled) {
    // Scheduled in future (today but later) — pending
    if (isSameDay(dose.scheduledDateTime)) {
      return 'pending';
    }
    return 'upcoming'; // future days
  } else {
    // Past 30min window, dose missed (should be marked missed elsewhere)
    return 'missed';
  }
};
