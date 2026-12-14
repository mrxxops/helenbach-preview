// Sample rates for the preview. Replace these with the studio's approved rates.
const pricing = {
  setup: 300,
  perItem: 220,
  perSquareCentimeter: 3,
  material: { standard: 1, stretch: 1.15, dense: 1.3 },
  complexity: { simple: 1, medium: 1.3, detailed: 1.65 },
}

export function estimateEmbroidery({ width, height, quantity, material, complexity }) {
  const area = width * height
  const embroidery = pricing.perSquareCentimeter * area * pricing.material[material] * pricing.complexity[complexity]
  const total = pricing.setup + quantity * (pricing.perItem + embroidery)
  return {
    low: Math.floor(total * 0.9 / 50) * 50,
    high: Math.ceil(total * 1.1 / 50) * 50,
  }
}
