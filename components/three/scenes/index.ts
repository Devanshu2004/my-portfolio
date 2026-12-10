import type { ComponentType } from "react";
import type { SceneProps } from "../shared";
import type { SceneKey } from "@/content/projects";
import F1Scene from "./F1Scene";
import PatientScene from "./PatientScene";
import GamblingScene from "./GamblingScene";
import FaceScene from "./FaceScene";
import InterviewScene from "./InterviewScene";
import FlawScene from "./FlawScene";

/** Featured project scenes, in chapter order. */
export const SCENES: Record<SceneKey, ComponentType<SceneProps>> = {
  f1: F1Scene,
  patient: PatientScene,
  gambling: GamblingScene,
  face: FaceScene,
  interview: InterviewScene,
  flaw: FlawScene,
};

export const SCENE_ORDER: SceneKey[] = ["f1", "patient", "gambling", "face", "interview", "flaw"];
