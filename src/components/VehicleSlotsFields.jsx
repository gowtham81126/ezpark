import { VEHICLE_MODE, VEHICLE_MODE_OPTIONS, VEHICLE_TYPES, VEHICLE_TYPE_META } from '../utils/vehicleTypes'
import { VehicleTypeIcon } from './VehicleTypeBadge'

function VehicleTypeRow({
  vehicleType,
  total,
  price,
  onTotalChange,
  onPriceChange,
  totalError,
  priceError,
  idPrefix,
  maxTotal = null,
  occupied = null,
  hideSlots = false,
}) {
  const meta = VEHICLE_TYPE_META[vehicleType]
  const isTwo = vehicleType === VEHICLE_TYPES.TWO_WHEELER
  const totalNum = parseInt(total, 10) || 0
  const hasOccupied = occupied != null
  const availNum = hasOccupied ? Math.max(0, totalNum - occupied) : totalNum
  const minTotal = hasOccupied ? Math.max(1, occupied) : 1
  const step = (delta) => {
    const next = Math.min(maxTotal ?? Infinity, Math.max(minTotal, totalNum + delta))
    onTotalChange(String(next))
  }
  const handleTotalInput = (e) => {
    const v = e.target.value
    if (!hasOccupied) return onTotalChange(v)
    if (v === '') return onTotalChange('')
    onTotalChange(String((parseInt(v, 10) || 0) + occupied))
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
          <span
            className={`inline-flex h-7 w-7 items-center justify-center rounded-lg border ${meta.badgeClass}`}
          >
            <VehicleTypeIcon vehicleType={vehicleType} className="h-4 w-4" />
          </span>
          {meta.label} ({meta.shortLabel})
        </span>
        <span className="text-xs text-slate-500">Suggested: ₹{meta.suggestedRate}/hr</span>
      </div>

      <div className={hideSlots ? 'grid grid-cols-1 gap-3' : 'grid grid-cols-2 gap-3'}>
        {!hideSlots && (
        <div>
          <label
            htmlFor={`${idPrefix}-${vehicleType}-slots`}
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Slots <span className="text-red-500">*</span>
          </label>
          {maxTotal != null ? (
            <div className={`flex items-center rounded-xl border bg-white overflow-hidden ${totalError ? 'border-red-300 ring-1 ring-red-200' : 'border-slate-300'}`}>
              <button
                type="button"
                aria-label="Decrease slots"
                disabled={totalNum <= minTotal}
                onClick={() => step(-1)}
                className="px-3 py-2.5 text-blue-600 hover:bg-blue-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" />
                </svg>
              </button>
              <input
                id={`${idPrefix}-${vehicleType}-slots`}
                type="number"
                min={hasOccupied ? Math.max(0, minTotal - occupied) : 1}
                max={hasOccupied && maxTotal != null ? Math.max(0, maxTotal - occupied) : maxTotal}
                value={total === '' ? '' : String(availNum)}
                onChange={handleTotalInput}
                className="w-full min-w-0 flex-1 border-0 text-center text-sm font-semibold text-slate-800 focus:outline-none focus:ring-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label="Increase slots"
                disabled={totalNum >= maxTotal}
                onClick={() => step(1)}
                className="px-3 py-2.5 text-blue-600 hover:bg-blue-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          ) : (
            <input
              id={`${idPrefix}-${vehicleType}-slots`}
              type="number"
              min="1"
              value={total}
              onChange={(e) => onTotalChange(e.target.value)}
              placeholder={isTwo ? 'e.g. 3' : 'e.g. 2'}
              className={`w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                totalError ? 'border-red-300 ring-1 ring-red-200' : 'border-slate-300'
              }`}
            />
          )}
          {totalError && <p className="mt-1 text-xs text-red-600 font-medium">{totalError}</p>}
        </div>
        )}

        <div>
          <label
            htmlFor={`${idPrefix}-${vehicleType}-price`}
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Rate (₹/hr) <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">₹</span>
            <input
              id={`${idPrefix}-${vehicleType}-price`}
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => onPriceChange(e.target.value)}
              placeholder={isTwo ? 'e.g. 10' : 'e.g. 25'}
              className={`w-full rounded-xl border bg-white pl-7 pr-9 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                priceError ? 'border-red-300 ring-1 ring-red-200' : 'border-slate-300'
              }`}
            />
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">/hr</span>
          </div>
          {priceError && <p className="mt-1 text-xs text-red-600 font-medium">{priceError}</p>}
        </div>
      </div>
    </div>
  )
}

function VehicleSlotsFields({
  mode,
  onModeChange,
  twoTotal,
  twoPrice,
  onTwoTotalChange,
  onTwoPriceChange,
  fourTotal,
  fourPrice,
  onFourTotalChange,
  onFourPriceChange,
  errors = {},
  idPrefix = 'vf',
  twoMax = null,
  fourMax = null,
  twoOccupied = null,
  fourOccupied = null,
  priceOnly = false,
}) {
  const showTwo = mode === VEHICLE_MODE.BOTH || mode === VEHICLE_MODE.TWO_WHEELER
  const showFour = mode === VEHICLE_MODE.BOTH || mode === VEHICLE_MODE.FOUR_WHEELER

  return (
    <div className="space-y-3">
      {!priceOnly && (
      <div>
        <label className="block text-sm font-semibold text-slate-800 mb-2">
          Vehicle Types &amp; Pricing <span className="text-red-500">*</span>
        </label>
        <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1 border border-slate-200/80" role="group" aria-label="Supported vehicle types">
          {VEHICLE_MODE_OPTIONS.map((opt) => {
            const active = mode === opt.value
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onModeChange(opt.value)}
                className={`rounded-lg px-2.5 py-2 text-center transition-all ${
                  active
                    ? 'bg-white text-blue-700 shadow-sm font-semibold'
                    : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
              >
                <span className="block text-xs sm:text-sm">{opt.label}</span>
              </button>
            )
          })}
        </div>
      </div>
      )}

      {showTwo && (
        <VehicleTypeRow
          vehicleType={VEHICLE_TYPES.TWO_WHEELER}
          total={twoTotal}
          price={twoPrice}
          onTotalChange={onTwoTotalChange}
          onPriceChange={onTwoPriceChange}
          totalError={errors.twoTotal}
          priceError={errors.twoPrice}
          idPrefix={idPrefix}
          maxTotal={twoMax}
          occupied={twoOccupied}
          hideSlots={priceOnly}
        />
      )}

      {showFour && (
        <VehicleTypeRow
          vehicleType={VEHICLE_TYPES.FOUR_WHEELER}
          total={fourTotal}
          price={fourPrice}
          onTotalChange={onFourTotalChange}
          onPriceChange={onFourPriceChange}
          totalError={errors.fourTotal}
          priceError={errors.fourPrice}
          idPrefix={idPrefix}
          maxTotal={fourMax}
          occupied={fourOccupied}
          hideSlots={priceOnly}
        />
      )}
    </div>
  )
}

export default VehicleSlotsFields
