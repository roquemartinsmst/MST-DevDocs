import { Cpu, FileCheck2, FileCode2, Package, Send, ShieldCheck } from 'lucide-react';
import { FlowLanes, type FlowLane } from './flow-lanes';

const lanes: FlowLane[] = [
  {
    heading: 'Build once',
    where: 'Developer machine',
    steps: [
      { num: '1', title: 'Write', body: 'Contract logic in C++', icon: FileCode2 },
      { num: '2', title: 'Compile', body: 'C++ becomes a .wasm file', icon: Package },
    ],
  },
  {
    heading: 'Run and prove',
    where: 'Off-chain, one machine',
    steps: [
      { num: '3', title: 'Execute', body: 'The logic runs once, locally', icon: Cpu },
      { num: '4', title: 'Prove', body: 'A proof covers program, inputs and outputs', icon: FileCheck2 },
    ],
  },
  {
    heading: 'Verify',
    where: 'On MST Chain',
    steps: [
      { num: '5', title: 'Submit', body: 'Send the proof and the state change', icon: Send },
      { num: '6', title: 'Verify', body: 'Validators check the proof, then finalize', icon: ShieldCheck },
    ],
  },
];

export function WasmifyFlow() {
  return <FlowLanes lanes={lanes} />;
}
