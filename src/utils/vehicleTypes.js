export const VEHICLE_TYPES = {
  TWO_WHEELER: 'two_wheeler',
  FOUR_WHEELER: 'four_wheeler',
}

export const VEHICLE_MODE = {
  BOTH: 'both',
  TWO_WHEELER: VEHICLE_TYPES.TWO_WHEELER,
  FOUR_WHEELER: VEHICLE_TYPES.FOUR_WHEELER,
}

export const VEHICLE_MODE_OPTIONS = [
  { value: VEHICLE_MODE.BOTH, label: 'Both types', description: '2W & 4W' },
  { value: VEHICLE_MODE.TWO_WHEELER, label: '2W only', description: 'Two-wheelers' },
  { value: VEHICLE_MODE.FOUR_WHEELER, label: '4W only', description: 'Four-wheelers' },
]

export const VEHICLE_TYPE_META = {
  [VEHICLE_TYPES.TWO_WHEELER]: {
    value: VEHICLE_TYPES.TWO_WHEELER,
    shortLabel: '2W',
    label: 'Two-wheeler',
    suggestedRate: 15,
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  [VEHICLE_TYPES.FOUR_WHEELER]: {
    value: VEHICLE_TYPES.FOUR_WHEELER,
    shortLabel: '4W',
    label: 'Four-wheeler',
    suggestedRate: 30,
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
}

export const getVehicleTypeMeta = (vehicleType) =>
  VEHICLE_TYPE_META[vehicleType] || VEHICLE_TYPE_META[VEHICLE_TYPES.FOUR_WHEELER]

export const hasVehicleSplit = (slot) =>
  Boolean(
    slot?.vehicles &&
      ((slot.vehicles.two_wheeler && slot.vehicles.two_wheeler.total > 0) ||
        (slot.vehicles.four_wheeler && slot.vehicles.four_wheeler.total > 0))
  )

export function getVehicleConfig(slot, vehicleType) {
  if (!slot) {
    return { enabled: false, total: 0, available: 0, pricePerHour: 0, isLegacy: false }
  }

  if (hasVehicleSplit(slot)) {
    const entry = slot.vehicles?.[vehicleType]
    if (!entry || !(entry.total > 0)) {
      return { enabled: false, total: 0, available: 0, pricePerHour: 0, isLegacy: false }
    }
    return {
      enabled: true,
      total: Number(entry.total) || 0,
      available: Math.max(0, Number(entry.available) || 0),
      pricePerHour: Number(entry.pricePerHour) || 0,
      isLegacy: false,
    }
  }

  // Backward compatibility: slots without `vehicles` support both 2W & 4W at `slot.price`
  return {
    enabled: true,
    total: Number(slot.totalSlots) || 0,
    available: Math.max(0, Number(slot.availableSlots) || 0),
    pricePerHour: Number(slot.price) || 0,
    isLegacy: true,
  }
}

export function getSupportedVehicleTypes(slot) {
  return [VEHICLE_TYPES.TWO_WHEELER, VEHICLE_TYPES.FOUR_WHEELER].filter(
    (type) => getVehicleConfig(slot, type).enabled
  )
}

export function getSlotTotalCapacity(slot) {
  if (!slot) return 0
  if (hasVehicleSplit(slot)) {
    return (
      (Number(slot.vehicles.two_wheeler?.total) || 0) +
      (Number(slot.vehicles.four_wheeler?.total) || 0)
    )
  }
  return Number(slot.totalSlots) || 0
}

export function getSlotAvailableCapacity(slot) {
  if (!slot) return 0
  if (hasVehicleSplit(slot)) {
    return (
      Math.max(0, Number(slot.vehicles.two_wheeler?.available) || 0) +
      Math.max(0, Number(slot.vehicles.four_wheeler?.available) || 0)
    )
  }
  return Math.max(0, Number(slot.availableSlots) || 0)
}

export function getVehicleParkingPrice(slot, vehicleType = null) {
  if (!slot) return 0
  if (vehicleType) {
    const cfg = getVehicleConfig(slot, vehicleType)
    if (cfg.enabled) return cfg.pricePerHour
  }
  const supported = getSupportedVehicleTypes(slot)
  if (supported.length === 0) return Number(slot.price) || 0
  const prices = supported.map((t) => getVehicleConfig(slot, t).pricePerHour)
  return Math.min(...prices)
}

export function hasDifferentVehiclePrices(slot) {
  if (!hasVehicleSplit(slot)) return false
  const supported = getSupportedVehicleTypes(slot)
  if (supported.length < 2) return false
  const p2 = getVehicleConfig(slot, VEHICLE_TYPES.TWO_WHEELER).pricePerHour
  const p4 = getVehicleConfig(slot, VEHICLE_TYPES.FOUR_WHEELER).pricePerHour
  return p2 !== p4
}

export function buildVehiclesPayload({ mode, twoWheeler, fourWheeler }) {
  const twoEnabled = mode === VEHICLE_MODE.BOTH || mode === VEHICLE_MODE.TWO_WHEELER
  const fourEnabled = mode === VEHICLE_MODE.BOTH || mode === VEHICLE_MODE.FOUR_WHEELER

  const twoObj = twoEnabled
    ? {
        total: Math.max(0, parseInt(twoWheeler?.total, 10) || 0),
        available: Math.max(
          0,
          twoWheeler?.available !== undefined
            ? parseInt(twoWheeler.available, 10) || 0
            : parseInt(twoWheeler?.total, 10) || 0
        ),
        pricePerHour: Math.max(0, parseFloat(twoWheeler?.pricePerHour) || 0),
      }
    : null

  const fourObj = fourEnabled
    ? {
        total: Math.max(0, parseInt(fourWheeler?.total, 10) || 0),
        available: Math.max(
          0,
          fourWheeler?.available !== undefined
            ? parseInt(fourWheeler.available, 10) || 0
            : parseInt(fourWheeler?.total, 10) || 0
        ),
        pricePerHour: Math.max(0, parseFloat(fourWheeler?.pricePerHour) || 0),
      }
    : null

  const vehicles = {
    two_wheeler: twoObj,
    four_wheeler: fourObj,
  }

  const totalSlots = (twoObj?.total || 0) + (fourObj?.total || 0)
  const availableSlots = (twoObj?.available || 0) + (fourObj?.available || 0)
  const prices = [twoObj?.pricePerHour, fourObj?.pricePerHour].filter((p) => typeof p === 'number' && p > 0)
  const price = prices.length > 0 ? Math.min(...prices) : 0

  return { vehicles, totalSlots, availableSlots, price }
}

export function draftVehiclesFromSlot(slot) {
  if (!slot) {
    return {
      mode: VEHICLE_MODE.BOTH,
      twoTotal: '',
      twoPrice: '',
      fourTotal: '',
      fourPrice: '',
    }
  }

  if (hasVehicleSplit(slot)) {
    const two = slot.vehicles.two_wheeler
    const four = slot.vehicles.four_wheeler
    const has2W = Boolean(two && two.total > 0)
    const has4W = Boolean(four && four.total > 0)
    const mode =
      has2W && has4W
        ? VEHICLE_MODE.BOTH
        : has2W
          ? VEHICLE_MODE.TWO_WHEELER
          : VEHICLE_MODE.FOUR_WHEELER

    return {
      mode,
      twoTotal: has2W ? String(two.total) : '',
      twoPrice: has2W ? String(two.pricePerHour) : '',
      fourTotal: has4W ? String(four.total) : '',
      fourPrice: has4W ? String(four.pricePerHour) : '',
    }
  }

  const total = Math.max(1, Number(slot.totalSlots) || 1)
  const priceStr = slot.price != null ? String(slot.price) : ''
  if (total >= 2) {
    return {
      mode: VEHICLE_MODE.BOTH,
      twoTotal: String(Math.floor(total / 2)),
      twoPrice: priceStr,
      fourTotal: String(Math.ceil(total / 2)),
      fourPrice: priceStr,
    }
  }

  return {
    mode: VEHICLE_MODE.FOUR_WHEELER,
    twoTotal: '',
    twoPrice: '',
    fourTotal: '1',
    fourPrice: priceStr,
  }
}
