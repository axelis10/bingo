import { useState, useCallback, useEffect } from 'react';
import { RotateCcw, Play, Pause, Dice6, ArrowLeft } from 'lucide-react';
import './App.css';

interface Ball {
  number: number;
  drawn: boolean;
}

type GameType = 'menu' | 'bingo' | 'parchis';

export default function App() {
  const [currentGame, setCurrentGame] = useState<GameType>('menu');

  if (currentGame === 'menu') {
    return <MainMenu onSelectGame={setCurrentGame} />;
  }

  if (currentGame === 'bingo') {
    return <BingoGame onBack={() => setCurrentGame('menu')} />;
  }

  return <div>Parchís aquí</div>;
}

function MainMenu({ onSelectGame }: { onSelectGame: (game: GameType) => void }) {
  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-5xl font-bold text-white mb-8">Juegos de Mesa</h1>

        <div className="grid md:grid-cols-2 gap-8">
          <Card
            className="bg-slate-800/50 border-slate-700 hover:border-slate-500 transition-all cursor-pointer"
            onClick={() => onSelectGame('bingo')}
          >
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-red-600 flex items-center justify-center">
                <span className="text-3xl font-bold text-white">B</span>
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">Bingo</h2>
              <p className="text-slate-400">90 bolas, extracción automática</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function BingoGame({ onBack }: { onBack: () => void }) {
  const [balls, setBalls] = useState<Ball[]>(
    Array.from({ length: 90 }, (_, i) => ({ number: i + 1, drawn: false }))
  );
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([]);
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [message, setMessage] = useState('¡Bienvenido al Bingo!');

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isAutoPlaying) {
      interval = setInterval(() => {
        const availableBalls = balls.filter((b) => !b.drawn);
        if (availableBalls.length === 0) {
          setIsAutoPlaying(false);
          setMessage('¡Todas las bolas han salido!');
          return;
        }
        drawBall();
      }, 1500);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoPlaying, balls]);

  const drawBall = useCallback(() => {
    const availableBalls = balls.filter((ball) => !ball.drawn);

    if (availableBalls.length === 0) {
      setMessage('¡Todas las bolas han salido!');
      return;
    }

    const randomIndex = Math.floor(Math.random() * availableBalls.length);
    const selectedBall = availableBalls[randomIndex];

    setBalls((prev) =>
      prev.map((ball) =>
        ball.number === selectedBall.number ? { ...ball, drawn: true } : ball
      )
    );

    setDrawnNumbers((prev) => [...prev, selectedBall.number]);
    setCurrentNumber(selectedBall.number);
    setMessage(`¡Ha salido el ${selectedBall.number}!`);
  }, [balls]);

  const resetGame = () => {
    setBalls(Array.from({ length: 90 }, (_, i) => ({ number: i + 1, drawn: false })));
    setDrawnNumbers([]);
    setCurrentNumber(null);
    setIsAutoPlaying(false);
    setMessage('¡Nueva partida!');
  };

  const getBallColor = (number: number) => {
    if (number <= 18) return 'bg-red-600';
    if (number <= 36) return 'bg-blue-600';
    if (number <= 54) return 'bg-green-600';
    if (number <= 72) return 'bg-yellow-500';
    return 'bg-purple-600';
  };

  const availableCount = balls.filter((b) => !b.drawn).length;

  return (
    <div className="min-h-screen bg-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <Button onClick={onBack}>
            <ArrowLeft className="w-5 h-5 mr-2" /> Volver
          </Button>

          <h1 className="text-4xl font-bold text-white">BINGO</h1>
          <div className="w-24"></div>
        </div>

        <div className="text-center mb-6">
          <p className="text-lg text-white">{message}</p>
        </div>

        <div className="flex justify-center mb-6">
          <div className="text-center">
            <p className="text-slate-400 mb-3 text-sm uppercase tracking-widest">Última Bola</p>
            {currentNumber ? (
              <div
                className={`w-28 h-28 rounded-full ${getBallColor(
                  currentNumber
                )} flex items-center justify-center shadow-2xl animate-bounce-in`}
              >
                <span className="text-5xl font-bold text-white">{currentNumber}</span>
              </div>
            ) : (
              <div className="w-28 h-28 rounded-full bg-slate-700 flex items-center justify-center border-4 border-dashed border-slate-600">
                <span className="text-slate-500 text-2xl">?</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-center gap-3 mb-6 flex-wrap">
          <Button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            disabled={availableCount === 0}
          >
            {isAutoPlaying ? (
              <>
                <Pause className="w-5 h-5 mr-2" /> Pausar
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" /> Auto
              </>
            )}
          </Button>

          <Button onClick={drawBall} disabled={availableCount === 0 || isAutoPlaying}>
            <Dice6 className="w-5 h-5 mr-2" /> Extraer
          </Button>

          <Button onClick={resetGame}>
            <RotateCcw className="w-5 h-5 mr-2" /> Reiniciar
          </Button>
        </div>

        <div className="text-center mb-6">
          <p className="text-slate-400">
            Extraídas: <span className="text-white font-bold">{drawnNumbers.length}</span> / 90
          </p>
        </div>

        <Card className="bg-slate-800/50 border-slate-700">
          <CardContent className="p-4">
            <div className="grid grid-cols-10 gap-1 md:gap-2">
              {balls.map((ball) => (
                <div
                  key={ball.number}
                  className={`aspect-square rounded-full flex items-center justify-center text-xs md:text-sm font-bold transition-all ${
                    ball.drawn
                      ? `${getBallColor(ball.number)} text-white shadow-lg scale-105`
                      : 'bg-slate-700 text-slate-500'
                  }`}
                >
                  {ball.number}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {drawnNumbers.length > 0 && (
          <Card className="mt-4 bg-slate-800/50 border-slate-700">
            <CardContent className="p-4">
              <p className="text-slate-400 text-sm mb-2 text-center">Historial</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {drawnNumbers.slice(-20).map((num, idx) => (
                  <span
                    key={idx}
                    className={`w-8 h-8 rounded-full ${getBallColor(
                      num
                    )} text-white text-xs flex items-center justify-center font-bold`}
                  >
                    {num}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
export default function App() {
  return (
    <div className="pantalla">
      <h1>Bingo</h1>
      <button>Extraer bola</button>
    </div>
  );
}
import { useState, useCallback, useEffect } from 'react';
import { RotateCcw, Play, Pause, Dice6, ArrowLeft } from 'lucide-react';
import './App.css';

interface Ball {
  number: number;
  drawn: boolean;
}

export default function App() {
  const [balls, setBalls] = useState<Ball[]>(
    Array.from({ length: 90 }, (_, i) => ({ number: i + 1, drawn: false }))
  );
  const [drawnNumbers, setDrawnNumbers] = useState<number[]>([]);
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [message, setMessage] = useState('¡Bienvenido al Bingo!');

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (isAutoPlaying) {
      interval = setInterval(() => {
        const availableBalls = balls.filter((b) => !b.drawn);
        if (availableBalls.length === 0) {
          setIsAutoPlaying(false);
          setMessage('¡Todas las bolas han salido!');
          return;
        }
        drawBall();
      }, 1500);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoPlaying, balls]);

  const drawBall = useCallback(() => {
    const availableBalls = balls.filter((ball) => !ball.drawn);

    if (availableBalls.length === 0) {
      setMessage('¡Todas las bolas han salido!');
      return;
    }

    const randomIndex = Math.floor(Math.random() * availableBalls.length);
    const selectedBall = availableBalls[randomIndex];

    setBalls((prev) =>
      prev.map((ball) =>
        ball.number === selectedBall.number ? { ...ball, drawn: true } : ball
      )
    );

    setDrawnNumbers((prev) => [...prev, selectedBall.number]);
    setCurrentNumber(selectedBall.number);
    setMessage(`¡Ha salido el ${selectedBall.number}!`);
  }, [balls]);

  const resetGame = () => {
    setBalls(Array.from({ length: 90 }, (_, i) => ({ number: i + 1, drawn: false })));
    setDrawnNumbers([]);
    setCurrentNumber(null);
    setIsAutoPlaying(false);
    setMessage('¡Nueva partida!');
  };

  const getBallColor = (number: number) => {
    if (number <= 18) return 'ball red';
    if (number <= 36) return 'ball blue';
    if (number <= 54) return 'ball green';
    if (number <= 72) return 'ball yellow';
    return 'ball purple';
  };

  const availableCount = balls.filter((b) => !b.drawn).length;

  return (
    <div className="screen">
      <div className="container">
        <div className="header">
          <button className="btn secondary">
            <ArrowLeft size={18} /> Volver
          </button>
          <h1>BINGO</h1>
          <div className="header-space"></div>
        </div>

        <div className="message-box">
          <p>{message}</p>
        </div>

        <div className="current-ball-wrap">
          <p className="label">Última Bola</p>
          {currentNumber ? (
            <div className={`${getBallColor(currentNumber)} current-ball animate-bounce-in`}>
              <span>{currentNumber}</span>
            </div>
          ) : (
            <div className="current-ball empty-ball">
              <span>?</span>
            </div>
          )}
        </div>

        <div className="controls">
          <button
            className="btn auto"
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            disabled={availableCount === 0}
          >
            {isAutoPlaying ? (
              <>
                <Pause size={18} /> Pausar
              </>
            ) : (
              <>
                <Play size={18} /> Auto
              </>
            )}
          </button>

          <button
            className="btn extract"
            onClick={drawBall}
            disabled={availableCount === 0 || isAutoPlaying}
          >
            <Dice6 size={18} /> Extraer
          </button>

          <button className="btn secondary" onClick={resetGame}>
            <RotateCcw size={18} /> Reiniciar
          </button>
        </div>

        <div className="progress-box">
          <p>
            Extraídas: <strong>{drawnNumbers.length}</strong> / 90
          </p>
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${(drawnNumbers.length / 90) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="board">
          {balls.map((ball) => (
            <div
              key={ball.number}
              className={ball.drawn ? getBallColor(ball.number) : 'ball empty'}
            >
              {ball.number}
            </div>
          ))}
        </div>

        {drawnNumbers.length > 0 && (
          <div className="history-box">
            <p className="label">Historial</p>
            <div className="history">
              {drawnNumbers.slice(-20).map((num, idx) => (
                <span key={idx} className={getBallColor(num)}>
                  {num}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}