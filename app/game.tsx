import React, { useEffect, useState } from 'react';
import { StyleSheet, TouchableOpacity, View, TextInput, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Animated, { useAnimatedStyle, withTiming, withSequence, withSpring, useSharedValue } from 'react-native-reanimated';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useGameEngine } from '@/hooks/use-game-engine';
import { Difficulty, GameMode } from '@/constants/game';
import { IconSymbol } from '@/components/ui/icon-symbol';

const { width } = Dimensions.get('window');

export default function GameScreen() {
  const params = useLocalSearchParams<{ difficulty: Difficulty; mode: GameMode; iterations: string }>();
  const router = useRouter();
  const [answer, setAnswer] = useState('');
  const scale = useSharedValue(1);

  const {
    currentOperation,
    iteration,
    score,
    timeLeft,
    isGameOver,
    roundStats,
    startGame,
    handleAnswer,
  } = useGameEngine({
    difficulty: params.difficulty as Difficulty,
    mode: params.mode as GameMode,
    iterations: parseInt(params.iterations || '10'),
  });

  useEffect(() => {
    startGame();
  }, [startGame]);

  useEffect(() => {
    if (isGameOver && roundStats) {
      router.replace({
        pathname: '/stats',
        params: { stats: JSON.stringify(roundStats) },
      });
    }
  }, [isGameOver, roundStats, router]);

  const onAnswerSubmit = () => {
    if (params.mode === 'classic' || params.mode === 'time_attack') {
      const isCorrect = parseFloat(answer) === currentOperation?.result;
      
      // Animación de feedback
      scale.value = withSequence(
        withTiming(isCorrect ? 1.1 : 0.9, { duration: 100 }),
        withSpring(1)
      );

      handleAnswer(parseFloat(answer));
      setAnswer('');
    }
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  if (!currentOperation) return null;

  const maxT = params.mode === 'time_attack' 
    ? (params.difficulty === 'easy' ? 30 : params.difficulty === 'medium' ? 45 : 60)
    : (params.difficulty === 'easy' ? 10 : params.difficulty === 'medium' ? 7 : 5);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ThemedView style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <IconSymbol name="chevron.left" size={24} color="#1e293b" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <ThemedText style={styles.headerLabel}>PREGUNTA</ThemedText>
          <ThemedText style={styles.headerValue}>{iteration}</ThemedText>
        </View>
        <View style={[styles.headerInfo, { alignItems: 'flex-end' }]}>
          <ThemedText style={styles.headerLabel}>PUNTAJE</ThemedText>
          <ThemedText style={[styles.headerValue, { color: '#6366f1' }]}>{score}</ThemedText>
        </View>
      </ThemedView>

      <View style={styles.timerContainer}>
        <View style={styles.timerTrack}>
          <Animated.View 
            style={[
              styles.timerFill, 
              { 
                width: `${(timeLeft / maxT) * 100}%`,
                backgroundColor: timeLeft < 5 ? '#ef4444' : '#6366f1'
              }
            ]} 
          />
        </View>
        <ThemedText style={[styles.timerText, timeLeft < 5 && { color: '#ef4444' }]}>
          {timeLeft.toFixed(1)}s
        </ThemedText>
      </View>

      <View style={styles.gameArea}>
        <Animated.View style={[styles.operationCard, animatedStyle]}>
          <View style={styles.equationRow}>
            <ThemedText style={styles.equationText} numberOfLines={1} adjustsFontSizeToFit>
              {currentOperation.text}
            </ThemedText>
            <ThemedText style={styles.equalText}> = </ThemedText>
            {params.mode === 'true_false' ? (
              <ThemedText style={styles.resultText} numberOfLines={1} adjustsFontSizeToFit>
                {currentOperation.result}
              </ThemedText>
            ) : (
              <ThemedText style={styles.resultPlaceholder} numberOfLines={1} adjustsFontSizeToFit>
                ?
              </ThemedText>
            )}
          </View>
        </Animated.View>

        {(params.mode === 'classic' || params.mode === 'time_attack') && (
          <View style={styles.inputSection}>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={answer}
              onChangeText={setAnswer}
              autoFocus
              placeholder="?"
              placeholderTextColor="#cbd5e1"
              onSubmitEditing={onAnswerSubmit}
            />
            <TouchableOpacity style={styles.submitButton} onPress={onAnswerSubmit}>
              <IconSymbol name="paperplane.fill" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {params.mode === 'true_false' && (
          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#10b981' }]} 
              onPress={() => handleAnswer(true)}
            >
              <IconSymbol name="checkmark.circle.fill" size={32} color="#fff" />
              <ThemedText style={styles.actionButtonText} numberOfLines={1} adjustsFontSizeToFit>Verdadero</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: '#ef4444' }]} 
              onPress={() => handleAnswer(false)}
            >
              <IconSymbol name="pencil.circle.fill" size={32} color="#fff" />
              <ThemedText style={styles.actionButtonText} numberOfLines={1} adjustsFontSizeToFit>Falso</ThemedText>
            </TouchableOpacity>
          </View>
        )}

        {params.mode === 'multiple_choice' && (
          <View style={styles.choiceGrid}>
            {currentOperation.options?.map((opt, i) => (
              <TouchableOpacity 
                key={i} 
                style={styles.choiceItem} 
                onPress={() => handleAnswer(opt)}
              >
                <ThemedText style={styles.choiceText} numberOfLines={1} adjustsFontSizeToFit>{opt}</ThemedText>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 16,
  },
  backButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e2e8f0' },
  headerInfo: { flex: 1, alignItems: 'center' },
  headerLabel: { fontSize: 10, fontWeight: '800', color: '#94a3b8', letterSpacing: 1 },
  headerValue: { fontSize: 24, fontWeight: '900', color: '#1e293b' },
  timerContainer: { paddingHorizontal: 24, alignItems: 'center', marginBottom: 10 },
  timerTrack: { width: '100%', height: 8, backgroundColor: '#e2e8f0', borderRadius: 4, overflow: 'hidden' },
  timerFill: { height: '100%', borderRadius: 4 },
  timerText: { fontSize: 14, fontWeight: '700', color: '#64748b', marginTop: 8 },
  gameArea: { flex: 1, paddingHorizontal: 32, justifyContent: 'center', paddingBottom: 40 },
  operationCard: {
    backgroundColor: '#fff',
    borderRadius: 32,
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.1,
    shadowRadius: 30,
    elevation: 10,
    marginBottom: 32,
    minHeight: 180,
  },
  equationRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', paddingVertical: 10 },
  equationText: { fontSize: 52, fontWeight: '900', color: '#1e293b', lineHeight: 60 },
  equalText: { fontSize: 48, fontWeight: '700', color: '#64748b', lineHeight: 60 },
  resultText: { fontSize: 52, fontWeight: '900', color: '#6366f1', lineHeight: 60 },
  resultPlaceholder: { fontSize: 52, fontWeight: '900', color: '#cbd5e1', lineHeight: 60 },
  inputSection: { 
    flexDirection: 'row', 
    gap: 12, 
    alignItems: 'center', 
    justifyContent: 'center',
    width: '100%',
  },
  input: {
    width: '65%',
    height: 70,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 16,
    fontSize: 32,
    fontWeight: '700',
    color: '#1e293b',
    borderWidth: 2,
    borderColor: '#e2e8f0',
    textAlign: 'center',
  },
  submitButton: { width: 70, height: 70, backgroundColor: '#6366f1', borderRadius: 20, alignItems: 'center', justifyContent: 'center', shadowColor: '#6366f1', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 5 },
  buttonRow: { flexDirection: 'row', gap: 12, alignItems: 'center', justifyContent: 'center', width: '100%' },
  actionButton: { flex: 1, height: 100, borderRadius: 24, alignItems: 'center', justifyContent: 'center', padding: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 15, elevation: 5 },
  actionButtonText: { color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'center' },
  choiceGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  choiceItem: { width: '47%', height: 80, backgroundColor: '#fff', borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#e2e8f0', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 2 },
  choiceText: { fontSize: 28, fontWeight: '800', color: '#1e293b' },
});
