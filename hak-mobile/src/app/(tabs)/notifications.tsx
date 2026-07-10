import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import api from '@/lib/api';
import { HAKColors } from '@/constants/theme';

interface Notification {
  id: number;
  title: string;
  message: string;
  type: string;
  report_id: number;
  is_read: boolean;
  created_at: string;
}

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    try {
      const [notifRes, unreadRes] = await Promise.all([
        api.get('/notifications'),
        api.get('/notifications/unread'),
      ]);
      setNotifications(notifRes.data);
      setUnreadCount(unreadRes.data.count ?? 0);
    } catch {
      // silent error
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleMarkRead = async (id: number) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((c) => Math.max(0, c - 1));
    } catch {}
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {}
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={HAKColors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>
          Notifikasi {unreadCount > 0 && <Text style={styles.badge}> {unreadCount} </Text>}
        </Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text style={styles.markAll}>Tandai Semua Dibaca</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifications}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.notifItem, !item.is_read && styles.notifUnread]}
            onPress={() => !item.is_read && handleMarkRead(item.id)}
          >
            <View style={styles.notifDot}>
              {!item.is_read && <View style={styles.dot} />}
            </View>
            <View style={styles.notifContent}>
              <Text style={styles.notifTitle}>{item.title}</Text>
              <Text style={styles.notifMessage}>{item.message}</Text>
              <Text style={styles.notifTime}>
                {new Date(item.created_at).toLocaleDateString('id-ID', {
                  day: 'numeric', month: 'short', year: 'numeric',
                })}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>🔔</Text>
            <Text style={styles.emptyText}>Belum ada notifikasi</Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchNotifications(); }}
            tintColor={HAKColors.primary}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: HAKColors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: HAKColors.border,
  },
  title: { fontSize: 20, fontWeight: '700', color: HAKColors.textPrimary },
  badge: {
    backgroundColor: HAKColors.primary,
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    borderRadius: 10,
    paddingHorizontal: 6,
  },
  markAll: { color: HAKColors.primary, fontSize: 12, fontWeight: '600' },
  list: { paddingBottom: 100 },
  notifItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: HAKColors.border,
    backgroundColor: HAKColors.background,
  },
  notifUnread: { backgroundColor: '#FFF5F5' },
  notifDot: { width: 20, alignItems: 'center', paddingTop: 4 },
  dot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: HAKColors.primary,
  },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: 14, fontWeight: '700', color: HAKColors.textPrimary, marginBottom: 4 },
  notifMessage: { fontSize: 13, color: HAKColors.textSecondary, lineHeight: 18, marginBottom: 4 },
  notifTime: { fontSize: 11, color: HAKColors.textSecondary },
  emptyContainer: { alignItems: 'center', marginTop: 80, gap: 12 },
  emptyIcon: { fontSize: 48 },
  emptyText: { color: HAKColors.textSecondary, fontSize: 14 },
});
