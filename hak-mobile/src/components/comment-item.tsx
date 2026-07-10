import { View, Text, StyleSheet } from 'react-native';
import { HAKColors } from '@/constants/theme';

export interface Comment {
  id: number;
  body: string;
  username: string;
  time_ago: string;
}

interface CommentItemProps {
  comment: Comment;
}

export function CommentItem({ comment }: CommentItemProps) {
  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{comment.username?.charAt(0).toUpperCase()}</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.username}>@{comment.username}</Text>
          <Text style={styles.time}>{comment.time_ago}</Text>
        </View>
        <Text style={styles.body}>{comment.body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: HAKColors.border,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: HAKColors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  content: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  username: { fontSize: 13, fontWeight: '600', color: HAKColors.textPrimary },
  time: { fontSize: 11, color: HAKColors.textSecondary },
  body: { fontSize: 13, color: HAKColors.textPrimary, lineHeight: 18 },
});
