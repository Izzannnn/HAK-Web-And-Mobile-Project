import { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import api from '@/lib/api';
import { HAKColors } from '@/constants/theme';

interface Category {
  id: number;
  category_name: string;
}

export default function CreateReportScreen() {
  const router = useRouter();
  const [header, setHeader] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [location, setLocation] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [body, setBody] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [image, setImage] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showCategoryPicker, setShowCategoryPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Izin diperlukan', 'Izinkan akses galeri untuk upload foto');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      const ext = asset.uri.split('.').pop() ?? 'jpg';
      setImage({ uri: asset.uri, name: `photo.${ext}`, type: `image/${ext}` });
    }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!header.trim()) e.header = 'Judul wajib diisi';
    if (!categoryId) e.category = 'Kategori wajib dipilih';
    if (!location.trim()) e.location = 'Lokasi wajib diisi';
    if (!incidentDate.trim()) e.incidentDate = 'Tanggal kejadian wajib diisi';
    if (!body.trim()) e.body = 'Deskripsi wajib diisi';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('header', header.trim());
      formData.append('body', body.trim());
      formData.append('location', location.trim());
      formData.append('incident_date', incidentDate.trim());
      formData.append('category_id', String(categoryId));
      formData.append('is_public', String(isPublic));
      if (image) {
        formData.append('image', { uri: image.uri, name: image.name, type: image.type } as any);
      }
      await api.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Berhasil', 'Laporan berhasil dikirim!', [
        { text: 'OK', onPress: () => router.replace('/(tabs)') },
      ]);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Gagal mengirim laporan, coba lagi';
      Alert.alert('Gagal', msg);
    } finally {
      setLoading(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id === categoryId);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.closeBtn}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Buat Laporan Baru</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <Text style={styles.subtitle}>Sampaikan aduanmu kepada kami</Text>

        {/* Judul */}
        <Text style={styles.label}>Judul Laporan</Text>
        <TextInput
          style={[styles.input, errors.header && styles.inputError]}
          placeholder="Masukkan judul"
          placeholderTextColor={HAKColors.textSecondary}
          value={header}
          onChangeText={setHeader}
        />
        {errors.header && <Text style={styles.fieldError}>{errors.header}</Text>}

        {/* Kategori */}
        <Text style={styles.label}>Kategori</Text>
        <TouchableOpacity
          style={[styles.input, styles.picker, errors.category && styles.inputError]}
          onPress={() => setShowCategoryPicker(!showCategoryPicker)}
        >
          <Text style={{ color: selectedCategory ? HAKColors.textPrimary : HAKColors.textSecondary }}>
            {selectedCategory ? selectedCategory.category_name : 'Pilih Kategori'}
          </Text>
          <Text style={styles.chevron}>▼</Text>
        </TouchableOpacity>
        {errors.category && <Text style={styles.fieldError}>{errors.category}</Text>}
        {showCategoryPicker && (
          <View style={styles.dropdown}>
            {categories.map((c) => (
              <TouchableOpacity
                key={c.id}
                style={styles.dropdownItem}
                onPress={() => { setCategoryId(c.id); setShowCategoryPicker(false); }}
              >
                <Text style={[styles.dropdownText, categoryId === c.id && styles.dropdownSelected]}>
                  {c.category_name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Lokasi */}
        <Text style={styles.label}>Lokasi Kejadian</Text>
        <TextInput
          style={[styles.input, errors.location && styles.inputError]}
          placeholder="Masukkan lokasi"
          placeholderTextColor={HAKColors.textSecondary}
          value={location}
          onChangeText={setLocation}
        />
        {errors.location && <Text style={styles.fieldError}>{errors.location}</Text>}

        {/* Tanggal */}
        <Text style={styles.label}>Tanggal Kejadian</Text>
        <TextInput
          style={[styles.input, errors.incidentDate && styles.inputError]}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={HAKColors.textSecondary}
          value={incidentDate}
          onChangeText={setIncidentDate}
          keyboardType="numeric"
        />
        {errors.incidentDate && <Text style={styles.fieldError}>{errors.incidentDate}</Text>}

        {/* Deskripsi */}
        <Text style={styles.label}>Deskripsi</Text>
        <TextInput
          style={[styles.input, styles.textarea, errors.body && styles.inputError]}
          placeholder="Jelaskan kejadian secara detail..."
          placeholderTextColor={HAKColors.textSecondary}
          value={body}
          onChangeText={setBody}
          multiline
          numberOfLines={5}
          textAlignVertical="top"
        />
        {errors.body && <Text style={styles.fieldError}>{errors.body}</Text>}

        {/* Upload Foto */}
        <Text style={styles.label}>Foto (opsional)</Text>
        <TouchableOpacity style={styles.imageUpload} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image.uri }} style={styles.previewImage} />
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Text style={styles.uploadIcon}>📷</Text>
              <Text style={styles.uploadText}>Tap untuk upload foto</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Visibilitas */}
        <Text style={styles.label}>Visibilitas</Text>
        <View style={styles.radioGroup}>
          <TouchableOpacity style={styles.radioOption} onPress={() => setIsPublic(true)}>
            <View style={[styles.radioCircle, isPublic && styles.radioSelected]} />
            <Text style={styles.radioLabel}>Publik</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.radioOption} onPress={() => setIsPublic(false)}>
            <View style={[styles.radioCircle, !isPublic && styles.radioSelected]} />
            <Text style={styles.radioLabel}>Privat</Text>
          </TouchableOpacity>
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.btnDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitText}>Kirim Laporan</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: HAKColors.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: HAKColors.border,
  },
  closeBtn: { fontSize: 18, color: HAKColors.primary, fontWeight: '700' },
  topTitle: { fontSize: 16, fontWeight: '700', color: HAKColors.textPrimary },
  scroll: { padding: 16, paddingBottom: 40 },
  subtitle: { fontSize: 13, color: HAKColors.textSecondary, marginBottom: 20, textAlign: 'center' },
  label: { fontSize: 14, fontWeight: '600', color: HAKColors.textPrimary, marginBottom: 6, marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: HAKColors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: HAKColors.textPrimary,
    backgroundColor: '#F9FAFB',
    marginBottom: 4,
  },
  inputError: { borderColor: HAKColors.primary },
  fieldError: { fontSize: 12, color: HAKColors.primary, marginBottom: 8 },
  textarea: { height: 100 },
  picker: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chevron: { color: HAKColors.textSecondary },
  dropdown: {
    borderWidth: 1,
    borderColor: HAKColors.border,
    borderRadius: 8,
    backgroundColor: HAKColors.background,
    marginBottom: 8,
    overflow: 'hidden',
  },
  dropdownItem: { padding: 12, borderBottomWidth: 1, borderBottomColor: HAKColors.border },
  dropdownText: { fontSize: 14, color: HAKColors.textPrimary },
  dropdownSelected: { color: HAKColors.primary, fontWeight: '600' },
  imageUpload: {
    borderWidth: 1,
    borderColor: HAKColors.border,
    borderRadius: 8,
    borderStyle: 'dashed',
    marginBottom: 4,
    overflow: 'hidden',
  },
  uploadPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F9FAFB',
  },
  uploadIcon: { fontSize: 28, marginBottom: 6 },
  uploadText: { fontSize: 13, color: HAKColors.textSecondary },
  previewImage: { width: '100%', height: 180, resizeMode: 'cover' },
  radioGroup: { flexDirection: 'row', gap: 20, marginBottom: 8 },
  radioOption: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  radioCircle: {
    width: 18, height: 18, borderRadius: 9,
    borderWidth: 2, borderColor: HAKColors.border,
  },
  radioSelected: { borderColor: HAKColors.primary, backgroundColor: HAKColors.primary },
  radioLabel: { fontSize: 14, color: HAKColors.textPrimary },
  submitBtn: {
    backgroundColor: HAKColors.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  btnDisabled: { opacity: 0.6 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
