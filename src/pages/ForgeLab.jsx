import { Wrench } from 'lucide-react'
import PagePlaceholder from '../components/common/PagePlaceholder'

function ForgeLab() {
  return (
    <PagePlaceholder
      icon={Wrench}
      eyebrow="PC builder"
      title="Forge Lab"
      description="Choose a processor, motherboard, memory and more. Socket, memory type, clearance and power checks are already implemented in src/utils/compatibility.js."
      note="Next phase: part pickers, live compatibility feedback and a running build summary. Parts are defined locally in src/data/components.js."
    />
  )
}

export default ForgeLab
