/**
 * Compatibility rules for the Forge Lab PC builder.
 * Pure functions only: easy to test and reuse, no side effects.
 *
 * A `parts` object may contain any of:
 * cpu, motherboard, gpu, ram, storage, psu, case, cooler
 */

const BASE_SYSTEM_DRAW = 100
const PSU_HEADROOM = 1.35

export function estimatePowerDraw(parts = {}) {
  const cpuDraw = parts.cpu?.tdp ?? 0
  const gpuDraw = parts.gpu?.tdp ?? 0
  const storageDraw = parts.storage ? 10 : 0

  return BASE_SYSTEM_DRAW + cpuDraw + gpuDraw + storageDraw
}

export function recommendPsuWattage(estimatedWattage) {
  const withHeadroom = estimatedWattage * PSU_HEADROOM
  return Math.ceil(withHeadroom / 50) * 50
}

export function checkCompatibility(parts = {}) {
  const issues = []
  const warnings = []
  const missing = []

  const { cpu, motherboard, gpu, ram, psu, case: pcCase, cooler } = parts

  const required = [
    ['cpu', cpu],
    ['motherboard', motherboard],
    ['ram', ram],
    ['psu', psu],
    ['case', pcCase],
  ]

  required.forEach(([key, value]) => {
    if (!value) missing.push(key)
  })

  if (cpu && motherboard && cpu.socket !== motherboard.socket) {
    issues.push(
      `CPU socket ${cpu.socket} does not match motherboard socket ${motherboard.socket}.`,
    )
  }

  if (ram && motherboard && ram.ramType !== motherboard.ramType) {
    issues.push(
      `Memory type ${ram.ramType} does not match motherboard memory ${motherboard.ramType}.`,
    )
  }

  if (cooler && cpu && !cooler.sockets?.includes(cpu.socket)) {
    issues.push(
      `Cooler does not list support for the ${cpu.socket} socket.`,
    )
  }

  if (motherboard && pcCase && !pcCase.formFactors?.includes(motherboard.formFactor)) {
    issues.push(
      `${motherboard.formFactor} motherboard does not fit the ${pcCase.name}.`,
    )
  }

  if (gpu && pcCase && gpu.length > pcCase.maxGpuLength) {
    issues.push(
      `Graphics card is ${gpu.length} mm long, but the case clears ${pcCase.maxGpuLength} mm.`,
    )
  }

  if (cooler && pcCase && cooler.height > pcCase.maxCoolerHeight) {
    issues.push(
      `CPU cooler is ${cooler.height} mm tall, but the case clears ${pcCase.maxCoolerHeight} mm.`,
    )
  }

  const estimatedWattage = estimatePowerDraw(parts)
  const recommendedPsuWatts = recommendPsuWattage(estimatedWattage)

  if (psu?.wattage) {
    if (psu.wattage < estimatedWattage) {
      issues.push(
        `Power supply is ${psu.wattage} W, below the estimated ${estimatedWattage} W draw.`,
      )
    } else if (psu.wattage < recommendedPsuWatts) {
      warnings.push(
        `A ${recommendedPsuWatts} W unit is recommended for extra headroom.`,
      )
    }
  }

  let status = 'ok'
  if (issues.length > 0) status = 'error'
  else if (warnings.length > 0) status = 'warning'
  else if (missing.length > 0) status = 'incomplete'

  return {
    status,
    issues,
    warnings,
    missing,
    estimatedWattage,
    recommendedPsuWatts,
  }
}
