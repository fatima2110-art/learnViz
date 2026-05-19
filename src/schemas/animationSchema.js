import { z } from "zod";

// ---------- Reusable building blocks ----------

const BilingualText = z.object({
  en: z.string().min(1, "English text required"),
  ur: z.string().min(1, "Urdu text required"),
});

// ---------- Metadata ----------

const Metadata = z.object({
  title: BilingualText,
  description: BilingualText,
  difficulty: z.enum(["easy", "medium", "hard"]),
  estimated_duration_seconds: z
    .number()
    .int()
    .positive()
    .max(900, "Animations should be under 15 minutes"),
  learning_objectives: z
    .array(BilingualText)
    .min(2, "At least 2 learning objectives required")
    .max(4, "Maximum 4 learning objectives"),
});

// ---------- Biology-specific shared pieces ----------

const BiologyPrimitive = z.enum([
  "CellViewer",
  "MitosisViewer",
  "DNAViewer",
  "HumanBodySystem",
  "ProcessFlow",
  "EcosystemViewer",
  "MicroscopySlide",
  "DiagramAnnotator",
]);

const HighlightStyle = z.enum(["glow", "pulse", "outline", "fade_others"]);

const Highlight = z.object({
  target: z.string().min(1),                    // part ID like "nucleus"
  style: HighlightStyle.optional().default("glow"),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), // hex color
});

const CameraPreset = z.enum(["default", "close_up", "wide", "top", "side"]);

const Camera = z.object({
  preset: CameraPreset.optional().default("default"),
  focus_on: z.string().optional(),              // part ID to auto-frame
  zoom: z.number().min(0.5).max(5).optional().default(1.0),
});

const LabelPosition = z.enum(["top", "bottom", "left", "right"]);

const Label = z.object({
  anchor: z.string().min(1),
  position: LabelPosition.optional().default("right"),
  text: BilingualText,
});

const EffectType = z.enum([
  "particles",
  "arrow_flow",
  "pulse",
  "split",
  "merge",
]);

const Effect = z.object({
  type: EffectType,
  target: z.string().optional(),
  direction: z.string().optional(),
  config: z.record(z.any()).optional(),         // effect-specific extras
});

// ---------- The Biology Payload schema ----------

export const BiologyPayload = z.object({
  primitive: BiologyPrimitive,
  primitive_config: z.record(z.any()).optional().default({}),
  highlights: z.array(Highlight).max(8, "Too many highlights in one step"),
  camera: Camera.optional().default({}),
  labels: z.array(Label).max(6, "Too many labels in one step"),
  effects: z.array(Effect).optional(),
});

// ---------- Summary ----------

const Summary = z.object({
  title: BilingualText,
  key_takeaways: z
    .array(BilingualText)
    .min(3, "At least 3 key takeaways")
    .max(5, "Maximum 5 key takeaways"),
  closing_message: BilingualText,
});

// ---------- Root schema ----------

export const AnimationSchema = z.object({
  version: z.literal("1.0"),
  template_type: z.enum([
    "BIOLOGY",
    "CHEMISTRY",
    "PHYSICS",
    "MATH",
    "GENERIC",
  ]),
  metadata: Metadata,
  steps: z
    .array(BaseStep)
    .min(2, "Animation must have at least 2 steps")
    .max(15, "Animations should not exceed 15 steps")
    .refine(
      (steps) => steps.every((s, i) => s.id === i + 1),
      { message: "Step IDs must be sequential starting from 1" }
    ),
  summary: Summary,
});

// ---------- Validator helper ----------

export function validateAnimation(json) {
  const result = AnimationSchema.safeParse(json);
  if (!result.success) {
    return {
      valid: false,
      errors: result.error.flatten(),
    };
  }
  return { valid: true, data: result.data };
}

