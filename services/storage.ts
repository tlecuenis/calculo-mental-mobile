import AsyncStorage from '@react-native-async-storage/async-storage';
import { RoundStats } from '../constants/game';

const STORAGE_KEYS = {
  HISTORY: '@mental_math_history',
  HIGH_SCORES: '@mental_math_high_scores',
};

export const saveRoundStats = async (stats: RoundStats) => {
  try {
    const existingHistory = await getHistory();
    const updatedHistory = [stats, ...existingHistory].slice(0, 50); // Keep last 50 games
    await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updatedHistory));

    // Update high scores
    const highScores = await getHighScores();
    const modeKey = stats.settings.mode;
    if (!highScores[modeKey] || stats.score > highScores[modeKey]) {
      highScores[modeKey] = stats.score;
      await AsyncStorage.setItem(STORAGE_KEYS.HIGH_SCORES, JSON.stringify(highScores));
    }
  } catch (error) {
    console.error('Error saving round stats:', error);
  }
};

export const getHistory = async (): Promise<RoundStats[]> => {
  try {
    const history = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
    return history ? JSON.parse(history) : [];
  } catch (error) {
    console.error('Error getting history:', error);
    return [];
  }
};

export const getHighScores = async (): Promise<Record<string, number>> => {
  try {
    const scores = await AsyncStorage.getItem(STORAGE_KEYS.HIGH_SCORES);
    return scores ? JSON.parse(scores) : {};
  } catch (error) {
    console.error('Error getting high scores:', error);
    return {};
  }
};

export const clearData = async () => {
  try {
    await AsyncStorage.multiRemove([STORAGE_KEYS.HISTORY, STORAGE_KEYS.HIGH_SCORES]);
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};
