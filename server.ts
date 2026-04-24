import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

const app = express();
let PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Disk Scheduling Algorithms
const algorithms = {
// FCFS (First-Come, First-Served)
  // Simplest algorithm: services requests in the exact order they arrive.
  FCFS: (requests: number[], head: number) => {
    let seekTime = 0;
    let sequence = [head, ...requests];
    for (let i = 0; i < sequence.length - 1; i++) {
      seekTime += Math.abs(sequence[i] - sequence[i + 1]);
    }
    return { sequence, seekTime };
  },

  // SSTF (Shortest Seek Time First)
  // Selects the request closest to the current head position to minimize seek time.
  SSTF: (requests: number[], head: number) => {
    let seekTime = 0;
    let sequence = [head];
    let remaining = [...requests];
    let current = head;

    while (remaining.length > 0) {
      let closestIndex = 0;
      let minDistance = Math.abs(current - remaining[0]);

      for (let i = 1; i < remaining.length; i++) {
        let distance = Math.abs(current - remaining[i]);
        if (distance < minDistance) {
          minDistance = distance;
          closestIndex = i;
        }
      }

      seekTime += minDistance;
      current = remaining[closestIndex];
      sequence.push(current);
      remaining.splice(closestIndex, 1);
    }
    return { sequence, seekTime };
  },

  // SCAN (Elevator Algorithm)
  // Head moves in one direction to the end, then reverses.
  SCAN: (requests: number[], head: number, diskSize: number, direction: "left" | "right" = "right") => {
    let seekTime = 0;
    let sequence = [head];
    let left = requests.filter(r => r < head).sort((a, b) => b - a);
    let right = requests.filter(r => r >= head).sort((a, b) => a - b);

    if (direction === "right") {
      sequence.push(...right);
      if (left.length > 0) {
        sequence.push(diskSize - 1); // Go to the edge
        sequence.push(...left);
      }
    } else {
      sequence.push(...left);
      if (right.length > 0) {
        sequence.push(0); // Go to the edge
        sequence.push(...right);
      }
    }

    for (let i = 0; i < sequence.length - 1; i++) {
      seekTime += Math.abs(sequence[i] - sequence[i + 1]);
    }
    return { sequence, seekTime };
  },

  // C-SCAN (Circular SCAN)
  // Head moves to one end, then jumps back to the other end immediately.
  CSCAN: (requests: number[], head: number, diskSize: number) => {
    let seekTime = 0;
    let sequence = [head];
    let left = requests.filter(r => r < head).sort((a, b) => a - b);
    let right = requests.filter(r => r >= head).sort((a, b) => a - b);

    sequence.push(...right);
    sequence.push(diskSize - 1); // End of disk
    sequence.push(0);            // Jump to start
    sequence.push(...left);

    for (let i = 0; i < sequence.length - 1; i++) {
      seekTime += Math.abs(sequence[i] - sequence[i + 1]);
    }
    return { sequence, seekTime };
  },

  LOOK: (requests: number[], head: number, direction: "left" | "right" = "right") => {
    let seekTime = 0;
    let sequence = [head];
    let left = requests.filter(r => r < head).sort((a, b) => b - a);
    let right = requests.filter(r => r >= head).sort((a, b) => a - b);

    if (direction === "right") {
      sequence.push(...right);
      sequence.push(...left);
    } else {
      sequence.push(...left);
      sequence.push(...right);
    }

    for (let i = 0; i < sequence.length - 1; i++) {
      seekTime += Math.abs(sequence[i] - sequence[i + 1]);
    }
    return { sequence, seekTime };
  },

  CLOOK: (requests: number[], head: number) => {
    let seekTime = 0;
    let sequence = [head];
    let left = requests.filter(r => r < head).sort((a, b) => a - b);
    let right = requests.filter(r => r >= head).sort((a, b) => a - b);

    sequence.push(...right);
    sequence.push(...left);

    for (let i = 0; i < sequence.length - 1; i++) {
      seekTime += Math.abs(sequence[i] - sequence[i + 1]);
    }
    return { sequence, seekTime };
  }
};

app.post("/api/run-algorithm", (req, res) => {
  const { requests, head, diskSize, algorithm, direction } = req.body;

  if (!requests || head === undefined || !diskSize || !algorithm) {
    return res.status(400).json({ error: "Missing required parameters" });
  }

  const reqArray = Array.isArray(requests) ? requests : requests.split(",").map((s: string) => parseInt(s.trim())).filter((n: number) => !isNaN(n));
  
  let result;
  switch (algorithm) {
    case "FCFS":
      result = algorithms.FCFS(reqArray, head);
      break;
    case "SSTF":
      result = algorithms.SSTF(reqArray, head);
      break;
    case "SCAN":
      result = algorithms.SCAN(reqArray, head, diskSize, direction);
      break;
    case "CSCAN":
      result = algorithms.CSCAN(reqArray, head, diskSize);
      break;
    case "LOOK":
      result = algorithms.LOOK(reqArray, head, direction);
      break;
    case "CLOOK":
      result = algorithms.CLOOK(reqArray, head);
      break;
    default:
      return res.status(400).json({ error: "Invalid algorithm" });
  }

  res.json({
    algorithm,
    ...result,
    avgSeekTime: result.seekTime / reqArray.length,
    throughput: reqArray.length / result.seekTime
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const maxAttempts = 10;
  for (let i = 0; i < maxAttempts; i++) {
    try {
      await new Promise<void>((resolve, reject) => {
        const srv = app.listen(PORT, "0.0.0.0");
        srv.on("listening", () => resolve());
        srv.on("error", (err: any) => reject(err));
      });
      console.log(`Server running on http://localhost:${PORT}`);
      break;
    } catch (err: any) {
      if (err && err.code === "EADDRINUSE") {
        console.warn(`Port ${PORT} is in use, trying ${PORT + 1}...`);
        PORT += 1;
        continue;
      }
      throw err;
    }
  }
}

startServer();
