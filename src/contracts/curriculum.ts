/**
 * Curriculum contracts, version 1.
 *
 * Everything here is plain JSON. `npm run validate:content` type-checks each file in
 * `src/content` against these types, so this file is the only schema.
 *
 * Text convention: fields named `latex` hold pure LaTeX. Any other string may embed
 * inline formulas as `$...$`; a literal dollar sign is written `\$`.
 */
export const CONTRACT_VERSION = 1;

// ---------------------------------------------------------------- identifiers

export type UnitId = `unit.${string}`;
export type LessonId = `lesson.${string}`;
export type NodeId = `node.${string}`;
export type BranchId = `branch.${string}`;
export type ObjectiveId = `objective.${string}`;
export type StepId = `step.${string}`;
export type SymbolId = `symbol.${string}`;
export type ChapterId = `chapter.${string}`;
export type SectionId = `section.${string}`;
export type BossId = `boss.${string}`;
export type ChestId = `chest.${string}`;
export type BadgeId = `badge.${string}`;
export type PartId = `part.${string}`;
export type GoalId = `goal.${string}`;

// ---------------------------------------------------------- expression grammar

/** Exact rational number. Both parts are integers and `den` is positive. */
export interface Rational {
  readonly op: 'rat';
  readonly num: number;
  readonly den: number;
}

/**
 * Restricted expression tree. `scripts/verify-answers.py` accepts exactly these
 * operations and nothing else, so an operation added here must be added there too.
 */
export type Expr =
  | Rational
  | { readonly op: 'var'; readonly name: string }
  | { readonly op: 'const'; readonly name: 'pi' | 'e' }
  | { readonly op: 'add' | 'mul' | 'max' | 'min'; readonly args: readonly [Expr, Expr, ...Expr[]] }
  | { readonly op: 'sub' | 'div'; readonly left: Expr; readonly right: Expr }
  | { readonly op: 'pow'; readonly base: Expr; readonly exponent: Expr }
  | {
      readonly op: 'neg' | 'sqrt' | 'abs' | 'exp' | 'sin' | 'cos' | 'tan' | 'tanh';
      readonly arg: Expr;
    }
  /** Natural logarithm unless `base` is given. */
  | { readonly op: 'log'; readonly arg: Expr; readonly base?: Expr };

// --------------------------------------------------------------- answer checks

interface CheckBase {
  /** Variables that may be assumed positive. All others are only assumed real. */
  readonly positive?: readonly string[];
}

/** A deterministic calculation SymPy can confirm. */
export type AnswerCheck =
  /** `expression` has no variables and equals `expected` exactly. */
  | (CheckBase & { readonly kind: 'numeric'; readonly expression: Expr; readonly expected: Expr })
  /** `expression` and `expected` are the same function of their variables. */
  | (CheckBase & { readonly kind: 'symbolic'; readonly expression: Expr; readonly expected: Expr })
  /** `expression` equals `expected` after replacing the variables listed in `at`. */
  | (CheckBase & {
      readonly kind: 'substitution';
      readonly expression: Expr;
      readonly at: Readonly<Record<string, Expr>>;
      readonly expected: Expr;
    })
  /** `solutions` is the complete set of real solutions of `left = right`. */
  | (CheckBase & {
      readonly kind: 'equation';
      readonly left: Expr;
      readonly right: Expr;
      readonly variable: string;
      readonly solutions: readonly Expr[];
    })
  /** d(expression)/d(variable), optionally evaluated at a point. */
  | (CheckBase & {
      readonly kind: 'derivative';
      readonly expression: Expr;
      readonly variable: string;
      readonly at?: Expr;
      readonly expected: Expr;
    });

/**
 * How we know an answer key is right. `conceptual` is only for questions that have
 * nothing to calculate; `rationale` states why the key is correct, for the reviewers.
 */
