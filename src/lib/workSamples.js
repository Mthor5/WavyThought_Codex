// Bump when the build's gallery encoding changes, including JPEGs cached by Vercel.
export const galleryPhotoVersion = 'web1'

export const workSamples = [
  { file: 'airtag keychain.JPEG', alt: 'Gray AirTag keychain with raised contours, held outdoors' },
  { file: 'blazers 00.JPEG', alt: 'Faceted wooden Trail Blazers logo on a CNC router bed' },
  {
    file: 'blazers 01.JPEG',
    alt: 'Red and pale wood stripes meeting at the carved center of the Blazers logo',
  },
  { file: 'blazers 02.JPEG', alt: 'Wooden Blazers wall art hanging beside framed posters' },
  { file: 'blazers 03.JPG', alt: 'Warm light on the triangular facets of the Blazers carving' },
  {
    file: 'blazers cutting.JPEG',
    alt: 'Red and cream wood shavings around a Blazers logo being cut',
  },
  {
    file: 'blazers wave 1.JPEG',
    alt: 'Sunlit Blazers logo with ripples carved across the wood grain',
  },
  {
    file: 'blazers wave 2.JPEG',
    alt: 'Angled view of curved red and cream stripes on the rippled Blazers panel',
  },
  {
    file: 'blazers wave 3.JPEG',
    alt: 'Close-up of undulating wood ridges across the Blazers pinwheel',
  },
  { file: 'card holder.JPEG', alt: 'Wooden card holder engraved with the Legends of Wax logo' },
  { file: 'disk 1.JPEG', alt: 'Stepped contours in a wooden disc during carving' },
  { file: 'disk 1a.JPEG', alt: 'Finished wooden disc with smooth rounded peaks and hollows' },
  { file: 'disk 2.JPEG', alt: 'Concentric waves spreading from one edge of a wooden disc' },
  { file: 'disk 3.JPEG', alt: 'Carved waves blending into a grid of small bumps on a wooden disc' },
  { file: 'disk 4.JPEG', alt: 'Three round wood reliefs with different ripple patterns' },
  {
    file: 'facet tray.JPEG',
    alt: 'Long reddish wooden tray with triangular facets and a recessed bowl',
  },
  {
    file: 'Gengar 01.JPG',
    alt: 'Side view of a textured purple Gengar carving with a wide white grin',
  },
  { file: 'Gengar 02.JPG', alt: 'Rippled Gengar wall art with red eyes and outstretched arms' },
  { file: 'Gengar 03.JPEG', alt: 'Sunlight on the carved Gengar panel against a wooden fence' },
  { file: 'isla 0.JPEG', alt: 'The name Isla carved in script beside wooden ruler markings' },
  { file: 'isla 2.JPEG', alt: 'Smiling giraffe head at the top of a wooden growth chart' },
  { file: 'isla 3.JPEG', alt: 'Full giraffe growth chart beside bookshelves in a nursery' },
  {
    file: 'lamp 01.JPEG',
    alt: 'Wavy Lamp with a smoky sculpted shade and black base on a wooden table',
  },
  {
    file: 'mountain 01.JPEG',
    alt: 'Low angle view of a mountain peak rising from a white circular relief',
  },
  {
    file: 'mountain 03.JPEG',
    alt: 'Overhead view of ridges radiating from the summit of a white mountain model',
  },
  {
    file: 'plank 01.JPEG',
    alt: 'Narrow wooden plank with diagonal ripples tapering into smooth grain',
  },
  { file: 'Plank 04.JPEG', alt: 'Faceted and rippled wooden panels laid out on a workbench' },
  {
    file: 'Plank 05.JPEG',
    alt: 'Four carved planks showing contrasting geometric and organic textures',
  },
  { file: 'shoe 01.JPEG', alt: 'Rows of ripples cut into a red and gold wooden sneaker panel' },
  {
    file: 'shoe 02.JPEG',
    alt: 'Finished high-top sneaker silhouette carved from several colors of wood',
  },
  {
    file: 'shoe 03.JPEG',
    alt: 'Dark wooden swoosh crossing the textured gold side of the sneaker',
  },
].map((sample) => {
  const slug = sample.file
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/\s+/g, '-')
  return { ...sample, previewBase: `/work-previews/${slug}` }
})
