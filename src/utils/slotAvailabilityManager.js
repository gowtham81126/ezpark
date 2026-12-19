import {
  VEHICLE_TYPES,
  getSlotAvailableCapacity,
  getSlotTotalCapacity,
  hasVehicleSplit,
} from './vehicleTypes.js'

/**
 * Slot Availability Manager
 * Handles slot inventory management during booking lifecycle
 */

function pickFallbackVehicleType(slot, change) {
  const candidates = [VEHICLE_TYPES.FOUR_WHEELER, VEHICLE_TYPES.TWO_WHEELER]
  for (const type of candidates) {
    const entry = slot.vehicles?.[type]
    if (!entry || !(entry.total > 0)) continue
    const next = entry.available + change
    if (next >= 0 && next <= entry.total) return type
  }
  return null
}

/**
 * Updates slot availability by a specified change amount
 * @param {Object} slot - The parking slot object
 * @param {number} change - The change amount (+1 to increase, -1 to decrease)
 * @param {string|null} vehicleType - Optional vehicle type ('two_wheeler' | 'four_wheeler')
 * @returns {Object} - { success: boolean, slot: Object, error: string }
 */
export function updateSlotAvailability(slot, change, vehicleType = null) {
  if (!slot) {
    return { success: false, error: 'Slot not found' }
  }

  if (hasVehicleSplit(slot)) {
    const targetType = vehicleType && slot.vehicles?.[vehicleType]
      ? vehicleType
      : pickFallbackVehicleType(slot, change)

    if (!targetType || !slot.vehicles?.[targetType]) {
      return { success: false, error: 'Requested vehicle type is not supported at this space' }
    }

    const currentEntry = slot.vehicles[targetType]
    const newTypeAvailable = currentEntry.available + change

    if (newTypeAvailable < 0) {
      console.error(
        `[SlotAvailabilityManager] ❌ Cannot decrease ${targetType} slots below 0. Current: ${currentEntry.available}, Change: ${change}`
      )
      return { success: false, error: 'Cannot decrease slots below 0' }
    }

    if (newTypeAvailable > currentEntry.total) {
      console.error(
        `[SlotAvailabilityManager] ❌ Cannot increase ${targetType} slots above total. Current: ${currentEntry.available}, Total: ${currentEntry.total}, Change: ${change}`
      )
      return { success: false, error: 'Cannot increase slots above total' }
    }

    const updatedVehicles = {
      ...slot.vehicles,
      [targetType]: {
        ...currentEntry,
        available: newTypeAvailable,
      },
    }

    const updatedSlot = {
      ...slot,
      vehicles: updatedVehicles,
      totalSlots: getSlotTotalCapacity({ vehicles: updatedVehicles }),
      availableSlots: getSlotAvailableCapacity({ vehicles: updatedVehicles }),
    }

    console.log(
      `[SlotAvailabilityManager] ✅ Slot ${slot.id} (${targetType}): ${currentEntry.available} → ${newTypeAvailable} (change: ${change > 0 ? '+' : ''}${change})`
    )

    return { success: true, slot: updatedSlot, error: null }
  }

  const newAvailableSlots = slot.availableSlots + change

  // Safety rule: availableSlots must NOT go below 0
  if (newAvailableSlots < 0) {
    console.error(
      `[SlotAvailabilityManager] ❌ Cannot decrease slots below 0. Current: ${slot.availableSlots}, Change: ${change}`
    )
    return { success: false, error: 'Cannot decrease slots below 0' }
  }

  // Safety rule: availableSlots must NOT exceed totalSlots
  if (newAvailableSlots > slot.totalSlots) {
    console.error(
      `[SlotAvailabilityManager] ❌ Cannot increase slots above total. Current: ${slot.availableSlots}, Total: ${slot.totalSlots}, Change: ${change}`
    )
    return { success: false, error: 'Cannot increase slots above total' }
  }

  const updatedSlot = {
    ...slot,
    availableSlots: newAvailableSlots,
  }

  console.log(
    `[SlotAvailabilityManager] ✅ Slot ${slot.id}: ${slot.availableSlots} → ${newAvailableSlots} (change: ${change > 0 ? '+' : ''}${change})`
  )

  return { success: true, slot: updatedSlot, error: null }
}

/**
 * Checks if a slot has available slots for booking
 * @param {Object} slot - The parking slot object
 * @returns {boolean} - True if slot is available for booking
 */
export function isSlotAvailableForBooking(slot) {
  if (!slot) return false
  return getSlotAvailableCapacity(slot) > 0
}

/**
 * Gets the display text for slot availability
 * @param {Object} slot - The parking slot object
 * @returns {string} - Display text
 */
export function getSlotAvailabilityText(slot) {
  if (!slot) return 'N/A'

  const available = getSlotAvailableCapacity(slot)
  const total = getSlotTotalCapacity(slot)

  if (available === 0) {
    return `Fully Booked / ${total} total`
  }

  return `${available} slots available / ${total} total`
}
