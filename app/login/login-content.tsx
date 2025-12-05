"use client"

import { useRouter, useSearchParams } from "next/navigation"
import { useState } from "react"

export default function LoginContent() {
  const params = useSearchParams()
  const router = useRouter()

  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  async function handleSubmit(e: any) {
    e.preventDefault()

    const res = await fetch("/api/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    })

    if (!res.ok) {
      setError("Invalid login")
      return
    }

    router.push("/")
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <h1 className="text-3xl font-bold mb-4">POS Login</h1>

      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <input
          className="border p-3 rounded w-full"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          className="border p-3 rounded w-full"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-red-500 text-sm">{error}</p>}

        <button className="w-full bg-black text-white p-3 rounded">
          Login
        </button>
      </form>
    </div>
  )
}
