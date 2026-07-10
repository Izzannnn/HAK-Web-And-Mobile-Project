import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useAuth } from '@/hooks/use-auth';
import { HAKColors } from '@/constants/theme';

export default function RegisterScreen() {
  const { register } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    setError('');
    if (!username.trim() || !email.trim() || !password.trim()) {
      setError('Semua field wajib diisi');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }
    setLoading(true);
    try {
      await register(username.trim(), email.trim(), password);
      Alert.alert('Berhasil', 'Akun berhasil dibuat, silakan login', [
        { text: 'OK', onPress: () => router.replace('/(auth)/login') },
      ]);
    } catch (err: any) {
      if (err.response) {
        // Server returned an error (4xx, 5xx)
        const msg = err.response.data?.message || 'Registrasi gagal, coba lagi';
        setError(msg);
      } else if (err.request) {
        // Request was made but no response (Network error)
        setError('Tidak dapat menghubungi server. Pastikan koneksi internet stabil dan server sedang berjalan.');
      } else {
        setError('Terjadi kesalahan sistem, silakan coba lagi nanti.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.logo}>
            <Text style={styles.logoRed}>H</Text>
            <Text style={styles.logoDark}>AK</Text>
          </Text>
          <Text style={styles.logoSub}>Hub Aduan Kita</Text>
          <Text style={styles.title}>Buat Akun Baru</Text>
          <Text style={styles.subtitle}>Bergabung dan sampaikan aduanmu</Text>
        </View>

        <View style={styles.form}>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Text style={styles.label}>Username</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan username"
            placeholderTextColor={HAKColors.textSecondary}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan email"
            placeholderTextColor={HAKColors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Minimal 6 karakter"
            placeholderTextColor={HAKColors.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Daftar</Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Sudah punya akun? </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity>
                <Text style={styles.loginLink}>Masuk</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: HAKColors.background },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  header: { alignItems: 'center', marginBottom: 40 },
  logo: { fontSize: 48, fontWeight: 'bold' },
  logoRed: { color: HAKColors.primary },
  logoDark: { color: HAKColors.secondary },
  logoSub: { color: HAKColors.textSecondary, fontSize: 14, marginTop: -4 },
  title: { fontSize: 24, fontWeight: '700', color: HAKColors.textPrimary, marginTop: 24 },
  subtitle: { fontSize: 14, color: HAKColors.textSecondary, marginTop: 4 },
  form: { gap: 8 },
  errorText: {
    color: HAKColors.primary,
    fontSize: 13,
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  label: { fontSize: 14, fontWeight: '600', color: HAKColors.textPrimary, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: HAKColors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: HAKColors.textPrimary,
    backgroundColor: '#F9FAFB',
    marginBottom: 12,
  },
  button: {
    backgroundColor: HAKColors.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  loginText: { color: HAKColors.textSecondary, fontSize: 14 },
  loginLink: { color: HAKColors.primary, fontSize: 14, fontWeight: '600' },
});
