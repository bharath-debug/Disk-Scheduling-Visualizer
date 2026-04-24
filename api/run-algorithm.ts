// Vercel serverless function for /api/run-algorithm
export default function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const { requests, head, diskSize, algorithm, direction } = req.body || {};

  if (!requests || head === undefined || !diskSize || !algorithm) {
    return res.status(400).json({ error: "Missing required parameters" });
  }

  const reqArray = Array.isArray(requests)
    ? requests.map((n: any) => Number(n)).filter((n: number) => !isNaN(n))
    : String(requests).split(",").map((s: string) => parseInt(s.trim())).filter((n: number) => !isNaN(n));

  const algorithms: any = {
    FCFS: (requests: number[], head: number) => {
      let seekTime = 0;
      let sequence = [head, ...requests];
      for (let i = 0; i < sequence.length - 1; i++) {
        seekTime += Math.abs(sequence[i] - sequence[i + 1]);
      }
      return { sequence, seekTime };
    },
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
    SCAN: (requests: number[], head: number, diskSize: number, direction: "left" | "right" = "right") => {
      let seekTime = 0;
      let sequence = [head];
      let left = requests.filter(r => r < head).sort((a, b) => b - a);
      let right = requests.filter(r => r >= head).sort((a, b) => a - b);

      if (direction === "right") {
        sequence.push(...right);
        if (left.length > 0) {
          sequence.push(diskSize - 1);
          sequence.push(...left);
        }
      } else {
        sequence.push(...left);
        if (right.length > 0) {
          sequence.push(0);
          sequence.push(...right);
        }
      }

      for (let i = 0; i < sequence.length - 1; i++) {
        seekTime += Math.abs(sequence[i] - sequence[i + 1]);
      }
      return { sequence, seekTime };
    },
    CSCAN: (requests: number[], head: number, diskSize: number) => {
      let seekTime = 0;
      let sequence = [head];
      let left = requests.filter(r => r < head).sort((a, b) => a - b);
      let right = requests.filter(r => r >= head).sort((a, b) => a - b);

      sequence.push(...right);
      sequence.push(diskSize - 1);
      sequence.push(0);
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

  let result: any;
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

  const avgSeekTime = reqArray.length ? result.seekTime / reqArray.length : 0;
  const throughput = result.seekTime ? reqArray.length / result.seekTime : 0;

  res.json({ algorithm, ...result, avgSeekTime, throughput });
}
