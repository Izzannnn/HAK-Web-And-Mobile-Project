import { Stack } from 'expo-router';
import { HAKColors } from '@/constants/theme';

export default function ReportLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: HAKColors.background },
      }}
    />
  );
}
