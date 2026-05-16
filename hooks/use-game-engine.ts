import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  GameSettings, 
  Operation, 
  GameResult, 
  RoundStats, 
  DIFFICULTY_CONFIG, 
  SCORING_RULES 
} from '../constants/game';
import { generateOperation } from '../utils/math';
import { saveRoundStats } from '../services/storage';

export const useGameEngine = (settings: GameSettings) => {
  const [currentOperation, setCurrentOperation] = useState<Operation | null>(null);
  const [iteration, setIteration] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [history, setHistory] = useState<GameResult[]>([]);
  const [roundStats, setRoundStats] = useState<RoundStats | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const isProcessingRef = useRef<boolean>(false);
  const timeLeftValueRef = useRef<number>(0);

  const config = DIFFICULTY_CONFIG[settings.difficulty];
  const isTimeAttack = settings.mode === 'time_attack';

  const finishGame = useCallback((finalHistory: GameResult[], finalScore: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsGameOver(true);
    
    const stats: RoundStats = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      settings,
      score: finalScore,
      correctAnswers: finalHistory.filter(r => r.correct).length,
      totalQuestions: finalHistory.length,
      averageResponseTime: finalHistory.length > 0 
        ? finalHistory.reduce((acc, curr) => acc + curr.responseTime, 0) / finalHistory.length 
        : 0,
      history: finalHistory,
    };

    setRoundStats(stats);
    saveRoundStats(stats);
  }, [settings]);

  const handleAnswer = useCallback((answer: number | boolean | null) => {
    if (isProcessingRef.current || isGameOver || !currentOperation) return;

    // Bloquear respuestas manuales si el tiempo ya se agotó
    if (answer !== null && timeLeft <= 0) return;

    const responseTime = (Date.now() - startTimeRef.current) / 1000;
    let correct = false;
    let points = 0;

    if (answer === null) {
      // Solo sucede en modos NO-TimeAttack cuando el tiempo de la pregunta se agota
      isProcessingRef.current = true;
      points = SCORING_RULES.POINTS_TIMEOUT;
      setScore(s => s + points);
      setHistory(h => {
        const newHistory = [...h, { correct: false, responseTime, points }];
        setTimeout(() => {
          isProcessingRef.current = false;
          setIteration(prev => prev + 1);
        }, 500);
        return newHistory;
      });
    } else {
      if (settings.mode === 'true_false') {
        correct = answer === currentOperation.isCorrect;
      } else {
        correct = answer === currentOperation.result;
      }

      if (correct) {
        if (!isTimeAttack && timerRef.current) clearInterval(timerRef.current);
        
        isProcessingRef.current = true;
        const remainingRatio = timeLeftValueRef.current / (isTimeAttack ? config.totalTimeAttack : config.timePerOperation);
        points = remainingRatio > SCORING_RULES.QUICK_CORRECT_THRESHOLD 
          ? SCORING_RULES.POINTS_QUICK_CORRECT 
          : SCORING_RULES.POINTS_CORRECT;
        
        setScore(s => s + points);
        setHistory(h => {
          const newHistory = [...h, { correct: true, responseTime, points }];
          setTimeout(() => {
            isProcessingRef.current = false;
            setIteration(prev => prev + 1);
          }, 300); // Feedback más rápido en aciertos
          return newHistory;
        });
      } else {
        points = SCORING_RULES.POINTS_INCORRECT;
        setScore(s => s + points);
        // El usuario puede seguir intentando la misma operación
      }
    }
  }, [currentOperation, isGameOver, settings.mode, isTimeAttack, config, finishGame, score]);

  // Efecto para la lógica de rondas e iteraciones
  useEffect(() => {
    if (iteration === 0 || isGameOver) return;

    // Condición de fin por iteraciones (solo para modos clásicos)
    if (!isTimeAttack && iteration > settings.iterations) {
      finishGame(history, score);
      return;
    }

    // Generar nueva operación
    const newOp = generateOperation(settings.difficulty, settings.mode);
    setCurrentOperation(newOp);
    startTimeRef.current = Date.now();

    // En modos clásicos, reiniciamos el timer por operación
    if (!isTimeAttack) {
      timeLeftValueRef.current = config.timePerOperation;
      setTimeLeft(config.timePerOperation);

      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        timeLeftValueRef.current -= 0.1;
        setTimeLeft(prev => {
          const next = Math.max(0, prev - 0.1);
          if (next <= 0) {
            clearInterval(timerRef.current!);
            handleAnswer(null);
            return 0;
          }
          return next;
        });
      }, 100);
    }

    return () => {
      if (!isTimeAttack && timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iteration, isGameOver, settings.difficulty, settings.mode, settings.iterations, isTimeAttack, config.timePerOperation]);

  // Efecto especial para el Timer Global del Modo Contrarreloj
  useEffect(() => {
    if (!isTimeAttack || iteration === 0 || isGameOver) return;

    // Solo iniciamos el timer global una vez al empezar
    if (iteration === 1 && !timerRef.current) {
      timeLeftValueRef.current = config.totalTimeAttack;
      setTimeLeft(config.totalTimeAttack);

      timerRef.current = setInterval(() => {
        timeLeftValueRef.current -= 0.1;
        setTimeLeft(prev => {
          const next = Math.max(0, prev - 0.1);
          if (next <= 0) {
            clearInterval(timerRef.current!);
            // Al terminar el tiempo global, finalizamos el juego usando refs actuales
            setHistory(h => {
              setScore(s => {
                finishGame(h, s);
                return s;
              });
              return h;
            });
            return 0;
          }
          return next;
        });
      }, 100);
    }

    return () => {
      if (isGameOver && timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimeAttack, iteration, isGameOver, config.totalTimeAttack, finishGame]);

  const startGame = useCallback(() => {
    setIteration(1);
    setScore(0);
    setHistory([]);
    setIsGameOver(false);
    setRoundStats(null);
    isProcessingRef.current = false;
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  return {
    currentOperation,
    iteration,
    score,
    timeLeft,
    isGameOver,
    roundStats,
    startGame,
    handleAnswer,
  };
};
