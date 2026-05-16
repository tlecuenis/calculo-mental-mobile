import React, { useState, useEffect } from 'react';
import { StyleSheet, FlatList, View, TouchableOpacity } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getHistory, clearData } from '@/services/storage';
import { RoundStats } from '@/constants/game';

export default function HistoryScreen() {
  const [history, setHistory] = useState<RoundStats[]>([]);
  const isFocused = useIsFocused();

  const loadHistory = async () => {
    const data = await getHistory();
    setHistory(data);
  };

  useEffect(() => {
    if (isFocused) {
      loadHistory();
    }
  }, [isFocused]);

  const handleClear = async () => {
    await clearData();
    setHistory([]);
  };

  const renderItem = ({ item }: { item: RoundStats }) => (
    <ThemedView style={styles.historyCard}>
      <View style={styles.cardHeader}>
        <ThemedText style={styles.dateText}>
          {new Date(item.date).toLocaleDateString()} {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </ThemedText>
        <ThemedText style={styles.modeBadge}>{item.settings.mode.replace('_', ' ')}</ThemedText>
      </View>
      <View style={styles.cardBody}>
        <View>
          <ThemedText style={styles.scoreText}>{item.score} pts</ThemedText>
          <ThemedText style={styles.diffText}>Dificultad: {item.settings.difficulty}</ThemedText>
        </View>
        <View style={styles.accuracyContainer}>
          <ThemedText style={styles.accuracyText}>
            {((item.correctAnswers / (item.totalQuestions || 1)) * 100).toFixed(0)}%
          </ThemedText>
          <ThemedText style={styles.subText}>precisión</ThemedText>
        </View>
      </View>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Historial</ThemedText>
        {history.length > 0 && (
          <TouchableOpacity onPress={handleClear}>
            <ThemedText style={styles.clearText}>Borrar todo</ThemedText>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>No hay partidas registradas aún.</ThemedText>
          </View>
        }
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  clearText: {
    color: '#ff4444',
    fontWeight: '600',
  },
  listContent: {
    padding: 20,
  },
  historyCard: {
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 15,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 5,
  },
  dateText: {
    fontSize: 12,
    opacity: 0.6,
  },
  modeBadge: {
    fontSize: 10,
    backgroundColor: '#007AFF',
    color: '#fff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    overflow: 'hidden',
    textTransform: 'uppercase',
  },
  cardBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scoreText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  diffText: {
    fontSize: 12,
    textTransform: 'capitalize',
  },
  accuracyContainer: {
    alignItems: 'center',
  },
  accuracyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#28a745',
  },
  subText: {
    fontSize: 10,
    opacity: 0.5,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: {
    opacity: 0.5,
  },
});