export type Verification =
  | { readonly kind: 'machine'; readonly check: AnswerCheck }
  | { readonly kind: 'conceptual'; readonly rationale: string };

export interface MistakeFeedback {
  /** Why this answer is wrong. */
  readonly explanation: string;
  /** What the learner probably thought. Left out when it could only be a guess, or when `explanation` says it already. */
  readonly misconception?: string;
  /** A nudge towards the right idea. */
  readonly hint: string;
}

// --------------------------------------------------------------------- visuals

export interface AxisRange {
  readonly min: number;
  readonly max: number;
}

interface VisualBase {
  /** Text alternative that carries the same information as the picture. */
  readonly altText: string;
  readonly interactive: boolean;
}

/** One whole, cut into `denominator` equal parts, of which the first `numerator` are filled. */
export interface FractionBar {
  readonly numerator: number;
  readonly denominator: number;
  readonly label?: string;
}

/** One rule in a row of them. `label` is written on it, and may contain `$...$`. */
export interface FunctionMachine {
  readonly label: string;
  readonly expression: Expr;
}

export interface ChanceBar {
  readonly label: string;
  readonly probability: number | null;
}

/** A table of numbers, row by row. All rows are equally long. */
export interface Matrix {
  readonly label: string;
  readonly rows: readonly [readonly number[], ...(readonly number[])[]];
  /** Short names, one for each row or column, such as words or days. Lists below each other take the names of the columns from the first one. */
  readonly rowNames?: readonly string[];
  readonly columnNames?: readonly string[];
}

/** A published paper. The app only links to it: nothing is loaded from there. */
export interface Paper {
  readonly title: string;
  /** Such as "Vaswani et al., 2017". */
  readonly by: string;
  /** Where the equation stands, such as "equation (1)". */
  readonly place: string;
  readonly url: `https://arxiv.org/abs/${string}`;
}

/** The whole vocabulary of the mini transformer. */
export type MiniToken = 'Mia' | 'Tom' | 'calls' | 'helps' | '.';

/** It has three place vectors, so it reads at most three tokens. */
export type MiniText = readonly [MiniToken, MiniToken?, MiniToken?];

/** A table of the mini transformer: weights first, then the calculation in its order. A number names the head. */
export type MiniTable =
  /** The number of each token, for the vocabulary and for the text. All embeddings compared with each other. */
  | 'vocabulary' | 'numbers' | 'similar'
  | 'E' | 'P' | 'W-O' | 'W-1' | 'b-1' | 'W-2'
  | `W-${'Q' | 'K' | 'V'}${1 | 2}`
  | 'tokens' | 'places' | 'x'
  /** Queries, keys, values, scores, divided scores, masked scores, shares, results. */
  | `${'q' | 'k' | 'v' | 's' | 'd' | 'm' | 'a' | 'z'}${1 | 2}`
  | 'concat' | 'o' | 'added' | 'normed'
  | 'before' | 'h' | 'f' | 'added-again' | 'y'
  /** `loss` takes the text as a whole sentence, with a full stop behind it. */
  | 'scores' | 'p' | 'next' | 'loss';

