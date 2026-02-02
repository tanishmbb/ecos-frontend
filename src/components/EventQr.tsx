//src/components/EventQr.tsx
interface EventQrProps {
  registrationId: number
}

export default function EventQr({ registrationId }: EventQrProps) {
  return (
    <div className="space-y-3 text-center">
      <h3 className="text-lg font-semibold">Your Entry QR</h3>

      <img
        src={`/api/events/registrations/${registrationId}/qr_image/`}
        alt="Event QR Code"
        className="mx-auto border border-gray-700 rounded"
      />

      <p className="text-sm text-gray-400">
        Show this QR at the event entrance
      </p>
    </div>
  )
}
