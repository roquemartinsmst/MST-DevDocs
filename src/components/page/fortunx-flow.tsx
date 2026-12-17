import { Bell, Dices, PenLine, Send, ShieldCheck, Inbox } from 'lucide-react';
import { FlowLanes, type FlowLane } from './flow-lanes';

const lanes: FlowLane[] = [
  {
    heading: 'Request',
    where: 'On MST Chain',
    steps: [
      { num: '1', title: 'Ask', body: 'Your contract calls requestRandomness', icon: Send },
      { num: '2', title: 'Record', body: 'The coordinator stores the request and emits an event', icon: Bell },
    ],
  },
  {
    heading: 'Answer',
    where: 'Off-chain oracle',
    steps: [
      { num: '3', title: 'Pick', body: 'The oracle generates the numbers', icon: Dices },
      { num: '4', title: 'Sign', body: 'It signs the request ID, seed and numbers', icon: PenLine },
    ],
  },
  {
    heading: 'Deliver',
    where: 'On MST Chain',
    steps: [
      { num: '5', title: 'Check', body: 'The coordinator checks the signature', icon: ShieldCheck },
      { num: '6', title: 'Receive', body: 'Your contract gets the numbers', icon: Inbox },
    ],
  },
];

export function FortunXFlow() {
  return <FlowLanes lanes={lanes} />;
}