/** Data for a reusable renderer. Numbers here position drawings; they are not answers. */
export type VisualSpec = VisualBase &
  (
    | {
        readonly kind: 'number-line';
        readonly range: AxisRange;
        readonly tick: number;
        /** With `isMean`, a triangle below the line: the other marks are in balance on it. */
        readonly marks: readonly { readonly value: number; readonly label?: string; readonly isMean?: true }[];
        /** How ticks between whole numbers are written. Decimals when absent. */
        readonly numbers?: 'fractions';
      }
    | {
        readonly kind: 'arithmetic-groups';
        readonly operation: 'count' | 'add' | 'subtract' | 'multiply' | 'divide';
        readonly groups: readonly number[];
        /** How many dots stand in one row. Five when absent. Another number keeps a question from suggesting groups of five. */
        readonly perRow?: number;
      }
    | {
        /** Equally long bars below each other, so that equal fractions are equally long. */
        readonly kind: 'fraction';
        readonly bars: readonly [FractionBar, ...FractionBar[]];
      }
    | {
        readonly kind: 'equation-balance';
        readonly left: Expr;
        readonly right: Expr;
        readonly variable: string;
      }
    | {
        readonly kind: 'function-graph';
        readonly functions: readonly { readonly expression: Expr; readonly label: string }[];
        readonly variable: string;
        readonly x: AxisRange;
        readonly y: AxisRange;
        /** Fills the space between the first function and the axis, from `min` to `max`. */
        readonly area?: AxisRange;
        /** Examples from the data, drawn as dots. */
        readonly points?: readonly { readonly x: number; readonly y: number }[];
      }
    | {
        readonly kind: 'coordinate-plane';
        readonly x: AxisRange;
        readonly y: AxisRange;
        readonly points: readonly {
          readonly x: number;
          readonly y: number;
          readonly label?: string;
        }[];
        /** Joins the points with straight lines, in their order. */
        readonly joined?: boolean;
      }
    | {
        readonly kind: 'vector-plane';
        readonly x: AxisRange;
        readonly y: AxisRange;
        /** `x` and `y` are the numbers of the vector, wherever the arrow starts. */
        readonly vectors: readonly {
          readonly x: number;
          readonly y: number;
          readonly label: string;
          /** Where the arrow starts. Zero when absent. */
          readonly from?: { readonly x: number; readonly y: number };
        }[];
        /** The sentence also gives the dot product of the first two arrows. */
        readonly score?: true;
      }
    | {
        /** Tables of numbers side by side. A vector is a table with one row or one column. */
        readonly kind: 'matrix-grid';
        readonly matrices: readonly [Matrix, ...Matrix[]];
        /** Multiplies the two tables. The app works out the result and draws it behind them. */
        readonly product?: true;
        /** Counted from 1. With `product`, the row of the first table and the column of the second. */
        readonly selected?: { readonly row?: number; readonly column?: number };
      }
    | {
        /** One bar for each outcome. A full bar is a chance of 1. */
        readonly kind: 'probability-chart';
        /** `null` draws no bar and a question mark, for a chance that the learner has to find. */
        readonly outcomes: readonly [ChanceBar, ...ChanceBar[]];
      }
    | {
        readonly kind: 'derivative-tangent';
        readonly expression: Expr;
        readonly variable: string;
        readonly at: number;
        readonly x: AxisRange;
        readonly y: AxisRange;
      }
    | {
        readonly kind: 'gradient-descent';
        readonly expression: Expr;
        readonly variable: string;
        readonly start: number;
        readonly learningRate: number;
        readonly steps: number;
        readonly x: AxisRange;
      }
    | {
        /** Rules in a row: what comes out of one goes into the next. */
        readonly kind: 'function-machine';
        readonly variable: string;
        readonly input: number;
        readonly machines: readonly [FunctionMachine, ...FunctionMachine[]];
      }
    | {
        readonly kind: 'neural-network';
        /** What stands in each neuron, layer by layer from the input to the output. */
        readonly layers: readonly (readonly string[])[];
        /** One table for each gap between two layers: a row for each neuron on the right, a column for each on the left. */
        readonly weights?: readonly (readonly (readonly number[])[])[];
      }
    | {
        /** Tables of the mini transformer of level 6. The app works out every number when it draws them. */
        readonly kind: 'mini-transformer';
        /** The first one is shown. If there are more, the learner can switch between them. */
        readonly texts: readonly [MiniText, ...MiniText[]];
        /** From top to bottom. An `interactive` picture explains the entries of the last one. */
        readonly tables: readonly [MiniTable, ...MiniTable[]];
        /** Each token also sees the later ones, as in the lessons before the mask. */
        readonly unmasked?: true;
        /** The tables of a head carry its number, from the lesson about several heads on. */
        readonly numbered?: true;
        /** The entry of the last table to start with, counted from 1. */
        /** Without a column, the whole row is marked. */
        readonly selected?: { readonly row: number; readonly column?: number };
      }
    | {
        /** An equation to read. `\\boxed{...}` marks the part that the step is about. */
        readonly kind: 'equation';
        /** One equation, broken where a phone is too narrow for it. */
        readonly lines: readonly [{ readonly latex: string }, ...{ readonly latex: string }[]];
        /** What the letters stand for, as a paper says it around its equation. */
        readonly letters?: readonly { readonly latex: string; readonly meaning: string }[];
        /** Required when the equation is quoted. */
        readonly paper?: Paper;
      }
  );

