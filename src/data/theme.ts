export interface ResourceTheme {
  name: string
  hex: string
  bg: string
  border: string
  text: string
  shape: 'cube' | 'octahedron' | 'prism' | 'dodecahedron' | 'cylinder' | 'torus'
}

export const RESOURCE_COLORS: ResourceTheme[] = [
  { name: 'sky', hex: '#0284c7', bg: 'bg-sky-50', border: 'border-sky-300', text: 'text-sky-800', shape: 'cube' },
  { name: 'blue', hex: '#2563eb', bg: 'bg-blue-50', border: 'border-blue-300', text: 'text-blue-800', shape: 'octahedron' },
  { name: 'violet', hex: '#7c3aed', bg: 'bg-violet-50', border: 'border-violet-300', text: 'text-violet-800', shape: 'prism' },
  { name: 'emerald', hex: '#059669', bg: 'bg-emerald-50', border: 'border-emerald-300', text: 'text-emerald-800', shape: 'dodecahedron' },
  { name: 'amber', hex: '#d97706', bg: 'bg-amber-50', border: 'border-amber-300', text: 'text-amber-800', shape: 'cylinder' },
  { name: 'pink', hex: '#db2777', bg: 'bg-pink-50', border: 'border-pink-300', text: 'text-pink-800', shape: 'torus' },
  { name: 'teal', hex: '#0d9488', bg: 'bg-teal-50', border: 'border-teal-300', text: 'text-teal-800', shape: 'cube' },
  { name: 'orange', hex: '#ea580c', bg: 'bg-orange-50', border: 'border-orange-300', text: 'text-orange-800', shape: 'octahedron' },
]
