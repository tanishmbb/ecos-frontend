// src/pages/organizer/event-tabs/EventCertificatesTab.tsx

import { useEffect, useState } from "react"
import { useEvent } from "@pages/organizer/context/EventContext"
import { getOrganizerRegistrations, issueOrganizerCertificate } from "@api/organizer.api"
import type { OrganizerRegistration } from "@models/organizer"

export default function EventCertificatesTab() {
  const { event } = useEvent()
  const [registrations, setRegistrations] = useState<OrganizerRegistration[]>([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState<number | null>(null) // ID of user being processed

  useEffect(() => {
    if (!event) return

    async function load() {
        try {
            const data = await getOrganizerRegistrations(event.id)
            setRegistrations(data)
        } catch (err) {
            console.error("Failed to load regs", err)
        } finally {
            setLoading(false)
        }
    }
    load()
  }, [event])

  async function handleIssue(userId: number) {
    if (!event) return
    setProcessing(userId)
    try {
        await issueOrganizerCertificate(event.id, userId)
        // Update local state
        setRegistrations(prev => prev.map(r =>
            r.user === userId ? { ...r, has_certificate: true } : r
        ))
    } catch (err) {
        alert("Failed to issue certificate")
        console.error(err)
    } finally {
        setProcessing(null)
    }
  }

  const eligible = registrations.filter(r => r.checked_in_at && !r.has_certificate)
  const issued = registrations.filter(r => r.has_certificate)

  if (loading) return <div className="text-gray-400">Loading certificates info...</div>

  return (
    <div className="space-y-8">
      {/* INFO CARD */}
      <section className="bg-white/5 border border-white/10 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-white mb-2">
          Certificates
        </h2>
        <p className="text-sm text-gray-300 mb-4">
          Certificates can be issued to participants who have checked in.
        </p>
        <div className="flex gap-8 text-sm">
            <div>
                <div className="text-gray-500 uppercase text-xs font-bold">Issued</div>
                <div className="text-2xl font-bold text-white">{issued.length}</div>
            </div>
            <div>
                <div className="text-gray-500 uppercase text-xs font-bold">Eligible</div>
                <div className="text-2xl font-bold text-green-400">{eligible.length}</div>
            </div>
        </div>
      </section>

      {/* ELIGIBLE LIST */}
      <section>
        <h3 className="text-white font-bold mb-4">Ready to Issue ({eligible.length})</h3>
        {eligible.length === 0 ? (
            <div className="text-gray-500 italic text-sm">No eligible participants (attanded but not issued).</div>
        ) : (
            <div className="border border-white/10 rounded-xl overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-white/5 text-gray-400">
                        <tr>
                            <th className="px-4 py-3">User</th>
                            <th className="px-4 py-3">Checked In At</th>
                            <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                        {eligible.map(reg => (
                            <tr key={reg.id} className="hover:bg-white/5 transition">
                                <td className="px-4 py-3 text-white font-medium">{reg.username}</td>
                                <td className="px-4 py-3 text-gray-400">
                                    {reg.checked_in_at ? new Date(reg.checked_in_at).toLocaleString() : '-'}
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <button
                                        onClick={() => handleIssue(reg.user)}
                                        disabled={processing === reg.user}
                                        className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition"
                                    >
                                        {processing === reg.user ? "Issuing..." : "Issue Certificate"}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
      </section>

       {/* ISSUED LIST */}
       <section>
        <h3 className="text-white font-bold mb-4">Already Issued ({issued.length})</h3>
        {issued.length > 0 && (
             <div className="border border-white/10 rounded-xl overflow-hidden opacity-60 hover:opacity-100 transition">
             <table className="w-full text-sm text-left">
                 <thead className="bg-white/5 text-gray-400">
                     <tr>
                         <th className="px-4 py-3">User</th>
                         <th className="px-4 py-3">Status</th>
                     </tr>
                 </thead>
                 <tbody className="divide-y divide-white/10">
                     {issued.map(reg => (
                         <tr key={reg.id}>
                             <td className="px-4 py-3 text-white">{reg.username}</td>
                             <td className="px-4 py-3 text-green-400">✓ Certificate Issued</td>
                         </tr>
                     ))}
                 </tbody>
             </table>
         </div>
        )}
       </section>
    </div>
  )
}
