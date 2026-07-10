import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import api from '@/lib/api';
import { StatusBadge } from '@/components/status-badge';
import { CommentItem, Comment } from '@/components/comment-item';
import { HAKColors } from '@/constants/theme';
import { BASE_URL } from '@/lib/api';

interface ReportDetail {
  id: number;
  header: string;
  body: string;
  location: string;
  incident_date: string;
  image: string | null;
  status: 'pending' | 'approved' | 'rejected';
  is_public: boolean;
  category_name: string;
  username: string;
  total_likes: number;
  total_comments: number;
  time_ago: string;
}

export default function DetailReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [report, setReport] = useState<ReportDetail | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  const [voting, setVoting] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);

  const fetchDetail = useCallback(async () => {
    try {
      const [reportRes, commentRes] = await Promise.all([
        api.get(`/reports/${id}`),
        api.get(`/comments/${id}`),
      ]);
      setReport(reportRes.data);
      setComments(commentRes.data);
    } catch {
      Alert.alert('Error', 'Gagal memuat detail laporan');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleVote = async () => {
    if (voting || !report) return;
    setVoting(true);
    try {
      await api.post(`/votes/${id}`);
      setHasVoted((prev) => !prev);
      setReport((prev) =>
        prev
          ? { ...prev, total_likes: hasVoted ? prev.total_likes - 1 : prev.total_likes + 1 }
          : prev
      );
    } catch {
      Alert.alert('Gagal', 'Tidak dapat memproses vote');
    } finally {
      setVoting(false);
    }
  };

  const handleComment = async () => {
    if (!commentText.trim()) return;
    setSendingComment(true);
    try {
      await api.post(`/comments/${id}`, { body: commentText.trim() });
      setCommentText('');
      // Refresh komentar
      const res = await api.get(`/comments/${id}`);
      setComments(res.data);
    } catch {
      Alert.alert('Gagal', 'Tidak dapat mengirim komentar');
    } finally {
      setSendingComment(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={HAKColors.primary} />
      </View>
    );
  }

  if (!report) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Laporan tidak ditemukan</Text>
      </View>
    );
  }

  const imageUri = report.image ? `${BASE_URL}/uploads/${report.image}` : null;
  const date = report.incident_date
    ? new Date(report.incident_date).toLocaleDateString('id-ID', {
        day: 'numeric', month: 'long', year: 'numeric',
      })
    : '-';

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={60}
      >
        {/* Tombol back */}
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>‹ Kembali</Text>
        </TouchableOpacity>

        <ScrollView contentContainerStyle={styles.scroll}>
          {/* Gambar */}
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={[styles.image, styles.imagePlaceholder]}>
              <Text style={{ fontSize: 40 }}>📷</Text>
            </View>
          )}

          <View style={styles.content}>
            <Text style={styles.title}>{report.header}</Text>

            {/* Meta info */}
            <View style={styles.metaRow}>
              <Text style={styles.meta}>📋 {report.category_name}</Text>
              <StatusBadge status={report.status} />
            </View>
            <Text style={styles.meta}>📍 {report.location}</Text>
            <Text style={styles.meta}>📅 {date}</Text>

            <View style={styles.divider} />

            {/* Deskripsi */}
            <Text style={styles.body}>{report.body}</Text>

            <View style={styles.divider} />

            {/* Stats + Vote */}
            <View style={styles.statsRow}>
              <TouchableOpacity style={styles.voteBtn} onPress={handleVote} disabled={voting}>
                <Text style={[styles.voteIcon, hasVoted && styles.votedIcon]}>
                  {hasVoted ? '👍' : '👍'}
                </Text>
                <Text style={[styles.voteCount, hasVoted && styles.votedCount]}>
                  {report.total_likes}
                </Text>
              </TouchableOpacity>
              <Text style={styles.stat}>💬 {comments.length}</Text>
              <Text style={styles.stat}>{report.is_public ? '👁 Publik' : '🔒 Privat'}</Text>
            </View>

            <View style={styles.divider} />

            {/* Komentar */}
            <Text style={styles.sectionTitle}>Komentar ({comments.length})</Text>

            {/* Form komentar */}
            <View style={styles.commentForm}>
              <TextInput
                style={styles.commentInput}
                placeholder="Tambah komentar..."
                placeholderTextColor={HAKColors.textSecondary}
                value={commentText}
                onChangeText={setCommentText}
                multiline
              />
              <TouchableOpacity
                style={[styles.sendBtn, (!commentText.trim() || sendingComment) && styles.sendBtnDisabled]}
                onPress={handleComment}
                disabled={!commentText.trim() || sendingComment}
              >
                {sendingComment ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.sendText}>Kirim</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* List komentar */}
            {comments.length === 0 ? (
              <Text style={styles.emptyComment}>Belum ada komentar</Text>
            ) : (
              comments.map((c) => <CommentItem key={c.id} comment={c} />)
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: HAKColors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  errorText: { color: HAKColors.textSecondary, fontSize: 14 },
  backBtn: { paddingHorizontal: 16, paddingVertical: 10 },
  backText: { color: HAKColors.primary, fontSize: 15, fontWeight: '600' },
  scroll: { paddingBottom: 40 },
  image: { width: '100%', height: 220 },
  imagePlaceholder: {
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 16 },
  title: { fontSize: 20, fontWeight: '700', color: HAKColors.textPrimary, marginBottom: 12 },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  meta: { fontSize: 13, color: HAKColors.textSecondary, marginBottom: 4 },
  divider: { height: 1, backgroundColor: HAKColors.border, marginVertical: 12 },
  body: { fontSize: 14, color: HAKColors.textPrimary, lineHeight: 22 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  voteBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  voteIcon: { fontSize: 18 },
  votedIcon: { opacity: 1 },
  voteCount: { fontSize: 14, color: HAKColors.textSecondary, fontWeight: '600' },
  votedCount: { color: HAKColors.primary },
  stat: { fontSize: 13, color: HAKColors.textSecondary },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: HAKColors.textPrimary, marginBottom: 12 },
  commentForm: { flexDirection: 'row', gap: 8, marginBottom: 12, alignItems: 'flex-end' },
  commentInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: HAKColors.border,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    color: HAKColors.textPrimary,
    backgroundColor: '#F9FAFB',
    maxHeight: 80,
  },
  sendBtn: {
    backgroundColor: HAKColors.primary,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sendBtnDisabled: { opacity: 0.4 },
  sendText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  emptyComment: { color: HAKColors.textSecondary, fontSize: 13, textAlign: 'center', marginTop: 12 },
});
