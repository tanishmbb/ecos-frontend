import { useState, Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { X, Users, CreditCard, Ticket } from "lucide-react";
import { useAuth } from "@auth/hooks";
import type { PublicEvent } from "@models/event";

interface RSVPModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: PublicEvent;
  onConfirm: (guestsCount: number) => Promise<void>;
}

export function RSVPModal({
  isOpen,
  onClose,
  event,
  onConfirm,
}: RSVPModalProps) {
  const { user } = useAuth();
  const [guests, setGuests] = useState(0);
  const [loading, setLoading] = useState(false);

  // Price calculation
  const ticketPrice = event.is_paid ? Number(event.price) : 0;
  const totalTickets = 1 + guests;
  const totalPrice = ticketPrice * totalTickets;

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await onConfirm(guests);
      onClose();
    } catch (err) {
      console.error(err);
      // Error handling is done in parent
    } finally {
      setLoading(false);
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-[#0f0f11] border border-white/10 p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex items-center justify-between mb-6">
                  <Dialog.Title
                    as="h3"
                    className="text-xl font-bold text-white flex items-center gap-2"
                  >
                    <Ticket className="w-5 h-5 text-purple-500" />
                    Complete RSVP
                  </Dialog.Title>
                  <button
                    onClick={onClose}
                    className="p-1 rounded-full text-gray-400 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Event Info */}
                  <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                    <p className="font-semibold text-white">{event.title}</p>
                    <p className="text-sm text-gray-400 mt-1">
                      {new Date(event.start_time).toLocaleString()}
                    </p>
                    {event.is_paid && (
                      <div className="mt-3 flex items-center gap-2 text-sm text-green-400">
                        <CreditCard className="w-4 h-4" />
                        <span>
                          {event.currency} {event.price} / person
                        </span>
                      </div>
                    )}
                  </div>

                  {/* User Info (Read-only) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Registering as
                    </label>
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white">
                        {user?.username?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">
                          {user?.username}
                        </p>
                        <p className="text-xs text-gray-400">{user?.email}</p>
                      </div>
                    </div>
                  </div>

                  {/* Guest Count */}
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Additional Guests
                    </label>
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => setGuests(Math.max(0, guests - 1))}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-colors"
                      >
                        -
                      </button>
                      <div className="flex-1 text-center font-bold text-xl text-white">
                        {guests}
                        <span className="text-sm font-normal text-gray-500 ml-2">
                          {guests === 1 ? "Guest" : "Guests"}
                        </span>
                      </div>
                      <button
                        onClick={() => setGuests(guests + 1)}
                        className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-colors"
                      >
                        +
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1.5">
                      <Users className="w-3 h-3" />
                      Total Attendees: {totalTickets} (You + {guests} Guests)
                    </p>
                  </div>

                  {/* Price Summary */}
                  {event.is_paid && (
                    <div className="pt-4 border-t border-white/10">
                      <div className="flex items-center justify-between text-gray-400 text-sm mb-2">
                        <span>Ticket Price</span>
                        <span>
                          {event.currency} {ticketPrice} x {totalTickets}
                        </span>
                      </div>
                      <div className="flex items-center justify-between font-bold text-white text-lg">
                        <span>Total to Pay</span>
                        <span>
                          {event.currency} {totalPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={onClose}
                      className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-medium transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="flex-1 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold shadow-lg shadow-purple-900/40 transition-all flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        "Confirm RSVP"
                      )}
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
