import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { HAKColors } from '@/constants/theme';
import { StatusBadge } from './status-badge';
import { BASE_URL } from '@/lib/api';

export interface Report {
  id: number;
  header: string;
  body: string;
  location: string;
  incident_date: string;
  image: string | null;
  status: 'pending' | 'approved' | 'rejected';
  is_public: boolean;
  category_name: string;
  category_id?: number;
  username: string;
  total_likes: number;
  total_comments: number;
  time_ago?: string;
}

interface ReportCardProps {
  report: Report;
  onPress: () => void;
  showVisibility?: boolean;
  onDelete?: () => void;
}

export function ReportCard({ report, onPress, showVisibility, onDelete }: ReportCardProps) {
  const imageUri = report.image ? `${BASE_URL}/uploads/${report.image}` : null;
  const date = report.incident_date
    ? new Date(report.incident_date).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '-';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      {/* Gambar */}
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
      ) : (
        <View style={[styles.image, styles.imagePlaceholder]}>
          <Text style={styles.placeholderText}>📷</Text>
        </View>
      )}

      <View style={styles.content}>
        {/* Kategori */}
        <Text style={styles.category}>{report.category_name}</Text>

        {/* Judul */}
        <Text style={styles.title} numberOfLines={2}>{report.header}</Text>

        {/* Lokasi & Tanggal */}
        <View style={styles.metaRow}>
          <Text style={styles.meta}>📍 {report.location}</Text>
          <Text style={styles.meta}>📅 {date}</Text>
        </View>

        {/* Stats & Status */}
        <View style={styles.footer}>
          <View style={styles.statsRow}>
            <Text style={styles.stat}>👍 {report.total_likes}</Text>
            <Text style={styles.stat}>💬 {report.total_comments}</Text>
          </View>
          <StatusBadge status={report.status} />
        </View>

        {/* Visibilitas (khusus Laporan Saya) */}
        {showVisibility && (
          <Text style={styles.visibility}>
            {report.is_public ? '👁 Publik' : '🔒 Privat'}
          </Text>
        )}

        {/* Tombol hapus (hanya pending) */}
        {onDelete && report.status === 'pending' && (
          <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
            <Text style={styles.deleteText}>Hapus</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: HAKColors.background,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: HAKColors.border,
  },
  image: { width: '100%', height: 160 },
  imagePlaceholder: {
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: { fontSize: 32 },
  content: { padding: 12 },
  category: {
    fontSize: 11,
    fontWeight: '600',
    color: HAKColors.primary,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: HAKColors.textPrimary,
    marginBottom: 8,
    lineHeight: 20,
  },
  metaRow: { gap: 4, marginBottom: 8 },
  meta: { fontSize: 12, color: HAKColors.textSecondary },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsRow: { flexDirection: 'row', gap: 12 },
  stat: { fontSize: 12, color: HAKColors.textSecondary },
  visibility: { fontSize: 12, color: HAKColors.textSecondary, marginTop: 6 },
  deleteBtn: {
    marginTop: 10,
    backgroundColor: '#FEE2E2',
    borderRadius: 6,
    padding: 8,
    alignItems: 'center',
  },
  deleteText: { color: HAKColors.primary, fontWeight: '600', fontSize: 13 },
});
