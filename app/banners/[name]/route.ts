import { PROFILE_BANNERS } from "@/lib/banners/profile";

// Profile covers for GitHub and LinkedIn: /banners/github.png and /banners/linkedin.png.
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(PROFILE_BANNERS).map((name) => ({ name }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  return PROFILE_BANNERS[name as keyof typeof PROFILE_BANNERS]();
}
