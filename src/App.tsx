import { useState, useEffect } from "react";
import { 
  Activity, 
  ArrowRight, 
  Database, 
  Play, 
  RotateCcw, 
  Settings2, 
  TrendingUp, 
  Info,
  ChevronRight,
  ChevronLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Slider } from "@/components/ui/slider";
import DiskChart from "./components/DiskChart";
import AlgorithmExplanation from "./components/AlgorithmExplanation";
import { AlgorithmResult, AlgorithmType, InputData } from "./types";
import { motion, AnimatePresence } from "motion/react";

const ALGORITHMS: AlgorithmType[] = ["FCFS", "SSTF", "SCAN", "CSCAN", "LOOK", "CLOOK"];

export default function App() {
  const [input, setInput] = useState<InputData>({
    requests: "98, 183, 37, 122, 14, 124, 65, 67",
    head: 53,
    diskSize: 200,
    direction: "right"
  });

  const [results, setResults] = useState<AlgorithmResult[]>([]);
  const [activeResult, setActiveResult] = useState<AlgorithmResult | null>(null);
  const [loading, setLoading] = useState(false);

  const runAlgorithm = async (algo: AlgorithmType) => {
    setLoading(true);
    try {
      const response = await fetch("/api/run-algorithm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requests: input.requests,
          head: input.head,
          diskSize: input.diskSize,
          algorithm: algo,
          direction: input.direction
        })
      });
      const data = await response.json();
      
      setResults(prev => {
        const filtered = prev.filter(r => r.algorithm !== algo);
        return [...filtered, data].sort((a, b) => a.seekTime - b.seekTime);
      });
      setActiveResult(data);
    } catch (error) {
      console.error("Error running algorithm:", error);
    } finally {
      setLoading(false);
    }
  };

  const runAll = async () => {
    for (const algo of ALGORITHMS) {
      await runAlgorithm(algo);
    }
  };

  const reset = () => {
    setResults([]);
    setActiveResult(null);
  };

  const generateRandom = () => {
    const count = Math.floor(Math.random() * 8) + 5;
    const reqs = Array.from({ length: count }, () => Math.floor(Math.random() * input.diskSize)).join(", ");
    const head = Math.floor(Math.random() * input.diskSize);
    setInput(prev => ({ ...prev, requests: reqs, head }));
    reset();
  };

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 font-sans">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Database className="w-8 h-8 text-blue-600" />
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Disk Scheduling Visualizer</h1>
              </div>
              <p className="text-slate-500">Analyze and compare disk head movement algorithms in real-time.</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={generateRandom}>Randomize</Button>
              <Button variant="outline" size="icon" onClick={reset} title="Reset All">
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Controls Section */}
            <div className="lg:col-span-4 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings2 className="w-5 h-5" />
                    Input Parameters
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="requests">Request Queue (comma separated)</Label>
                    <Input 
                      id="requests" 
                      value={input.requests} 
                      onChange={e => setInput(prev => ({ ...prev, requests: e.target.value }))}
                      placeholder="e.g. 98, 183, 37, 122"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="head">Initial Head Position</Label>
                      <Input 
                        id="head" 
                        type="number" 
                        value={input.head} 
                        onChange={e => setInput(prev => ({ ...prev, head: parseInt(e.target.value) || 0 }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="diskSize">Disk Size</Label>
                      <Input 
                        id="diskSize" 
                        type="number" 
                        value={input.diskSize} 
                        onChange={e => setInput(prev => ({ ...prev, diskSize: parseInt(e.target.value) || 0 }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Initial Direction (for SCAN/LOOK)</Label>
                    <div className="flex gap-2">
                      <Button 
                        variant={input.direction === "left" ? "default" : "outline"} 
                        className="flex-1"
                        onClick={() => setInput(prev => ({ ...prev, direction: "left" }))}
                      >
                        <ChevronLeft className="w-4 h-4 mr-2" /> Left
                      </Button>
                      <Button 
                        variant={input.direction === "right" ? "default" : "outline"} 
                        className="flex-1"
                        onClick={() => setInput(prev => ({ ...prev, direction: "right" }))}
                      >
                        Right <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <Label>Run Algorithms</Label>
                    <div className="grid grid-cols-2 gap-2">
                      {ALGORITHMS.map(algo => (
                        <Button 
                          key={algo} 
                          variant="secondary" 
                          size="sm"
                          onClick={() => runAlgorithm(algo)}
                          disabled={loading}
                        >
                          {algo}
                        </Button>
                      ))}
                    </div>
                    <Button className="w-full mt-2" onClick={runAll} disabled={loading}>
                      <Play className="w-4 h-4 mr-2" /> Run All & Compare
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Summary Stats */}
              {activeResult && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Card className="bg-blue-600 text-white">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center justify-between">
                        Current Performance: {activeResult.algorithm}
                        <Activity className="w-4 h-4 opacity-70" />
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs opacity-70">Total Seek Time</p>
                          <p className="text-2xl font-bold">{activeResult.seekTime}</p>
                        </div>
                        <div>
                          <p className="text-xs opacity-70">Avg Seek Time</p>
                          <p className="text-2xl font-bold">{activeResult.avgSeekTime.toFixed(2)}</p>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-white/20">
                        <p className="text-xs opacity-70">Sequence Path</p>
                        <p className="text-sm font-mono truncate">{activeResult.sequence.join(" → ")}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </div>

            {/* Visualization Section */}
            <div className="lg:col-span-8 space-y-8">
              {activeResult ? (
                <DiskChart sequence={activeResult.sequence} diskSize={input.diskSize} />
              ) : (
                <Card className="h-[400px] flex flex-col items-center justify-center text-slate-400 border-dashed border-2">
                  <TrendingUp className="w-12 h-12 mb-4 opacity-20" />
                  <p>Run an algorithm to visualize head movement</p>
                </Card>
              )}

              {/* Comparison Table */}
              <AnimatePresence>
                {results.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                  >
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-green-600" />
                          Performance Comparison
                        </CardTitle>
                        <CardDescription>Algorithms ranked by efficiency (lowest seek time first).</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Algorithm</TableHead>
                              <TableHead>Total Seek</TableHead>
                              <TableHead>Avg Seek</TableHead>
                              <TableHead>Throughput</TableHead>
                              <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {results.map((res, idx) => (
                              <TableRow key={res.algorithm} className={idx === 0 ? "bg-green-50/50" : ""}>
                                <TableCell className="font-medium">
                                  {res.algorithm}
                                  {idx === 0 && <Badge className="ml-2 bg-green-600">Best</Badge>}
                                </TableCell>
                                <TableCell>{res.seekTime}</TableCell>
                                <TableCell>{res.avgSeekTime.toFixed(2)}</TableCell>
                                <TableCell>{res.throughput.toFixed(4)}</TableCell>
                                <TableCell className="text-right">
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    onClick={() => setActiveResult(res)}
                                  >
                                    View Chart
                                  </Button>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Documentation */}
              <AlgorithmExplanation />
            </div>
          </div>

          {/* Footer */}
          <footer className="pt-8 border-t text-center text-slate-500 text-sm">
            <p>© 2026 Disk Scheduling Visualizer - Academic Project for Operating Systems</p>
          </footer>
        </div>
      </div>
    </TooltipProvider>
  );
}
