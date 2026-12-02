/**
 * A short domain line for a project, derived only from the tags Convex holds for it
 * (never invented): e.g. "Computer vision / Flutter".
 */
const RULES: [RegExp, string][] = [
  [/yolo|opencv|mediapipe|movenet|vision|detection|pose/i, "Computer vision"],
  [/pytorch|tensorflow|scikit|machine learning|\bml\b|\bai\b|llm|gemini|openai|nlp/i, "AI / ML"],
  [/airflow|dvc|mlflow|dagshub|mlops|pipeline/i, "MLOps"],
  [/docker|kubernetes|k8s|aws|ci\/cd|github actions|terraform|nginx/i, "DevOps"],
  [/flutter|react native|android|ios|kotlin|swift/i, "Mobile"],
  [/socket|websocket|webrtc|realtime|real-time|convex|firebase/i, "Realtime"],
  [/next|react|node|express|fastapi|django|flask|postgres|mongo|mysql|prisma|typescript|tailwind/i, "Full-stack"],
];

export function projectDomain(tags: string[]): string {
  const hit: string[] = [];
  for (const [re, label] of RULES) {
    if (tags.some((t) => re.test(t)) && !hit.includes(label)) hit.push(label);
    if (hit.length === 2) break;
  }
  return hit.join(" / ");
}
