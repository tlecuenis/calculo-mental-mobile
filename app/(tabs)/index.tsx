import React, { useState, useEffect } from 'react';
import { StyleSheet, TouchableOpacity, ScrollView, View, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { useIsFocused } from '@react-navigation/native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Difficulty, GameMode } from '@/constants/game';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { getHighScores } from '@/services/storage';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const isFocused = useIsFocused();
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [mode, setMode] = useState<GameMode>('classic');
  const [iterations, setIterations] = useState(10);
  const [highScores, setHighScores] = useState<Record<string, number>>({});

  useEffect(() => {
    if (isFocused) loadHighScores();
  }, [isFocused]);

  const loadHighScores = async () => {
    const scores = await getHighScores();
    setHighScores(scores);
  };

  const startGame = () => {
    router.push({
      pathname: '/game',
      params: { difficulty, mode, iterations },
    });
  };

  const currentHighScore = highScores[mode] || 0;

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInUp.duration(600)} style={styles.header}>
          <ThemedText style={styles.title}>Mental<ThemedText style={styles.titleBold}>Math</ThemedText></ThemedText>
          <ThemedText style={styles.subtitle}>Desafía tu mente cada día</ThemedText>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(600)} style={styles.scoreCard}>
          <View style={styles.scoreInfo}>
            <ThemedText style={styles.scoreLabel}>RÉCORD ACTUAL</ThemedText>
            <ThemedText style={styles.scoreValue}>{currentHighScore} pts</ThemedText>
          </View>
          <IconSymbol name="gamecontroller.fill" size={40} color="rgba(255,255,255,0.3)" />
        </Animated.View>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Dificultad</ThemedText>
          <View style={styles.difficultyContainer}>
            {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
              <TouchableOpacity
                key={level}
                style={[styles.diffButton, difficulty === level && styles.diffButtonActive]}
                onPress={() => setDifficulty(level)}
              >
                <ThemedText style={[styles.diffText, difficulty === level && styles.textWhite]}>
                  {level === 'easy' ? 'Fácil' : level === 'medium' ? 'Medio' : 'Difícil'}
                </ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Modo de Juego</ThemedText>
          <View style={styles.modeGrid}>
            {[
              { id: 'classic', label: 'Clásico', icon: 'pencil.circle.fill', color: '#6366f1' },
              { id: 'true_false', label: 'V / F', icon: 'checkmark.circle.fill', color: '#10b981' },
              { id: 'multiple_choice', label: 'Múltiple', icon: 'list.bullet.circle.fill', color: '#f59e0b' },
              { id: 'time_attack', label: 'Blitz', icon: 'clock.fill', color: '#ef4444' },
            ].map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[
                  styles.modeCard,
                  mode === m.id && { borderColor: m.color, backgroundColor: m.color + '10' }
                ]}
                onPress={() => setMode(m.id as GameMode)}
              >
                <View style={[styles.iconCircle, { backgroundColor: mode === m.id ? m.color : '#f1f5f9' }]}>
                  <IconSymbol name={m.icon as any} size={24} color={mode === m.id ? '#fff' : '#64748b'} />
                </View>
                <ThemedText style={[styles.modeLabel, mode === m.id && { color: m.color }]}>{m.label}</ThemedText>
                {mode === m.id && <View style={[styles.activeDot, { backgroundColor: m.color }]} />}
              </TouchableOpacity>
            ))}
          </View>
        </ThemedView>

        {mode !== 'time_attack' && (
          <Animated.View entering={FadeInDown.delay(400)} style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Rondas: {iterations}</ThemedText>
            <View style={styles.difficultyContainer}>
              {[5, 10, 20, 50].map(val => (
                <TouchableOpacity
                  key={val}
                  style={[styles.iterButton, iterations === val && styles.iterButtonActive]}
                  onPress={() => setIterations(val)}
                >
                  <ThemedText style={[styles.iterText, iterations === val && styles.textWhite]}>{val}</ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        )}

        <TouchableOpacity style={styles.playButton} onPress={startGame} activeOpacity={0.8}>
          <ThemedText style={styles.playButtonText}>COMENZAR DESAFÍO</ThemedText>
          <IconSymbol name="chevron.right" size={20} color="#fff" />
        </TouchableOpacity>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  scrollContent: { padding: 24, paddingTop: 60, paddingBottom: 40 },
  header: { marginBottom: 32 },
  title: { fontSize: 36, color: '#1e293b' },
  titleBold: { fontWeight: '900', color: '#6366f1' },
  subtitle: { fontSize: 16, color: '#64748b', marginTop: 4 },
  scoreCard: {
    backgroundColor: '#1e293b',
    borderRadius: 24,
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  scoreInfo: { flex: 1 },
  scoreLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  scoreValue: { color: '#fff', fontSize: 32, fontWeight: '800', marginTop: 4 },
  section: { marginBottom: 28 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#334155', marginBottom: 16 },
  difficultyContainer: { flexDirection: 'row', gap: 10, width: '100%' },
  diffButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  diffButtonActive: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  diffText: { fontWeight: '600', color: '#64748b' },
  modeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, width: '100%' },
  modeCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  modeLabel: { fontWeight: '700', color: '#475569', fontSize: 14, textAlign: 'center' },
  activeDot: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4 },
  iterButton: { flex: 1, paddingVertical: 10, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  iterButtonActive: { backgroundColor: '#334155', borderColor: '#334155' },
  iterText: { fontWeight: '600', color: '#64748b' },
  playButton: {
    backgroundColor: '#6366f1',
    flexDirection: 'row',
    height: 64,
    width: '100%',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 10,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  playButtonText: { color: '#fff', fontSize: 18, fontWeight: '800', letterSpacing: 1 },
  textWhite: { color: '#fff' },
});
