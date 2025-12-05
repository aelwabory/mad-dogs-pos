import { NextResponse } from "next/server"

const USERS = [
  {
    username: "pos",
    password: "mdpos123",
    role: "pos",
  },
]

export async function POST(req: Request) {
  const { username, password } = await req.json()

  const user = USERS.find(
    (u) => u.username === username && u.password === password
  )

  if (!user) {
    return NextResponse.json(
      { ok: false, message: "Invalid username or password" },
      { status: 401 }
    )
  }

  const res = NextResponse.json({ ok: true, role: user.role })

  // Cookie to mark POS login
  res.cookies.set("md_pos_role", user.role, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24, // 1 day
  })

  return res
}

export async function DELETE() {
  // Logout: clear cookie
  const res = NextResponse.json({ ok: true })
  res.cookies.set("md_pos_role", "", {
    path: "/",
    maxAge: 0,
  })
  return res
}
