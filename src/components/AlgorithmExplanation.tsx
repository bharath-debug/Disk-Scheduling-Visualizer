import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AlgorithmExplanation() {
  const algorithms = [
    {
      id: "FCFS",
      name: "First-Come, First-Served",
      description: "Requests are addressed in the order they arrive in the disk queue.",
      pros: ["Simple to implement", "No starvation"],
      cons: ["High seek time", "Does not optimize head movement"]
    },
    {
      id: "SSTF",
      name: "Shortest Seek Time First",
      description: "Selects the request with the minimum seek time from the current head position.",
      pros: ["Reduced average seek time", "Higher throughput"],
      cons: ["Starvation is possible for distant requests", "Overhead to calculate distances"]
    },
    {
      id: "SCAN",
      name: "SCAN (Elevator)",
      description: "The head moves in one direction to the end of the disk, then reverses direction.",
      pros: ["Low variance in response time", "No starvation"],
      cons: ["Waiting time is high for requests just behind the head"]
    },
    {
      id: "CSCAN",
      name: "C-SCAN (Circular SCAN)",
      description: "Similar to SCAN, but when the head reaches the end, it jumps back to the beginning without servicing requests on the return trip.",
      pros: ["More uniform waiting time", "Better performance for large disks"],
      cons: ["Extra head movement to return to start"]
    },
    {
      id: "LOOK",
      name: "LOOK",
      description: "Similar to SCAN, but the head only goes as far as the last request in each direction before reversing.",
      pros: ["Avoids unnecessary movement to disk edges"],
      cons: ["Slightly more complex logic than SCAN"]
    },
    {
      id: "CLOOK",
      name: "C-LOOK",
      description: "Similar to C-SCAN, but the head only goes as far as the last request before jumping back to the first request.",
      pros: ["Most efficient for many workloads", "Avoids edge-to-edge jumps"],
      cons: ["Complex implementation"]
    }
  ];

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Algorithm Documentation</CardTitle>
        <CardDescription>Understanding how each disk scheduling algorithm works.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="FCFS">
          <TabsList className="grid grid-cols-3 lg:grid-cols-6 mb-4">
            {algorithms.map(algo => (
              <TabsTrigger key={algo.id} value={algo.id}>{algo.id}</TabsTrigger>
            ))}
          </TabsList>
          {algorithms.map(algo => (
            <TabsContent key={algo.id} value={algo.id} className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold">{algo.name}</h3>
                <p className="text-muted-foreground">{algo.description}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-green-600">Advantages</h4>
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    {algo.pros.map((pro, i) => <li key={i}>{pro}</li>)}
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-red-600">Disadvantages</h4>
                  <ul className="list-disc pl-5 text-sm space-y-1">
                    {algo.cons.map((con, i) => <li key={i}>{con}</li>)}
                  </ul>
                </div>
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}
