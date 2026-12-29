// Shared by the browser catalog and the read-only product feed, which runs without Vite.
export const conceptCatalog = [
  {
    id: 'concept-01',
    label: 'Concept 01',
    title: 'WavyThought Logo Sticker',
    blurb: '4" or 6" vinyl sticker, perfect for giving your objects some wavy vibes.',
    imageFolder: 'concept-01',
    feedImage: '/previews/stickers-960.webp',
  },
  {
    id: 'concept-02',
    label: 'Concept 02',
    title: 'Layered Wave Grid',
    price: 520,
    blurb: 'Stacked acrylic gradients shaped by generative wave equations.',
    imageFolder: 'concept-02',
  },
  {
    id: 'concept-03',
    label: 'Concept 03',
    title: 'Wavy Lamp 01',
    blurb: 'Waves play with the light as you walk around this piece.',
    imageFolder: 'concept-03',
    feedImage: '/work-previews/lamp-01-960.webp',
    // Center the lamp body; the long cord would pull the full asset's center sideways.
    modelPivot: [0, 0, 0.1086344],
  },
  {
    id: 'concept-04',
    label: 'Concept 04',
    title: 'Tactile Foam Relief',
    price: 390,
    blurb: 'Hand-finished relief capturing simulated foam turbulence.',
    imageFolder: 'concept-04',
  },
  {
    id: 'concept-05',
    label: 'Concept 05',
    title: 'Mirror Wave Cabinet',
    price: 1200,
    blurb: 'Furniture study bending reflective planes through CNC carving.',
    imageFolder: 'concept-05',
  },
  {
    id: 'concept-06',
    label: 'Concept 06',
    title: 'Sound Reactive Wall',
    price: 950,
    blurb: 'LED tessellation that responds to real-time ambient sound.',
    imageFolder: 'concept-06',
  },
]
