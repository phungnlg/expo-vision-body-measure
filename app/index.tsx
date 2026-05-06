import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSessionStore } from '@/store/sessionStore';

export default function HomeScreen() {
  const sessions = useSessionStore((s) => s.sessions);
  const referenceHeightCm = useSessionStore((s) => s.referenceHeightCm);
  const setReferenceHeight = useSessionStore((s) => s.setReferenceHeight);
  const [draft, setDraft] = useState(referenceHeightCm?.toString() ?? '');

  const apply = () => {
    const n = Number(draft);
    if (Number.isFinite(n) && n > 50 && n < 250) {
      setReferenceHeight(n);
    } else {
      Alert.alert('Invalid', 'Enter cm between 50 and 250.');
    }
  };

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.label}>Reference height (cm)</Text>
        <View style={styles.row}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="e.g. 175"
            placeholderTextColor="#555"
            keyboardType="numeric"
            style={styles.input}
          />
          <Pressable onPress={apply} style={styles.applyBtn}>
            <Text style={styles.applyText}>Set</Text>
          </Pressable>
        </View>
        <Text style={styles.hint}>
          Optional. Used to calibrate pixel-to-cm. Without it, height is estimated from image proportions only.
        </Text>

        <Pressable style={styles.cta} onPress={() => router.push('/capture')}>
          <Text style={styles.ctaText}>Start capture</Text>
        </Pressable>

        <Text style={styles.section}>Recent sessions</Text>
        {sessions.length === 0 && <Text style={styles.empty}>No sessions yet.</Text>}
        {sessions.map((s) => (
          <View key={s.id} style={styles.session}>
            <Text style={styles.sessionTitle}>{new Date(s.createdAt).toLocaleString()}</Text>
            <Text style={styles.sessionLine}>
              Height: {s.metrics.estimatedHeightCm ? `${s.metrics.estimatedHeightCm} cm` : 'n/a'}
            </Text>
            <Text style={styles.sessionLine}>
              Symmetry: {(s.metrics.symmetryScore * 100).toFixed(0)}% | Visibility:{' '}
              {(s.metrics.visibilityScore * 100).toFixed(0)}% | Frames: {s.metrics.framesUsed}
            </Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  body: { padding: 16, gap: 12 },
  label: { color: '#aaa', fontSize: 13 },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, backgroundColor: '#111', color: '#fff', padding: 12, borderRadius: 8 },
  applyBtn: { backgroundColor: '#222', paddingHorizontal: 16, justifyContent: 'center', borderRadius: 8 },
  applyText: { color: '#7af', fontWeight: '700' },
  hint: { color: '#555', fontSize: 11 },
  cta: { backgroundColor: '#7af', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  ctaText: { color: '#000', fontSize: 16, fontWeight: '700' },
  section: { color: '#fff', fontSize: 16, fontWeight: '700', marginTop: 24 },
  empty: { color: '#555' },
  session: { backgroundColor: '#111', padding: 12, borderRadius: 8 },
  sessionTitle: { color: '#fff', fontWeight: '600' },
  sessionLine: { color: '#aaa', fontSize: 12, marginTop: 4 },
});
