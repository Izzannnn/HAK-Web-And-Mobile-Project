import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import api from '@/lib/api';
import { useAuth } from '@/hooks/use-auth';
import { HAKColors } from '@/constants/theme';


interface ProfileData {
  id: number;
  username: string;
  email: string;
  role: string;
  created_at: string;
}

export default function ProfileScreen() {
  const { logout, user } = useAuth();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/auth/profile')
      .then((res) => {
        setProfile(res.data);
        setUsername(res.data.username);
        setEmail(res.data.email);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!username.trim() || !email.trim()) {
      Alert.alert('Error', 'Username dan email wajib diisi');
      return;
    }
    setSaving(true);
    try {
      const payload: any = { username: username.trim(), email: email.trim() };
      if (password.trim()) payload.password = password.trim();
      await api.put('/auth/profile', payload);
      setProfile((prev) => prev ? { ...prev, username: username.trim(), email: email.trim() } : prev);
      setPassword('');
      setEditing(false);
      Alert.alert('Berhasil', 'Profil berhasil diperbarui');
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Gagal memperbarui profil';
      Alert.alert('Gagal', msg);
    } finally {
      setSaving(false);
    }
  };

const handleLogout = async () => {
  if (Platform.OS === 'web') {
    const confirmLogout = window.confirm('Yakin ingin keluar?');
    if (confirmLogout) {
      // Hapus semua storage
      localStorage.clear();
      // Force redirect ke halaman utama
      window.location.replace('http://localhost:8081');
    }
  } else {
    Alert.alert('Logout', 'Yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  }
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
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Header profil */}
          <View style={styles.profileHeader}>
            <View style={styles.avatarBig}>
              <Text style={styles.avatarText}>
                {profile?.username?.charAt(0).toUpperCase()}
              </Text>
            </View>
            <Text style={styles.profileName}>{profile?.username}</Text>
            <Text style={styles.profileEmail}>{profile?.email}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{profile?.role?.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Form edit */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Informasi Akun</Text>
              {!editing && (
                <TouchableOpacity onPress={() => setEditing(true)}>
                  <Text style={styles.editBtn}>Edit</Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.label}>Username</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputReadOnly]}
              value={username}
              onChangeText={setUsername}
              editable={editing}
              placeholderTextColor={HAKColors.textSecondary}
            />

            <Text style={styles.label}>Email</Text>
            <TextInput
              style={[styles.input, !editing && styles.inputReadOnly]}
              value={email}
              onChangeText={setEmail}
              editable={editing}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={HAKColors.textSecondary}
            />

            {editing && (
              <>
                <Text style={styles.label}>Password Baru (opsional)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Kosongkan jika tidak ingin ganti"
                  placeholderTextColor={HAKColors.textSecondary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </>
            )}

            {editing && (
              <View style={styles.editActions}>
                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => {
                    setEditing(false);
                    setPassword('');
                    setUsername(profile?.username ?? '');
                    setEmail(profile?.email ?? '');
                  }}
                >
                  <Text style={styles.cancelText}>Batal</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.saveBtn, saving && styles.btnDisabled]}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.saveText}>Simpan</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          {/* Logout */}
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: HAKColors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { paddingBottom: 60 },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  avatarBig: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: HAKColors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '700' },
  profileName: { fontSize: 20, fontWeight: '700', color: HAKColors.textPrimary },
  profileEmail: { fontSize: 14, color: HAKColors.textSecondary, marginTop: 4 },
  roleBadge: {
    marginTop: 8,
    backgroundColor: '#EEF2FF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  roleText: { fontSize: 11, color: '#4F46E5', fontWeight: '700' },
  divider: { height: 1, backgroundColor: HAKColors.border, marginHorizontal: 16 },
  section: { padding: 16 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: HAKColors.textPrimary },
  editBtn: { color: HAKColors.primary, fontWeight: '600', fontSize: 14 },
  label: { fontSize: 13, fontWeight: '600', color: HAKColors.textSecondary, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: HAKColors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: HAKColors.textPrimary,
    backgroundColor: '#F9FAFB',
    marginBottom: 14,
  },
  inputReadOnly: { backgroundColor: '#F3F4F6', color: HAKColors.textSecondary },
  editActions: { flexDirection: 'row', gap: 12, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: HAKColors.border,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  cancelText: { color: HAKColors.textSecondary, fontWeight: '600' },
  saveBtn: {
    flex: 1,
    backgroundColor: HAKColors.primary,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  btnDisabled: { opacity: 0.6 },
  saveText: { color: '#fff', fontWeight: '700' },
  logoutBtn: {
    margin: 16,
    borderWidth: 1,
    borderColor: HAKColors.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  logoutText: { color: HAKColors.primary, fontSize: 15, fontWeight: '700' },
});
