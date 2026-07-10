import { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
  FlatList,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import api from '@/lib/api';
import { HAKColors } from '@/constants/theme';
import { BASE_URL } from '@/lib/api';
import { StatusBadge } from '@/components/status-badge';

const { width } = Dimensions.get('window');

interface Statistik {
  total: number;
  approved: number;
  pending: number;
  rejected: number;
}

interface PublicReport {
  id: number;
  header: string;
  image: string | null;
  category_name: string;
  location: string;
  total_likes: number;
  status: 'pending' | 'approved' | 'rejected';
}

const STAT_ITEMS = [
  { key: 'approved', label: 'Approved', desc: 'Laporan telah diverifikasi dan diteruskan untuk diproses.', color: '#10B981' },
  { key: 'pending', label: 'Pending', desc: 'Laporan sedang menunggu verifikasi dari admin.', color: '#F59E0B' },
  { key: 'rejected', label: 'Ditolak', desc: 'Laporan tidak memenuhi syarat dan ditolak.', color: HAKColors.primary },
  { key: 'total', label: 'Total', desc: 'Total seluruh laporan yang masuk ke sistem.', color: HAKColors.secondary },
];

const PANDUAN = [
  { no: '1', title: 'Daftar Akun', desc: 'Buat akun dengan email dan password untuk mulai menggunakan platform' },
  { no: '2', title: 'Buat laporan', desc: 'Isi form laporan lengkap dengan foto, lokasi, dan kategori kejadian' },
  { no: '3', title: 'Laporan Diproses', desc: 'Admin akan meninjau dan menindaklanjuti laporan yang masuk' },
  { no: '4', title: 'Pantau Status', desc: 'Cek status laporan dan terima notifikasi perkembangan laporanmu' },
];

export default function BerandaScreen() {
  const router = useRouter();
  const [statistik, setStatistik] = useState<Statistik | null>(null);
  const [reports, setReports] = useState<PublicReport[]>([]);
  const [loadingStat, setLoadingStat] = useState(true);
  const [loadingReports, setLoadingReports] = useState(true);

  useEffect(() => {
    api.get('/reports/statistik')
      .then((res) => setStatistik(res.data))
      .catch(() => {})
      .finally(() => setLoadingStat(false));

    api.get('/reports/public')
      .then((res) => setReports(res.data.slice(0, 6)))
      .catch(() => {})
      .finally(() => setLoadingReports(false));
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      {/* Navbar */}
      <View style={styles.navbar}>
        <Text style={styles.logo}>
          <Text style={styles.logoRed}>H</Text>
          <Text style={styles.logoDark}>AK</Text>
        </Text>
        <View style={styles.navButtons}>
          <TouchableOpacity
            style={styles.loginBtn}
            onPress={() => router.push('/(auth)/login' as any)}
          >
            <Text style={styles.loginBtnText}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.registerBtn}
            onPress={() => router.push('/(auth)/register' as any)}
          >
            <Text style={styles.registerBtnText}>Daftar</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Hero Section */}
      <View style={styles.hero}>
        <View style={styles.heroContent}>
          <Text style={styles.heroTag}>Layanan Pengaduan Masyarakat</Text>
          <Text style={styles.heroDesc}>
            HAK membuka layanan publik bagi masyarakat yang ingin melaporkan atau mengklarifikasi adanya dugaan Tindak Pidana Korupsi melalui layanan Pengaduan Masyarakat.
          </Text>
          <View style={styles.heroBtns}>
            <TouchableOpacity
              style={styles.heroBtn}
              onPress={() => router.push('/(auth)/login' as any)}
            >
              <Text style={styles.heroBtnText}>💬 Forum</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.heroBtn, styles.heroBtnOutline]}
              onPress={() => router.push('/(auth)/register' as any)}
            >
              <Text style={styles.heroBtnOutlineText}>📋 Laporan</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Contact card */}
        <View style={styles.contactCard}>
          <Text style={styles.contactTitle}>Create Report From</Text>
          <Text style={styles.contactItem}>🌐 hak.hub-aduan.id</Text>
          <Text style={styles.contactItem}>📞 +62 (Call Center)</Text>
          <Text style={styles.contactItem}>✉️ pengaduan@hak.go.id</Text>
        </View>
      </View>

      {/* Statistik Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Partisipasi masyarakat adalah{'\n'}kunci perubahan</Text>

        {loadingStat ? (
          <ActivityIndicator color={HAKColors.primary} style={{ marginTop: 20 }} />
        ) : (
          <View style={styles.statGrid}>
            {STAT_ITEMS.map((item) => (
              <View key={item.key} style={styles.statCard}>
                <View style={[styles.statCircle, { backgroundColor: item.color }]}>
                  <Text style={styles.statNumber}>
                    {statistik ? (statistik as any)[item.key] : 0}
                  </Text>
                </View>
                <Text style={styles.statLabel}>{item.label}</Text>
                <Text style={styles.statDesc}>{item.desc}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Panduan Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Panduan pembuatan laporan{'\n'}masyarakat</Text>
        <View style={styles.panduanList}>
          {PANDUAN.map((p) => (
            <View key={p.no} style={styles.panduanItem}>
              <Text style={styles.panduanNo}>{p.no}</Text>
              <View style={styles.panduanContent}>
                <Text style={styles.panduanTitle}>{p.title}</Text>
                <Text style={styles.panduanDesc}>{p.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Statistik Laporan Publik */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Statistik</Text>
        {loadingReports ? (
          <ActivityIndicator color={HAKColors.primary} style={{ marginTop: 16 }} />
        ) : (
          <View style={styles.reportGrid}>
            {reports.map((r) => {
              const imageUri = r.image ? `${BASE_URL}/uploads/${r.image}` : null;
              return (
                <TouchableOpacity
                  key={r.id}
                  style={styles.reportGridItem}
                  onPress={() => router.push(`/(auth)/login` as any)}
                >
                  {imageUri ? (
                    <Image source={{ uri: imageUri }} style={styles.reportGridImg} />
                  ) : (
                    <View style={[styles.reportGridImg, styles.reportGridImgPlaceholder]}>
                      <Text style={{ fontSize: 24 }}>📷</Text>
                    </View>
                  )}
                  <View style={styles.reportGridOverlay}>
                    <Text style={styles.reportGridLikes}>👍 {r.total_likes}</Text>
                    <Text style={styles.reportGridTitle} numberOfLines={2}>{r.header}</Text>
                    <Text style={styles.reportGridCat}>{r.category_name}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerLogo}>
          <Text style={styles.logoRed}>H</Text>
          <Text style={{ color: HAKColors.secondary }}>AK</Text>
        </Text>
        <Text style={styles.footerSub}>Hub Aduan Kita</Text>
        <View style={styles.footerLinks}>
          <View style={styles.footerCol}>
            <Text style={styles.footerColTitle}>Navigasi</Text>
            <Text style={styles.footerLink}>Beranda</Text>
            <Text style={styles.footerLink}>Tentang</Text>
            <Text style={styles.footerLink}>Statistik</Text>
            <Text style={styles.footerLink}>Forum</Text>
          </View>
          <View style={styles.footerCol}>
            <Text style={styles.footerColTitle}>Akun</Text>
            <Text style={styles.footerLink}>Masuk</Text>
            <Text style={styles.footerLink}>Daftar</Text>
          </View>
          <View style={styles.footerCol}>
            <Text style={styles.footerColTitle}>Kontak</Text>
            <Text style={styles.footerLink}>hak@hubaduan.id</Text>
            <Text style={styles.footerLink}>(021) 1234-5678</Text>
            <Text style={styles.footerLink}>Jakarta, Indonesia</Text>
          </View>
        </View>
        <Text style={styles.footerCopy}>© 2025 HAK - Hub Aduan Kita. All Rights Reserved.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: HAKColors.background },
  scroll: { paddingBottom: 0 },

  // Navbar
  navbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: HAKColors.border,
    backgroundColor: HAKColors.background,
  },
  logo: { fontSize: 26, fontWeight: 'bold' },
  logoRed: { color: HAKColors.primary },
  logoDark: { color: HAKColors.secondary },
  navButtons: { flexDirection: 'row', gap: 8 },
  loginBtn: {
    backgroundColor: HAKColors.primary,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
  },
  loginBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  registerBtn: {
    borderWidth: 1,
    borderColor: HAKColors.secondary,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
  },
  registerBtnText: { color: HAKColors.secondary, fontWeight: '700', fontSize: 13 },

  // Hero
  hero: {
    backgroundColor: HAKColors.secondary,
    padding: 20,
    gap: 16,
  },
  heroContent: { gap: 10 },
  heroTag: { color: HAKColors.primary, fontWeight: '700', fontSize: 16 },
  heroDesc: { color: '#ccc', fontSize: 13, lineHeight: 20 },
  heroBtns: { flexDirection: 'row', gap: 10, marginTop: 6 },
  heroBtn: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 6,
  },
  heroBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  heroBtnOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  heroBtnOutlineText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  contactCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 10,
    padding: 14,
    gap: 6,
  },
  contactTitle: { color: '#fff', fontWeight: '700', fontSize: 13, marginBottom: 4 },
  contactItem: { color: '#ccc', fontSize: 12 },

  // Section
  section: { padding: 20 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: HAKColors.textPrimary,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 26,
  },

  // Stat grid
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'center',
  },
  statCard: {
    width: (width - 56) / 2,
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: HAKColors.border,
    gap: 6,
  },
  statCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  statNumber: { color: '#fff', fontWeight: '800', fontSize: 18 },
  statLabel: { fontSize: 14, fontWeight: '700', color: HAKColors.textPrimary },
  statDesc: { fontSize: 11, color: HAKColors.textSecondary, textAlign: 'center', lineHeight: 16 },

  // Panduan
  panduanList: { gap: 16 },
  panduanItem: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  panduanNo: {
    fontSize: 16,
    fontWeight: '800',
    color: HAKColors.primary,
    width: 24,
    textAlign: 'center',
  },
  panduanContent: { flex: 1 },
  panduanTitle: { fontSize: 14, fontWeight: '700', color: HAKColors.textPrimary, marginBottom: 2 },
  panduanDesc: { fontSize: 13, color: HAKColors.textSecondary, lineHeight: 18 },

  // Report grid
  reportGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  reportGridItem: {
    width: (width - 56) / 3,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  reportGridImg: { width: '100%', aspectRatio: 1, backgroundColor: '#1a1a1a' },
  reportGridImgPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  reportGridOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 6,
  },
  reportGridLikes: { color: '#fff', fontSize: 10, marginBottom: 2 },
  reportGridTitle: { color: '#fff', fontSize: 10, fontWeight: '700', lineHeight: 13 },
  reportGridCat: { color: '#ccc', fontSize: 9 },

  // Footer
  footer: {
    backgroundColor: '#E5E5E5',
    padding: 24,
    gap: 12,
    alignItems: 'center',
  },
  footerLogo: { fontSize: 28, fontWeight: 'bold' },
  footerSub: { color: HAKColors.textSecondary, fontSize: 12, marginTop: -8 },
  footerLinks: { flexDirection: 'row', gap: 20, marginTop: 8 },
  footerCol: { gap: 4 },
  footerColTitle: { fontSize: 12, fontWeight: '700', color: HAKColors.textPrimary, marginBottom: 4 },
  footerLink: { fontSize: 11, color: HAKColors.textSecondary },
  footerCopy: { fontSize: 11, color: HAKColors.textSecondary, textAlign: 'center', marginTop: 8 },
});