// ---------------------------------------------------------------- lesson steps

interface StepBase {
  readonly id: StepId;
  readonly prompt: string;
  /** Left out when a picture would not help. */
  readonly visual?: VisualSpec;
}

/** Every question says why its answer is right, after a right answer and after showing it. */
interface QuestionBase extends StepBase {
  readonly whyCorrect: string;
  /** Opens only when the learner asks. After a wrong answer, its hint then also waits until it is asked for. */
  readonly help?: string;
}

/** Explanation without a question. */
export interface StoryStep extends StepBase {
  readonly type: 'story';
  readonly visual: VisualSpec;
  readonly body: readonly string[];
  readonly latex?: string;
}

/**
 * `value` is the mathematical meaning of a choice. With machine verification every
 * choice needs one: the verifier proves that only the correct choice is correct.
 */
export type McqChoice = { readonly id: string; readonly label: string; readonly value?: Expr } & (
  | { readonly correct: true }
  | { readonly correct: false; readonly feedback: MistakeFeedback }
);

export interface McqStep extends QuestionBase {
  readonly type: 'mcq';
  readonly choices: readonly [McqChoice, McqChoice, ...McqChoice[]];
  readonly verification: Verification;
}

/** The learner taps tokens into order, for example to build an equation. */
export interface TapBuildStep extends QuestionBase {
  readonly type: 'tap-build';
  readonly tokens: readonly { readonly id: string; readonly label: string }[];
  /** Every accepted order of token ids. */
  readonly answers: readonly [readonly string[], ...(readonly string[])[]];
  readonly mistakes: readonly {
    readonly order: readonly string[];
    readonly feedback: MistakeFeedback;
    /**
     * What this order says: the verifier proves it false. `null` when it says nothing, such as
     * "+ 1 =". Required with machine verification.
     */
    readonly check?: AnswerCheck | null;
  }[];
  readonly fallbackFeedback: MistakeFeedback;
  readonly verification: Verification;
}

export interface MatchPair {
  readonly id: string;
  readonly left: string;
  readonly right: string;
  /** Set both on calculable pairs: the verifier proves they are equal. */
  readonly leftValue?: Expr;
  readonly rightValue?: Expr;
}

export interface MatchPairsStep extends QuestionBase {
  readonly type: 'match-pairs';
  readonly pairs: readonly [MatchPair, MatchPair, ...MatchPair[]];
  readonly mistakes: readonly {
    readonly leftPairId: string;
    readonly rightPairId: string;
    readonly feedback: MistakeFeedback;
  }[];
  readonly fallbackFeedback: MistakeFeedback;
  /** `pairs`: SymPy checks the pair values. */
  readonly verification:
    | { readonly kind: 'pairs' }
    | { readonly kind: 'conceptual'; readonly rationale: string };
}

export interface FillNumberStep extends QuestionBase {
  readonly type: 'fill-number';
  readonly answer: Expr;
  /** Largest accepted distance from `answer`, for rounded answers. Exact when absent. */
  readonly tolerance?: Rational;
  /** How the learner writes a number that is not whole, and how the answer is shown. */
  readonly notation?: 'decimal';
  readonly mistakes: readonly { readonly value: Expr; readonly feedback: MistakeFeedback }[];
  readonly fallbackFeedback: MistakeFeedback;
  readonly check: AnswerCheck;
}

