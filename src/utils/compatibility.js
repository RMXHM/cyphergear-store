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
  // Plain-language versions of each finding, used by the Forge Lab UI.
  const details = []

  const addIssue = (code, message, title, advice) => {
    issues.push(message)
    details.push({ code, severity: 'error', message, title, advice })
  }

  const addWarning = (code, message, title, advice) => {
    warnings.push(message)
    details.push({ code, severity: 'warning', message, title, advice })
  }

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
    addIssue(
      'socket',
      `CPU socket ${cpu.socket} does not match motherboard socket ${motherboard.socket}.`,
      'The processor will not fit this motherboard',
      `Pick a ${motherboard.socket} processor, or swap the motherboard for an ${cpu.socket} board. The socket is the grid of pins where the CPU sits, so it has to match exactly.`,
    )
  }

  if (ram && motherboard && ram.ramType !== motherboard.ramType) {
    addIssue(
      'ram-type',
      `Memory type ${ram.ramType} does not match motherboard memory ${motherboard.ramType}.`,
      'The memory type does not match the motherboard',
      `This board takes ${motherboard.ramType} memory, but the selected kit is ${ram.ramType}. Choose a ${motherboard.ramType} kit; DDR4 and DDR5 sticks are keyed differently and cannot be mixed.`,
    )
  }

  if (cooler && cpu && !cooler.sockets?.includes(cpu.socket)) {
    addIssue(
      'cooler-socket',
      `Cooler does not list support for the ${cpu.socket} socket.`,
      'The cooler does not support this processor socket',
      `Choose a cooler that lists ${cpu.socket} support, or change the processor. Mounting brackets are specific to each socket.`,
    )
  }

  if (motherboard && pcCase && !pcCase.formFactors?.includes(motherboard.formFactor)) {
    addIssue(
      'case-form-factor',
      `${motherboard.formFactor} motherboard does not fit the ${pcCase.name}.`,
      'The motherboard is too large for this case',
      `The ${pcCase.name} accepts ${pcCase.formFactors.join(', ')} boards. Pick a smaller motherboard or a larger case.`,
    )
  }

  if (gpu && pcCase && gpu.length > pcCase.maxGpuLength) {
    addIssue(
      'gpu-length',
      `Graphics card is ${gpu.length} mm long, but the case clears ${pcCase.maxGpuLength} mm.`,
      'The graphics card is too long for this case',
      `This card is ${gpu.length} mm long and the case has ${pcCase.maxGpuLength} mm of clearance. Choose a shorter card or a roomier case.`,
    )
  }

  if (cooler && pcCase && cooler.height > pcCase.maxCoolerHeight) {
    addIssue(
      'cooler-height',
      `CPU cooler is ${cooler.height} mm tall, but the case clears ${pcCase.maxCoolerHeight} mm.`,
      'The CPU cooler is too tall for this case',
      `The cooler is ${cooler.height} mm tall and the case side panel allows ${pcCase.maxCoolerHeight} mm. Use a shorter cooler or a wider case.`,
    )
  }

  const estimatedWattage = estimatePowerDraw(parts)
  const recommendedPsuWatts = recommendPsuWattage(estimatedWattage)

  if (psu?.wattage) {
    if (psu.wattage < estimatedWattage) {
      addIssue(
        'psu-underpower',
        `Power supply is ${psu.wattage} W, below the estimated ${estimatedWattage} W draw.`,
        'The power supply is not strong enough',
        `This build is estimated to draw about ${estimatedWattage} W, but the unit provides ${psu.wattage} W. Choose a unit of at least ${recommendedPsuWatts} W so it runs efficiently and safely.`,
      )
    } else if (psu.wattage < recommendedPsuWatts) {
      addWarning(
        'psu-headroom',
        `A ${recommendedPsuWatts} W unit is recommended for extra headroom.`,
        'The power supply works, but has little spare room',
        `It will run this build, but ${recommendedPsuWatts} W is recommended for stable peaks and future upgrades.`,
      )
    }
  }

  let status = 'ok'
  if (issues.length > 0) status = 'error'
  else if (missing.length > 0) status = 'incomplete'
  else if (warnings.length > 0) status = 'warning'

  return {
    status,
    issues,
    warnings,
    missing,
    details,
    estimatedWattage,
    recommendedPsuWatts,
  }
}
