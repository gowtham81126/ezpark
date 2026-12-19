import { VEHICLE_TYPES, getVehicleTypeMeta } from '../utils/vehicleTypes'

export function VehicleTypeIcon({ vehicleType, className = 'h-3.5 w-3.5' }) {
  if (vehicleType === VEHICLE_TYPES.TWO_WHEELER) {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="6" cy="17" r="3" />
        <circle cx="18" cy="17" r="3" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 17l3-7h4l3 7M13 10l1.5-3H17M9 10L7.5 7H6" />
      </svg>
    )
  }
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 11l1.5-4.5A2 2 0 018.4 5h7.2a2 2 0 011.9 1.5L19 11m-14 0h14m-14 0a2 2 0 00-2 2v3a1 1 0 001 1h1a1 1 0 001-1v-1h10v1a1 1 0 001 1h1a1 1 0 001-1v-3a2 2 0 00-2-2M7 14h.01M17 14h.01" />
    </svg>
  )
}

function VehicleTypeBadge({ vehicleType, showFull = false, className = '' }) {
  if (!vehicleType) return null
  const meta = getVehicleTypeMeta(vehicleType)
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-semibold border ${meta.badgeClass} ${className}`}
    >
      <VehicleTypeIcon vehicleType={vehicleType} className="h-3.5 w-3.5 flex-shrink-0" />
      <span>{showFull ? meta.label : meta.shortLabel}</span>
    </span>
  )
}

export default VehicleTypeBadge
