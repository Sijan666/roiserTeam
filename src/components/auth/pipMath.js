export const MATRIX = { columns: 19, rows: 14, pitch: 8, dot: 5.4, radius: 1.8, glowRadius: 4.2 };

const eye = (rows) => rows.map((row) => row.padEnd(7, "0").slice(0, 7));

export const EYES = {
  idle: eye(["0011100", "0111110", "1100011", "1000001", "1100011", "0111110", "0011100", "0000000", "0000000"]),
  blink: eye(["0000000", "0000000", "0000000", "1111111", "0000000", "0000000", "0000000", "0000000", "0000000"]),
  read: eye(["0000000", "0111110", "0111110", "0111110", "0111110", "0000000", "0000000", "0000000", "0000000"]),
  star: eye(["1000001", "0101010", "0011100", "1111111", "0011100", "0101010", "1000001", "0000000", "0000000"]),
  heart: eye(["0000000", "0110110", "1111111", "1111111", "0111110", "0011100", "0001000", "0000000", "0000000"]),
  happy: eye(["1000001", "0100010", "0010100", "0001000", "0000000", "0000000", "0000000", "0000000", "0000000"]),
  sleepy: eye(["0000000", "0000000", "0000000", "0111110", "0000000", "0000000", "0000000", "0000000", "0000000"]),
  shy: eye(["0000000", "0011100", "0111110", "0111110", "0111110", "0011100", "0000000", "0000000", "0000000"]),
  cross: eye(["1000001", "0100010", "0010100", "0001000", "0010100", "0100010", "1000001", "0000000", "0000000"]),
  load: eye(["0011100", "0100010", "1000001", "1000001", "1000001", "0100010", "0011100", "0000000", "0000000"]),
  off: eye(Array(9).fill("0000000")),
};

export const bitmapToMatrix = (eyeBitmap) => {
  const matrix = Array(MATRIX.rows * MATRIX.columns).fill(false);
  const y = 2;
  const leftX = 2;
  const rightX = 10;
  eyeBitmap.forEach((row, rowIndex) => [...row].forEach((pixel, columnIndex) => {
    if (pixel === "1") {
      matrix[(y + rowIndex) * MATRIX.columns + leftX + columnIndex] = true;
      matrix[(y + rowIndex) * MATRIX.columns + rightX + columnIndex] = true;
    }
  }));
  return matrix;
};

export const smootherstep = (value) => {
  const x = Math.max(0, Math.min(1, value));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

