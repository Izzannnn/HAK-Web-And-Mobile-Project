import { View, Text, StyleSheet } from 'react-native';
import { HAKColors } from '@/constants/theme';

type Status = 'pending' | 'approved' | 'rejected';

const STATUS_CONFIG: Record<Status, { label: string; bg: string; color: string }> = {
  pending: { label: 'Pending', bg: '#FEF3C7', color: '#F59E0B' },
  approved: { label: 'Approved', bg: '#D1FAE5', color: '#10B981' },
  rejected: { label: 'Ditolak', bg: '#FEE2E2', color: HAKColors.statusRejected },
};

interface StatusBadgeProps {
  status: Status;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.text, { color: config.color }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
});
