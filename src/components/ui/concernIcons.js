// Explicit icon map so only the icons we use are bundled (not all of lucide).
import { Flower2, Moon, Sparkles, Gem, Sun, Leaf, Heart, Droplet, Activity, Brain } from 'lucide-react'

export const CONCERN_ICONS = { Flower2, Moon, Sparkles, Gem, Sun, Leaf, Heart, Droplet, Activity, Brain }
export const concernIcon = (name) => CONCERN_ICONS[name] || Leaf
