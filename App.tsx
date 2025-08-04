// App.tsx
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";

import { PlansProvider } from "./context/PlansContext";
import { RootStackParamList } from "./navigation/index";
import HomeScreen from "./screens/HomeScreen";
import InfoEditScreen from "./screens/InfoEditScreen";
import PlanScreen from "./screens/PlanScreen";
import HistoryScreen from './screens/HistoryScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <PlansProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          id={undefined}
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="InfoEdit" component={InfoEditScreen} />
          <Stack.Screen name="Plan" component={PlanScreen} />
          <Stack.Screen name="History" component={HistoryScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </PlansProvider>
  );
}
