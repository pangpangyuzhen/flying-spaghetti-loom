export type LoomInput = {
  meta: {
    version: string;
    language: string;
    request_id: string;
  };
  event_input: {
    title: string;
    time: string;
    stage_hint?: string;
    scene: string;
    raw_description: string;
    known_facts: string[];
    suspected_unknowns: string[];
    user_goal: string;
    domain: string;
    analysis_mode: "standard" | "deep";
  };
};

export type LoomKnownInformation = {
  content: string;
  confidence: number;
  source_type: string;
};

export type LoomUnknownInformation = {
  content: string;
  importance: "low" | "medium" | "high";
};

export type LoomInferredInformation = {
  content: string;
  basis: string;
  confidence: number;
};

export type LoomActor = {
  name: string;
  role: string;
  surface_goal: string;
  real_goal: string;
  short_term_goal: string;
  long_term_goal: string;
  resources: string[];
  constraints: string[];
};

export type LoomRelation = {
  from: string;
  to: string;
  type: string;
  description: string;
};

export type LoomDriver = {
  name: string;
  type: string;
  impact: "low" | "medium" | "high";
};

export type LoomOutcome = {
  title: string;
  description: string;
  conditions: string[];
  probability_score: number;
};

export type LoomPoint = {
  name: string;
  impact?: "low" | "medium" | "high";
  severity?: "low" | "medium" | "high";
  priority?: number;
};

export type LoomOutput = {
  meta: {
    version: string;
    engine: string;
    status: "success" | "error";
  };
  event_anchor: {
    event_name: string;
    time_position: string;
    current_stage: string;
    scene_definition: string;
  };
  information_state: {
    known_information: LoomKnownInformation[];
    unknown_information: LoomUnknownInformation[];
    inferred_information: LoomInferredInformation[];
    uncertainty_level: "low" | "medium" | "high";
  };
  actors: LoomActor[];
  relationship_structure: {
    summary: string;
    relations: LoomRelation[];
    power_structure: {
      explicit_power_holder: string;
      implicit_power_holder: string;
      tension_point: string;
    };
  };
  drivers: LoomDriver[];
  evolution: {
    timeline: string[];
    current_result: {
      explicit_result: string;
      implicit_result: string;
    };
  };
  future_projection: {
    most_likely_outcome: LoomOutcome;
    second_outcome: LoomOutcome;
    extreme_outcome: LoomOutcome;
  };
  turning_points: LoomPoint[];
  risks: LoomPoint[];
  interventions: LoomPoint[];
  world_rules: string[];
};
