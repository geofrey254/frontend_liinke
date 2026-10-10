export async function GET(request: Request) {
  const response = await fetch(`${process.env.BACKEND_API_URL}/users/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    return new Response("Failed to fetch users", { status: response.status });
  }

  const data = await response.json();
  return new Response(JSON.stringify(data), { status: 200 });
}

export async function POST(request: Request) {
  const requestData = await request.json();

  const response = await fetch(`${process.env.BACKEND_API_URL}/users/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    return new Response("Failed to create user", { status: response.status });
  }

  const data = await response.json();
  return new Response(JSON.stringify(data), { status: 201 });
}
