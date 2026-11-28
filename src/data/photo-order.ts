// The order of the Photography page. Each entry is an Unsplash photo ID: the last 11 characters of
// the photo's Unsplash URL (for example "_NuB9bPqoKM" in .../vibrant-dallas-city-skyline-illuminated-at-night-_NuB9bPqoKM).
// To pin a photo, add its ID to `featured`; the list order is the page order. Photos in `last` move to
// the end. Everything else follows the featured set, most popular on Unsplash first.

export const featured: string[] = [
  'BH4dSagrvA4', // Camel walks on desert sand
  'nSpxxpimQzg', // Stunning illuminated architecture and gardens by the water at night
  'B-xgIZXztD4', // A beautiful dome ceiling with a circular skylight
  '3QxRt-51xZk', // The image shows a large bonfire at night
  '92iUXhcsLyY', // Tall, densely packed residential buildings frame a modern skyscraper
  '54EYFdna9us', // A grand illuminated cathedral overlooks a historic city at night
  '5_PmabEuUQM', // A motorcyclist rides across a sandy dune
  '6eYfh7D1q3I', // Golden pavilion with red bridge at sunset
  'dGGBjHSOi4c', // Indoor waterfall cascades over lush green wall with dinosaur sculptures
  'e0iy2lcUaF4', // A gorgeous, ornate room displays painting and chandeliers
  'ilmWfQg31nU', // Photo by Veer Mickey Shah
  '9qru9LEv3D0', // A beautiful european church glows at dusk
  'g3ldRnmfO8g', // Person walks on a sand dune during dusk
  'xEvNFaBWjnE', // Vibrant red fuchsia flower against a blurred blue background
  'xoE0k7kg2mI', // Illuminated supertrees glowing brightly in a modern garden at night
  'AUJYIoDTD5Y', // Illuminated cable-stayed bridge at night with a yellow wall
  'VwpJl9TGko0', // Photo by Veer Mickey Shah
  'vEGdsT_Pca8', // Hungarian parliament building illuminated at dusk
  'oUr_THtdsG8', // Skyscrapers overlook a water feature with lily pads
  '22ylXhnOwEk', // A golden throne inside a grand cathedral
  '4ZQy4dNJ0_k', // A glowing keyhole revealing a distorted, metallic pattern
  '0UZvzlukzfM', // Lush green jungle with water falling into a stream
  'o0ZVSk_ZnFM', // Illuminated modern building under a dark sky with wet reflections
  'jEwiSCFv5so', // Traditional asian building with red trees reflected in water
];

export const last: string[] = [
  'y13Sg2MLI40', // Investigation board with red string connecting photos and documents
  'DJpbo6Ty2Sg', // A spanish flag waves in the wind
  '6W0HHJ1cEGk', // Dark textured surface with intricate, light-colored abstract pattern
  'ul9h269glTY', // Inscriptions adorn a stone monument
  'DQlIbgjdBzw', // A utility worker is repairing a power pole
  '5CO8tEfKOcE', // Construction worker in yellow vest near truck and trees
  'sxjGwZalCuc', // People sitting at red tables in a temple hall
  'BjgaHhIm5eg', // Two workers are sweeping the road in front of the colosseum
  'mbU00h63pg4', // A colorful nikon coolpix digital camera on a green surface
  'DBpsgjsZlJg', // Photo by Veer Mickey Shah
  'iGiPkxXX8Ks', // Photo by Veer Mickey Shah
  '47cnxuh2Gb4', // Photo by Veer Mickey Shah
  '4R7K5tLIhgo', // Photo by Veer Mickey Shah
  'FmczGnJjv2w', // Photo by Veer Mickey Shah
  'FGwHQDBtP2c', // Photo by Veer Mickey Shah
];

export function orderPhotos<T extends { id: string }>(photos: T[]): T[] {
  const rank = new Map(featured.map((id, i) => [id, i]));
  const sunk = new Set(last);
  const pinned = photos.filter((p) => rank.has(p.id)).sort((a, b) => rank.get(a.id)! - rank.get(b.id)!);
  const rest = photos.filter((p) => !rank.has(p.id) && !sunk.has(p.id));
  const end = photos.filter((p) => !rank.has(p.id) && sunk.has(p.id));
  return [...pinned, ...rest, ...end];
}
