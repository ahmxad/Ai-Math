import type { NodeId, PlacementGroup, PlacementQuestion, PlacementTest } from '../contracts/curriculum.ts';

export type PlacementNow =
  | { readonly kind: 'question'; readonly group: PlacementGroup; readonly question: PlacementQuestion }
  | {
      readonly kind: 'result';
      readonly startNodeId: NodeId;
      readonly passed: readonly PlacementGroup[];
      /** The topic to start with. Null when everything was known. */
      readonly stoppedAt: PlacementGroup | null;
    };

/**
 * Where the test stands after these answers. It goes from the basics upwards, leaves a topic as soon as its
 * result is clear, and ends at the first topic that needs a lesson. So a beginner gets two questions, not thirty.
 */
export function placementNow(test: PlacementTest, answers: readonly boolean[]): PlacementNow {
  let asked = 0;
  const passed: PlacementGroup[] = [];
  for (const group of test.groups) {
    let right = 0;
    for (const [index, question] of group.questions.entries()) {
      const canStillPass = right + group.questions.length - index >= group.passPoints;
      if (right === group.passPoints || !canStillPass) break;
      if (asked === answers.length) return { kind: 'question', group, question };
      if (answers[asked++]) right++;
    }
    if (right < group.passPoints) return { kind: 'result', startNodeId: group.startNodeId, passed, stoppedAt: group };
    passed.push(group);
  }
  return { kind: 'result', startNodeId: test.allPassedStartNodeId, passed, stoppedAt: null };
}
