"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Pause,
  Play,
  RotateCcw,
  Trophy,
} from "lucide-react";

const GRID_SIZE = 16;
const INITIAL_SNAKE = [
  { x: 8, y: 8 },
  { x: 7, y: 8 },
  { x: 6, y: 8 },
];
const INITIAL_DIR = { x: 1, y: 0 };

function randomFood(snake) {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
  } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
  return pos;
}

export default function SnakeApp({ isLight }) {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 12, y: 8 });
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const dirRef = useRef(INITIAL_DIR);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem("mellios_snake_best") || 0);
      if (saved) setBest(saved);
    } catch {}
  }, []);

  const reset = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    setFood({ x: 12, y: 8 });
    dirRef.current = INITIAL_DIR;
    setScore(0);
    setGameOver(false);
    setRunning(true);
  }, []);

  const changeDir = useCallback((next) => {
    const cur = dirRef.current;
    if (cur.x + next.x === 0 && cur.y + next.y === 0) return;
    dirRef.current = next;
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        changeDir({ x: 0, y: -1 });
      } else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
        changeDir({ x: 0, y: 1 });
      } else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        changeDir({ x: -1, y: 0 });
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        changeDir({ x: 1, y: 0 });
      } else if (e.key === " ") {
        setRunning((r) => (gameOver ? r : !r));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [changeDir, gameOver]);

  useEffect(() => {
    if (!running || gameOver) return;

    const timer = setInterval(() => {
      setSnake((prev) => {
        const head = prev[0];
        const nextHead = {
          x: head.x + dirRef.current.x,
          y: head.y + dirRef.current.y,
        };

        const hitWall =
          nextHead.x < 0 ||
          nextHead.x >= GRID_SIZE ||
          nextHead.y < 0 ||
          nextHead.y >= GRID_SIZE;
        const hitSelf = prev.some(
          (seg) => seg.x === nextHead.x && seg.y === nextHead.y
        );

        if (hitWall || hitSelf) {
          setGameOver(true);
          setRunning(false);
          return prev;
        }

        const ateFood = nextHead.x === food.x && nextHead.y === food.y;
        const nextSnake = [nextHead, ...prev];
        if (!ateFood) {
          nextSnake.pop();
        } else {
          setFood(randomFood(nextSnake));
          setScore((s) => {
            const ns = s + 10;
            setBest((b) => {
              const nb = Math.max(b, ns);
              try {
                localStorage.setItem("mellios_snake_best", String(nb));
              } catch {}
              return nb;
            });
            return ns;
          });
        }
        return nextSnake;
      });
    }, 130);

    return () => clearInterval(timer);
  }, [running, gameOver, food]);

  const borderCol = isLight ? "border-slate-900/15" : "border-white/15";
  const cardBg = isLight ? "bg-slate-900/[0.05]" : "bg-white/[0.04]";

  return (
    <div className="p-4 flex flex-col items-center gap-3.5">
      {/* Scoreboard */}
      <div className="w-full max-w-[320px] flex items-center justify-between text-xs">
        <div className={`px-3 py-1.5 rounded-xl border ${borderCol} ${cardBg}`}>
          Score: <span className="font-bold text-emerald-400">{score}</span>
        </div>
        <div
          className={`px-3 py-1.5 rounded-xl border ${borderCol} ${cardBg} flex items-center gap-1.5`}
        >
          <Trophy size={13} className="text-amber-400" />
          <span>Best: {best}</span>
        </div>
      </div>

      {/* Board */}
      <div
        className={`relative w-full max-w-[320px] aspect-square rounded-2xl border ${borderCol} bg-slate-950/85 p-1.5 grid gap-0.5`}
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
          const x = idx % GRID_SIZE;
          const y = Math.floor(idx / GRID_SIZE);
          const isHead = snake[0].x === x && snake[0].y === y;
          const isBody = !isHead && snake.some((s) => s.x === x && s.y === y);
          const isFood = food.x === x && food.y === y;

          return (
            <div
              key={idx}
              className={`rounded-[3px] ${
                isHead
                  ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                  : isBody
                  ? "bg-emerald-500/70"
                  : isFood
                  ? "bg-rose-400 rounded-full shadow-[0_0_8px_#fb7185]"
                  : "bg-white/[0.025]"
              }`}
            />
          );
        })}

        {(!running || gameOver) && (
          <div className="absolute inset-0 rounded-2xl bg-slate-950/75 backdrop-blur-sm flex flex-col items-center justify-center gap-3 p-4 text-center text-white">
            <p className="text-base font-bold">
              {gameOver ? "Game Over!" : "MelliOS Snake"}
            </p>
            <p className="text-xs text-slate-300">
              Use Arrow keys, WASD, or the D-pad below.
            </p>
            <button
              type="button"
              onClick={gameOver ? reset : () => setRunning(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition"
            >
              {gameOver ? <RotateCcw size={14} /> : <Play size={14} />}
              {gameOver ? "Play Again" : "Start Game"}
            </button>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => (gameOver ? reset() : setRunning((r) => !r))}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border ${borderCol} ${cardBg} hover:bg-white/10`}
        >
          {running ? <Pause size={13} /> : <Play size={13} />}
          {running ? "Pause" : "Resume"}
        </button>

        {/* Mobile D-Pad */}
        <div className="grid grid-cols-3 gap-1">
          <div />
          <button
            type="button"
            aria-label="Up"
            onClick={() => changeDir({ x: 0, y: -1 })}
            className={`p-2 rounded-lg border ${borderCol} ${cardBg} active:bg-emerald-500/30`}
          >
            <ArrowUp size={14} />
          </button>
          <div />
          <button
            type="button"
            aria-label="Left"
            onClick={() => changeDir({ x: -1, y: 0 })}
            className={`p-2 rounded-lg border ${borderCol} ${cardBg} active:bg-emerald-500/30`}
          >
            <ArrowLeft size={14} />
          </button>
          <button
            type="button"
            aria-label="Down"
            onClick={() => changeDir({ x: 0, y: 1 })}
            className={`p-2 rounded-lg border ${borderCol} ${cardBg} active:bg-emerald-500/30`}
          >
            <ArrowDown size={14} />
          </button>
          <button
            type="button"
            aria-label="Right"
            onClick={() => changeDir({ x: 1, y: 0 })}
            className={`p-2 rounded-lg border ${borderCol} ${cardBg} active:bg-emerald-500/30`}
          >
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
