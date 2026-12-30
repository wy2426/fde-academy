import { startLearnerSession } from "@/lib/auth";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function POST(request: Request) { return startLearnerSession(request); }