export interface SliderParameter {
  readonly id: string;
  readonly label: string;
  readonly min: Rational;
  readonly max: Rational;
  readonly step: Rational;
  readonly initial: Rational;
}

export interface SliderTarget {
  readonly parameterId: string;
  readonly target: Expr;
  readonly tolerance?: Rational;
  readonly check: AnswerCheck;
}

export interface SliderGoal {
  /** All of them must be reached together. */
  readonly targets: readonly [SliderTarget, ...SliderTarget[]];
  /** Wrong positions with their own feedback. Parameters that are not named may be anywhere. */
  readonly mistakes: readonly {
    readonly values: Readonly<Record<string, Expr>>;
    readonly feedback: MistakeFeedback;
  }[];
  readonly fallbackFeedback: MistakeFeedback;
  readonly whyCorrect: string;
}

export interface SliderLabStep extends StepBase {
  readonly type: 'slider-lab';
  readonly visual: VisualSpec;
  readonly parameters: readonly [SliderParameter, ...SliderParameter[]];
  /** `null` means free exploration with no right answer. */
  readonly goal: SliderGoal | null;
}

/**
 * One line of a worked solution. With `verification: 'lines'` each line carries a
 * `check`: the verifier proves the wrong line false, and its correction and every other
 * line true.
 */
export type SpotErrorLine = {
  readonly id: string;
  readonly latex: string;
  readonly check?: AnswerCheck;
} & (
  | {
      readonly isError: true;
      readonly corrected: { readonly latex: string; readonly check?: AnswerCheck };
    }
  | { readonly isError: false; readonly feedback: MistakeFeedback }
);

export interface SpotErrorStep extends QuestionBase {
  readonly type: 'spot-error';
  readonly lines: readonly [SpotErrorLine, SpotErrorLine, ...SpotErrorLine[]];
  readonly verification:
    | { readonly kind: 'lines' }
    | { readonly kind: 'conceptual'; readonly rationale: string };
}

/** Steps with a deterministic answer key. */
export type ObjectiveStep =
  | McqStep
  | TapBuildStep
  | MatchPairsStep
  | FillNumberStep
  | SpotErrorStep;

export type LessonStep = StoryStep | SliderLabStep | ObjectiveStep;
export type LessonStepType = LessonStep['type'];

// --------------------------------------------------------------------- lessons

export interface LearningObjective {
  readonly id: ObjectiveId;
  readonly statement: string;
}

export interface AiApplication {
  readonly title: string;
  /** Where AI uses this idea, in plain words. */
  readonly explanation: string;
  /** How it shows up in a practical system. */
  readonly example: string;
}

export interface LessonMetadata {
  readonly title: string;
  readonly summary: string;
  readonly estimatedMinutes: number;
}

/** A general rule that the lesson states. SymPy proves it and also tries it on random numbers. */
export interface GeneralRule {
  /** Exactly as a step shows it. Before letters are taught, this is an example of the rule in numbers. */
  readonly latex: string;
  readonly check: AnswerCheck;
}

/** `src/content/lessons/**.json` */
export interface Lesson {
  readonly id: LessonId;
  readonly unitId: UnitId;
  readonly nodeId: NodeId;
  readonly metadata: LessonMetadata;
  /** Lessons that must come earlier on the map. */
  readonly prerequisiteLessonIds: readonly LessonId[];
  readonly objectives: readonly [LearningObjective, ...LearningObjective[]];
  /** At most one new symbol per micro-lesson, by construction. */
  readonly introducesSymbolId: SymbolId | null;
  /** Letters that this lesson only gives as names to its own tables, such as Z for the results. They are no new idea. */
  readonly namesSymbolIds?: readonly SymbolId[];
  /** Previously taught symbols that appear in this lesson. */
  readonly usesSymbolIds: readonly SymbolId[];
  readonly aiApplications: readonly [AiApplication, ...AiApplication[]];
  readonly bookSectionIds: readonly SectionId[];
  readonly rules?: readonly GeneralRule[];
  readonly steps: readonly [LessonStep, ...LessonStep[]];
}

