import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useStore } from '../store/useStore'
import { isEvChargingSlot } from '../utils/parkingCategories'
import VehicleSlotsFields from './VehicleSlotsFields'
import { VEHICLE_MODE, buildVehiclesPayload, draftVehiclesFromSlot } from '../utils/vehicleTypes'

function EditSlotDialog({ slot, open, onClose }) {
  const updateParkingSlotDetails = useStore((s) => s.updateParkingSlotDetails)
  const isEv = isEvChargingSlot(slot)
  const initialDraft = draftVehiclesFromSlot(slot)
  const mode = initialDraft.mode
  const needTwo = mode === VEHICLE_MODE.BOTH || mode === VEHICLE_MODE.TWO_WHEELER
  const needFour = mode === VEHICLE_MODE.BOTH || mode === VEHICLE_MODE.FOUR_WHEELER

  const [twoPrice, setTwoPrice] = useState(initialDraft.twoPrice)
  const [fourPrice, setFourPrice] = useState(initialDraft.fourPrice)
  const [evRate, setEvRate] = useState(String(slot.evCharging?.hourlyRate ?? ''))
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!open) return
    const nextDraft = draftVehiclesFromSlot(slot)
    setTwoPrice(nextDraft.twoPrice)
    setFourPrice(nextDraft.fourPrice)
    setEvRate(String(slot.evCharging?.hourlyRate ?? ''))
    setError(null)
  }, [open, slot])

  if (!open) return null

  const save = async (e) => {
    e.preventDefault()
    const ev = parseFloat(evRate)

    if (needTwo && !(parseFloat(twoPrice) > 0)) return setError('Two-wheeler rate must be greater than 0')
    if (needFour && !(parseFloat(fourPrice) > 0)) return setError('Four-wheeler rate must be greater than 0')
    if (isEv && !(ev > 0)) return setError('EV charging rate must be greater than 0')

    const { vehicles, totalSlots, price } = buildVehiclesPayload({
      mode,
      twoWheeler: { total: initialDraft.twoTotal, pricePerHour: twoPrice },
      fourWheeler: { total: initialDraft.fourTotal, pricePerHour: fourPrice },
    })

    const result = await updateParkingSlotDetails(slot.id, {
      name: slot.name,
      price,
      totalSlots,
      vehicles,
      availability: slot.availability,
      ...(isEv ? { evHourlyRate: ev } : {}),
    })
    if (result.success) onClose()
    else setError(result.message ?? 'Could not save changes')
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Edit price</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Changes apply to new bookings. Running sessions keep their booked rate.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={save} className="space-y-4">
          <VehicleSlotsFields
            mode={mode}
            onModeChange={() => {}}
            twoTotal={initialDraft.twoTotal}
            twoPrice={twoPrice}
            onTwoTotalChange={() => {}}
            onTwoPriceChange={setTwoPrice}
            fourTotal={initialDraft.fourTotal}
            fourPrice={fourPrice}
            onFourTotalChange={() => {}}
            onFourPriceChange={setFourPrice}
            idPrefix={`edit-${slot.id}`}
            priceOnly
          />

          {isEv && (
            <div>
              <label htmlFor={`ev-${slot.id}`} className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                EV charging rate (₹/hr)
              </label>
              <input
                id={`ev-${slot.id}`}
                type="number"
                min="0"
                step="1"
                value={evRate}
                onChange={(e) => setEvRate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}

export default EditSlotDialog
