import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  console.log("Received event data:", body);

  return NextResponse.json({ message: "Event received successfully" });
}
