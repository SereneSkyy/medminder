// context/PlansContext.tsx
import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Plan, Dose } from '../navigation/index';

type PlansContextType = {
  plans: Plan[];
  addPlan: (p: Plan) => void;
  updatePlan: (p: Plan) => void;
  getPlanById: (id: string) => Plan | undefined;
  markDoseTaken: (planId: string, doseId: string) => void;
  toggleDoseTaken: (planId: string, doseId: string) => void;
  markDoseMissed: (planId: string, doseId: string) => void;
};

const PlansContext = createContext<PlansContextType | undefined>(undefined);

export const usePlans = (): PlansContextType => {
  const ctx = useContext(PlansContext);
  if (!ctx) throw new Error('usePlans must be used within PlansProvider');
  return ctx;
};

const parseTimeStringToDate = (timeStr: string, offsetDays = 0): Date => {
  const now = new Date();
  const [time, modifier] = timeStr.split(' ');
  let [hoursStr, minutesStr] = time.split(':');
  let hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);
  if (modifier === 'PM' && hours !== 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;

  const scheduled = new Date(now);
  scheduled.setDate(now.getDate() + offsetDays);
  scheduled.setHours(hours, minutes, 0, 0);
  return scheduled;
};

const createInitialDoses = (timeStr: string, durationDays: number): Dose[] => {
  const doses: Dose[] = [];
  for (let i = 0; i < durationDays; i++) {
    const scheduled = parseTimeStringToDate(timeStr, i);
    doses.push({
      id: `${scheduled.getTime()}`,
      scheduledDateTime: scheduled.toISOString(),
      taken: false,
      missed: false,
      takenAt: undefined,
    });
  }
  return doses;
};

export const PlansProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [plans, setPlans] = useState<Plan[]>([
    {
      id: '1',
      name: 'Paracetamol',
      amount: 2,
      time: '10:00 AM',
      foodTiming: 'After',
      durationDays: 5,
      doses: createInitialDoses('10:00 AM', 5),
    },
    {
      id: '2',
      name: 'Ibuprofen',
      amount: 1,
      time: '04:00 PM',
      foodTiming: 'Before',
      durationDays: 3,
      doses: createInitialDoses('04:00 PM', 3),
    },
  ]);

  const addPlan = (p: Plan) => {
    setPlans((prev) => [p, ...prev]);
  };

  const updatePlan = (p: Plan) => {
    setPlans((prev) => prev.map((x) => (x.id === p.id ? p : x)));
  };

  const getPlanById = (id: string) => plans.find((p) => p.id === id);

  const markDoseTaken = (planId: string, doseId: string) => {
    setPlans((prev) =>
      prev.map((p) => {
        if (p.id !== planId) return p;
        const updatedDoses = p.doses.map((d) =>
          d.id === doseId
            ? { ...d, taken: true, missed: false, takenAt: new Date().toISOString() }
            : d
        );
        return { ...p, doses: updatedDoses };
      })
    );
  };

  const toggleDoseTaken = (planId: string, doseId: string) => {
    setPlans((prev) =>
      prev.map((p) => {
        if (p.id !== planId) return p;

        const updatedDoses = p.doses.map((d) => {
          if (d.id === doseId) {
            if (d.taken) {
              // Do not allow unmarking once taken
              console.log('Dose already taken, cannot unmark.');
              return d;
            } else {
              const now = new Date();
              const scheduled = new Date(d.scheduledDateTime);
              const windowEnd = new Date(scheduled.getTime() + 30 * 60 * 1000);

              console.log('Attempting to mark dose:', {
                now: now.toISOString(),
                scheduled: scheduled.toISOString(),
                windowEnd: windowEnd.toISOString(),
                canMark: now >= scheduled && now <= windowEnd,
              });

              if (now >= scheduled && now <= windowEnd) {
                return { ...d, taken: true, missed: false, takenAt: new Date().toISOString() };
              } else {
                alert(
                  `You can only mark this dose as taken between ${scheduled.toLocaleTimeString()} and ${windowEnd.toLocaleTimeString()}.`
                );
                return d;
              }
            }
          }
          return d;
        });

        return { ...p, doses: updatedDoses };
      })
    );
  };

  const markDoseMissed = (planId: string, doseId: string) => {
    setPlans((prev) =>
      prev.map((p) => {
        if (p.id !== planId) return p;
        const updatedDoses = p.doses.map((d) =>
          d.id === doseId && !d.taken
            ? { ...d, missed: true, takenAt: undefined }
            : d
        );
        return { ...p, doses: updatedDoses };
      })
    );
  };

  return (
    <PlansContext.Provider
      value={{
        plans,
        addPlan,
        updatePlan,
        getPlanById,
        markDoseTaken,
        toggleDoseTaken,
        markDoseMissed,
      }}
    >
      {children}
    </PlansContext.Provider>
  );
};
