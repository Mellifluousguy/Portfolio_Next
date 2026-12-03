"use client";

import { useCallback, useEffect, useState } from "react";
import { RotateCcw, Bot, Users } from "lucide-react";
import { sound } from "../soundEngine";

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c] };
    }
  }
  if (board.every(Boolean)) return { winner: "draw", line: [] };
  return null;
}

function bestAIMove(board) {
  // Win if possible, block X, take center, or random open
  for (const mark of ["O", "X"]) {
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        const copy = [...board];
        copy[i] = mark;
        if (checkWinner(copy)?.winner === mark) return i;
      }
    }
  }
  if (!board[4]) return 4;
  const corners = [0, 2, 6, 8].filter((i) => !board[i]);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  const open = board.map((v, i) => (v ? null : i)).filter((v) => v !== null);
  return open[Math.floor(Math.random() * open.length)];
}

export default function TicTacToeApp({ isLight }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xTurn, setXTurn] = useState(true);
  const [vsAI, setVsAI] = useState(true);
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });

  const result = checkWinner(board);

  const resetBoard = useCallback(() => {
    sound.playClick();
    setBoard(Array(9).fill(null));
    setXTurn(true);
  }, []);

  const handleMove = useCallback(
    (idx) => {
      if (board[idx] || result) return;
      const next = [...board];
      next[idx] = xTurn ? "X" : "O";
      sound.playClick();
      setBoard(next);

      const res = checkWinner(next);
      if (res) {
        sound.playNotify();
        setScores((s) => ({ ...s, [res.winner]: s[res.winner] + 1 }));
      } else {
        setXTurn(!xTurn);
      }
    },
    [board, result, xTurn]
  );

  // AI turn
  useEffect(() => {
    if (!vsAI || xTurn || result) return;
    const timer = setTimeout(() => {
      const move = bestAIMove(board);
      if (move !== undefined) {
        handleMove(move);
      }
    }, 320);
    return () => clearTimeout(timer);
  }, [vsAI, xTurn, result, board, handleMove]);

  const borderCol = isLight ? "border-slate-900/15" : "border-white/15";
  const cardBg = isLight ? "bg-slate-900/[0.05]" : "bg-white/[0.04]";

  return (
    <div className="p-5 flex flex-col items-center gap-4">
      {/* Mode Toggle */}
      <div className={`flex p-1 rounded-xl border ${borderCol} ${cardBg}`}>
        <button
          type="button"
          onClick={() => {
            setVsAI(true);
            resetBoard();
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            vsAI ? "bg-emerald-500 text-slate-950 font-semibold" : "opacity-75"
          }`}
        >
          <Bot size={13} />
          vs AI
        </button>
        <button
          type="button"
          onClick={() => {
            setVsAI(false);
            resetBoard();
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
            !vsAI ? "bg-emerald-500 text-slate-950 font-semibold" : "opacity-75"
          }`}
        >
          <Users size={13} />
          2 Players
        </button>
      </div>

      {/* Scoreboard */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-[270px] text-center text-xs">
        <div className={`p-2 rounded-xl border ${borderCol} ${cardBg}`}>
          <p className="opacity-60">Player X</p>
          <p className="text-base font-bold text-emerald-400">{scores.X}</p>
        </div>
        <div className={`p-2 rounded-xl border ${borderCol} ${cardBg}`}>
          <p className="opacity-60">Draws</p>
          <p className="text-base font-bold">{scores.draw}</p>
        </div>
        <div className={`p-2 rounded-xl border ${borderCol} ${cardBg}`}>
          <p className="opacity-60">{vsAI ? "AI (O)" : "Player O"}</p>
          <p className="text-base font-bold text-cyan-400">{scores.O}</p>
        </div>
      </div>

      {/* 3x3 Grid */}
      <div className="grid grid-cols-3 gap-2.5 w-full max-w-[270px]">
        {board.map((cell, idx) => {
          const isWinCell = result?.line?.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => (!vsAI || xTurn) && handleMove(idx)}
              className={`aspect-square rounded-2xl border text-3xl font-bold flex items-center justify-center transition active:scale-95 ${borderCol} ${
                isWinCell
                  ? "bg-emerald-500/25 border-emerald-400 ring-2 ring-emerald-400/40"
                  : `${cardBg} hover:bg-white/10`
              } ${
                cell === "X"
                  ? "text-emerald-400"
                  : cell === "O"
                  ? "text-cyan-400"
                  : ""
              }`}
            >
              {cell}
            </button>
          );
        })}
      </div>

      {/* Status + Reset */}
      <div className="flex items-center justify-between w-full max-w-[270px] text-xs">
        <span className="font-medium">
          {result
            ? result.winner === "draw"
              ? "It's a draw!"
              : `${result.winner === "O" && vsAI ? "AI" : `Player ${result.winner}`} wins!`
            : `Turn: ${xTurn ? "X" : vsAI ? "AI (O)" : "O"}`}
        </span>
        <button
          type="button"
          onClick={resetBoard}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border font-medium ${borderCol} ${cardBg} hover:bg-white/10`}
        >
          <RotateCcw size={12} />
          New Round
        </button>
      </div>
    </div>
  );
}
