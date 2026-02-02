import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"

import { useAuth } from "@auth/hooks"
import { useCommunity } from "@community/hooks"
import {
  verifyInviteToken,
  acceptInviteToken,
} from "@api/communities.api"

export default function JoinCommunityByInvitePage() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth()
  const { loadMyCommunities } = useCommunity()

  const [status, setStatus] =
    useState<"verifying" | "joining" | "success" | "error">("verifying")
  const [errorMsg, setErrorMsg] = useState("")
  const [communityName, setCommunityName] = useState("")

  useEffect(() => {
    if (isAuthLoading) return

    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: `/communities/join/${token}` },
        replace: true,
      })
      return
    }

    async function verify() {
      try {
        const res = await verifyInviteToken(token!)
        setCommunityName(res.community_name)
        setStatus("verifying")
      } catch {
        setStatus("error")
        setErrorMsg("Invalid or expired invitation.")
      }
    }

    if (token) verify()
  }, [token, isAuthenticated, isAuthLoading, navigate])

  const handleAccept = async () => {
    setStatus("joining")
    try {
      await acceptInviteToken(token!)
      await loadMyCommunities()
      setStatus("success")
      setTimeout(() => navigate("/app/dashboard"), 1200)
    } catch {
      setStatus("error")
      setErrorMsg("Failed to join community.")
    }
  }

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Preparing invitation…
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white/5 border border-white/10 rounded-3xl p-8 text-center">
        {status === "verifying" && (
          <>
            <h1 className="text-2xl font-bold text-white mb-4">
              You’re invited!
            </h1>
            <p className="text-gray-400 mb-6">
              Join{" "}
              <span className="text-white font-semibold">
                {communityName}
              </span>
            </p>
            <button
              onClick={handleAccept}
              className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold"
            >
              Accept Invitation
            </button>
          </>
        )}

        {status === "joining" && (
          <p className="text-white animate-pulse">
            Joining community…
          </p>
        )}

        {status === "success" && (
          <p className="text-green-400 font-medium">
            Joined successfully! Redirecting…
          </p>
        )}

        {status === "error" && (
          <>
            <p className="text-red-400 mb-4">{errorMsg}</p>
            <button
              onClick={() => navigate("/cos")}
              className="text-sm text-gray-400 hover:text-white"
            >
              Go back
            </button>
          </>
        )}
      </div>
    </div>
  )
}
