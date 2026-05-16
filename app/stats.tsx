import React from 'react';
import { StyleSheet, TouchableOpacity, ScrollView, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { RoundStats } from '@/constants/game';

export default function StatsScreen() {
  const params = useLocalSearchParams<{ stats: string }>();
  const router = useRouter();
  const stats: RoundStats = JSON.parse(params.stats);

  const StatItem = ({ label, value, color }: { label: string; value: string | number; color?: string }) => (
    <View style={styles.statItem}>
      <ThemedText style={styles.statLabel}>{label}</ThemedText>
      <ThemedText style={[styles.statValue, color ? { color } : {}]}>{value}</ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedText type="title" style={styles.title}>Resultados</ThemedText>
        
        <ThemedView style={styles.card}>
          <ThemedText style={styles.scoreTitle}>Puntaje Total</ThemedText>
          <ThemedText style={styles.finalScore}>{stats.score}</ThemedText>
        </ThemedView>

        <View style={styles.statsGrid}>
          <StatItem label="Correctas" value={`${stats.correctAnswers} / ${stats.totalQuestions}`} color="#10b981" />
          <StatItem label="Tiempo" value={`${stats.averageResponseTime.toFixed(2)}s`} />
          <StatItem label="Precisión" value={`${((stats.correctAnswers / (stats.totalQuestions || 1)) * 100).toFixed(0)}%`} />
          <StatItem label="Nivel" value={stats.settings.difficulty.toUpperCase()} />
        </View>

        <TouchableOpacity style={styles.button} onPress={() => router.replace('/')}>
          <ThemedText style={styles.buttonText}>VOLVER AL INICIO</ThemedText>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]} 
          onPress={() => router.replace({
            pathname: '/game',
            params: { ...stats.settings }
          })}
        >
          <ThemedText style={styles.buttonText}>REINTENTAR</ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollContent: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  title: {
    textAlign: 'center',
    marginBottom: 32,
    fontSize: 32,
    fontWeight: '900',
    color: '#1e293b',
  },
  card: {
    padding: 32,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: '#6366f1',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  scoreTitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 8,
  },
  finalScore: {
    color: '#fff',
    fontSize: 72,
    fontWeight: '900',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  statItem: {
    width: '48%',
    padding: 20,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94a3b8',
    letterSpacing: 1,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1e293b',
  },
  button: {
    backgroundColor: '#1e293b',
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
  secondaryButton: {
    backgroundColor: '#6366f1',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
