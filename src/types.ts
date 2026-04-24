export type AlgorithmType = "FCFS" | "SSTF" | "SCAN" | "CSCAN" | "LOOK" | "CLOOK";

export interface AlgorithmResult {
  algorithm: AlgorithmType;
  sequence: number[];
  seekTime: number;
  avgSeekTime: number;
  throughput: number;
}

export interface InputData {
  requests: string;
  head: number;
  diskSize: number;
  direction: "left" | "right";
}
