import type { ComponentType, ReactNode } from "react";
import type { Step } from "@/core/types";
import type { Translator } from "@/i18n/translate";
import type { Comparable, CompareFrame } from "@/lib/compare";

/** The function that turns a message key into text (Translator.t). */
type T = Translator["t"];

/*
 * What differs between the kinds of the compare mode (sorting, search). The shell
 * (CompareWorkspace) has the player, the shared clock, the time row and the result;
 * a kind brings the picture, the input data, its metric rows and its remarks.
 */

/** Row of the metrics table: the numbers of both sides and how they differ. */
export interface MetricSpec {
  name: string;
  sub: string;
  a: ReactNode;
  b: ReactNode;
  diff: ReactNode;
}

/** Props of the data controls: the current input and how to load a new one. */
export interface DataProps<Input> {
  input: Input;
  /** Kind of the input, e.g. "random"; "custom" for an own array. */
  kind: string;
  onLoad: (input: Input, kind: string) => void;
}

export interface CompareKindView<Input = unknown> {
  /** Input the page starts with (the same on the server and in the browser). */
  initialInput: Input;
  initialKind: string;
  /** Picture of one side. */
  Stage: ComponentType<{ step: Step }>;
  /** Status line of a finished side; `waiting` = the other one still runs. */
  doneText: (step: Step, waiting: boolean, t: T) => string;
  /** Short description of the input on the data chip, e.g. "random · n=20". */
  dataLabel: (input: Input, kind: string) => string;
  /** Quick choice of the kind of data (the data chip). */
  Choices: ComponentType<DataProps<Input>>;
  /** Everything about the data ("Nastavení dat"). */
  Settings: ComponentType<DataProps<Input>>;
  /** New random data of the same kind ("Zkusit s jinými daty"). */
  otherInput: (input: Input, kind: string) => { input: Input; kind: string };
  /** What one operation is, for the hint under the player. */
  hint: (t: T) => string;
  /** Metric rows of the kind; the time row is added by the shell. */
  rows: (frame: CompareFrame, a: Comparable, b: Comparable, t: T) => MetricSpec[];
  /** Remarks of the kind under the result, or "". */
  remarks: (a: Comparable, b: Comparable, input: Input, kind: string, faster: Comparable | null, t: T) => string;
}
