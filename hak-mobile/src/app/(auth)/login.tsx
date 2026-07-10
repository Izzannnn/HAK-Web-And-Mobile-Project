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
import { Link } from 'expo-router';
import { useAuth } from '@/hooks/use-auth';
import { HAKColors } from '@/constants/theme';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Email dan password wajib diisi');
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err: any) {
      if (err.response) {
        // Server returned an error (4xx, 5xx)
        const msg = err.response.data?.message || 'Login gagal, coba lagi';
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
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.logo}>
            <Text style={styles.logoRed}>H</Text>
            <Text style={styles.logoDark}>AK</Text>
          </Text>
          <Text style={styles.logoSub}>Hub Aduan Kita</Text>
          <Text style={styles.title}>Masuk ke Akun</Text>
          <Text style={styles.subtitle}>Sampaikan aduanmu kepada kami</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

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
            placeholder="Masukkan password"
            placeholderTextColor={HAKColors.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Masuk</Text>
            )}
          </TouchableOpacity>

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>Belum punya akun? </Text>
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity>
                <Text style={styles.registerLink}>Daftar</Text>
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
  registerRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
  registerText: { color: HAKColors.textSecondary, fontSize: 14 },
  registerLink: { color: HAKColors.primary, fontSize: 14, fontWeight: '600' },
});