// ------------------------------------------------------------ units and the map

/** `src/content/units/*.json` */
export interface Unit {
  readonly id: UnitId;
  readonly metadata: {
    readonly title: string;
    readonly summary: string;
    /** Why this unit matters for AI. */
    readonly aiMotivation: string;
  };
}

export type NodeContent =
  | { readonly kind: 'lesson'; readonly lessonId: LessonId }
  | { readonly kind: 'boss'; readonly bossId: BossId }
  | { readonly kind: 'chest'; readonly chestId: ChestId };

export interface MapNode {
  readonly id: NodeId;
  readonly unitId: UnitId;
  readonly content: NodeContent;
  /** All of these must be completed first. Empty only for root nodes. */
  readonly prerequisites: readonly NodeId[];
  /** `null` for the core path. */
  readonly branchId: BranchId | null;
}

/** An optional side path. Core nodes never depend on branch nodes. */
export interface Branch {
  readonly id: BranchId;
  readonly title: string;
  readonly summary: string;
}

/** `src/content/manifest.json` */
export interface CurriculumManifest {
  readonly contractVersion: typeof CONTRACT_VERSION;
  readonly title: string;
  /** Teaching order. Lists every unit exactly once. */
  readonly unitIds: readonly UnitId[];
  readonly rootNodeIds: readonly NodeId[];
  readonly nodes: readonly MapNode[];
  readonly branches: readonly Branch[];
  readonly chests: readonly LootChest[];
}

// ------------------------------------------------------------- the course map

/** Four to eight lessons that belong together. The learner knows it as a unit, and a `Unit` as a level. */
export interface CoursePart {
  readonly id: PartId;
  readonly unitId: UnitId;
  readonly title: string;
  /** The words that school and AI use for it, for people who come with one of them. Always shown beside the title. */
  readonly about: string;
  /** What the learner does here, in one sentence. */
  readonly purpose: string;
  /** In teaching order. */
  readonly lessonIds: readonly [LessonId, ...LessonId[]];
}

/** Something a learner may want to read. The path to it is every lesson that `lessonId` rests on. */
export interface CourseGoal {
  readonly id: GoalId;
  /** The lesson that reads it. */
  readonly lessonId: LessonId;
  readonly title: string;
  readonly paper: string;
  readonly authors: string;
  readonly summary: string;
}

/** `src/content/course-map.json` */
export interface CourseMap {
  /** Together they hold every lesson exactly once, in teaching order. */
  readonly parts: readonly [CoursePart, ...CoursePart[]];
  /** What a lesson really rests on, only the nearest lessons. `prerequisiteLessonIds` is just the teaching order. */
  readonly needs: Readonly<Record<LessonId, readonly LessonId[]>>;
  /** Signs that a lesson uses in a sense it explains itself, so that it does not rest on the lesson that teaches them. */
  readonly explains: Readonly<Record<LessonId, readonly SymbolId[]>>;
  readonly goals: readonly CourseGoal[];
}

/** `src/content/search-words.json`: other words for things, and how a symbol looks to somebody who has no name for it. */
export interface SearchWords {
  readonly symbols: Readonly<Record<SymbolId, string>>;
  readonly lessons: Readonly<Record<LessonId, string>>;
}

// ------------------------------------------------------------ bosses and chests

/** `src/content/bosses/*.json` */
export interface BossBattle {
  readonly id: BossId;
  readonly nodeId: NodeId;
  readonly title: string;
  readonly intro: string;
  readonly steps: readonly [ObjectiveStep, ...ObjectiveStep[]];
  /** Correct steps needed to win. Attempts are always unlimited. */
  readonly requiredCorrect: number;
}

