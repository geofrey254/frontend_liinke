import { NextResponse } from "next/server";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const backend = process.env.BACKEND_API_URL?.replace(/\/+$/, "");
  if (!backend)
    return NextResponse.json(
      { error: "Backend API URL is not configured." },
      { status: 500 },
    );
  const response = await fetch(
    `${backend}/public/passes/download/${encodeURIComponent(token)}`,
    { cache: "no-store" },
  );
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    return NextResponse.json(
      { error: data?.detail ?? "This pass link is invalid or revoked." },
      { status: response.status },
    );
  }
  return new NextResponse(await response.arrayBuffer(), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        response.headers.get("Content-Disposition") ??
        "attachment; filename=liinke-pass.pdf",
      "Cache-Control": "private, no-store",
    },
  });
}