export type ChestReward =
  | { readonly kind: 'coins'; readonly amount: number }
  | { readonly kind: 'streak-freeze'; readonly count: number }
  | { readonly kind: 'badge'; readonly badgeId: BadgeId };

export interface LootChest {
  readonly id: ChestId;
  readonly nodeId: NodeId;
  readonly title: string;
  readonly rewards: readonly [ChestReward, ...ChestReward[]];
}

// -------------------------------------------------------------- placement test

/** A question that a lesson already has, so that it was reviewed there. */
export interface PlacementQuestion {
  readonly lessonId: LessonId;
  readonly stepId: StepId;
}

/** One topic: the lessons from `startNodeId` up to the start of the next topic. */
export interface PlacementGroup {
  readonly id: string;
  readonly title: string;
  /** Suggested start when this is the first topic not passed. */
  readonly startNodeId: NodeId;
  readonly questions: readonly [PlacementQuestion, ...PlacementQuestion[]];
  /** Right answers needed to skip this topic. */
  readonly passPoints: number;
}

/** `src/content/placement-test.json`. The learner may always skip it and start at the first lesson. */
export interface PlacementTest {
  /** In the order of the map. The first one starts with the first lesson. */
  readonly groups: readonly [PlacementGroup, ...PlacementGroup[]];
  readonly allPassedStartNodeId: NodeId;
}

// ------------------------------------------------------------------------ book

export type BookBlock =
  | { readonly kind: 'text'; readonly text: string }
  | { readonly kind: 'formula'; readonly latex: string; readonly plainMeaning: string }
  | {
      readonly kind: 'example';
      readonly title: string;
      readonly lines: readonly string[];
      readonly check?: AnswerCheck;
    }
  | { readonly kind: 'visual'; readonly visual: VisualSpec };

export interface BookSection {
  readonly id: SectionId;
  readonly title: string;
  readonly lessonIds: readonly LessonId[];
  readonly symbolIds: readonly SymbolId[];
  readonly blocks: readonly [BookBlock, ...BookBlock[]];
}

/** `src/content/book/*.json` */
export interface BookChapter {
  readonly id: ChapterId;
  readonly unitId: UnitId;
  readonly title: string;
  readonly sections: readonly [BookSection, ...BookSection[]];
}

// -------------------------------------------------------------- symbol decoder

/** `src/content/glossary/*.json`: one mathematical symbol and its Decoder entry. */
export interface SymbolEntry {
  readonly id: SymbolId;
  readonly latex: string;
  /** Pieces of LaTeX that show the symbol is used, when `latex` is only one example of it. */
  readonly foundIn?: readonly [string, ...string[]];
  readonly name: string;
  /** How to say it out loud. */
  readonly spokenAs: string;
  readonly plainMeaning: string;
  readonly example: { readonly latex: string; readonly explanation: string };
  readonly aiUsage: string;
  readonly relatedSymbolIds: readonly SymbolId[];
}

// ---------------------------------------------------------------------- badges

export type BadgeCriterion =
  | { readonly kind: 'lesson-completed'; readonly lessonId: LessonId }
  | { readonly kind: 'unit-completed'; readonly unitId: UnitId }
  | { readonly kind: 'boss-defeated'; readonly bossId: BossId }
  | { readonly kind: 'branch-completed'; readonly branchId: BranchId }
  | { readonly kind: 'lessons-completed'; readonly count: number }
  /** Days with at least one answer. They need not follow each other. */
  | { readonly kind: 'days-learned'; readonly days: number };

/** `src/content/badges/*.json` */
export interface Badge {
  readonly id: BadgeId;
  readonly title: string;
  readonly description: string;
  readonly criterion: BadgeCriterion;
}
