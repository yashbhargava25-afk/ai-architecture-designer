export type RoomStyle = 'Modern' | 'Luxury' | 'Scandinavian' | 'Japandi' | 'Minimalist' | 'Industrial' | 'Traditional Indian' | 'Contemporary';
export type BudgetTier = 'Economy' | 'Mid-range' | 'Premium' | 'Luxury';
export type RoomType = 'Living Room' | 'Bedroom' | 'Kitchen' | 'Office' | 'Home Office' | 'Bathroom' | 'Dining Room' | 'Outdoor';

export interface Furniture3D {
  id: string;
  type: 'sofa' | 'coffee_table' | 'chair' | 'bed' | 'wardrobe' | 'plant' | 'rug' | 'cabinet' | 'light' | 'dining_table' | 'tv_unit' | 'desk';
  name: string;
  position: [number, number, number]; // x, y, z
  rotation: number; // y-axis in radians
  scale: [number, number, number]; // w, h, d
  color: string;
  material: 'wood' | 'fabric' | 'leather' | 'metal' | 'glass' | 'marble' | 'carpet' | 'brass';
  price: number;
}

export interface DesignResult {
  id: string;
  style: RoomStyle;
  budgetTier: BudgetTier;
  roomType: RoomType;
  imageUrl: string;
  detectedElements: {
    walls: number;
    windows: number;
    doors: number;
    furnitureCount: number;
  };
  layoutData: {
    roomDimensions: [number, number, number]; // width, height, depth (in meters)
    furniture: Furniture3D[];
    wallColor: string;
    floorType: 'wood' | 'tile' | 'carpet';
    floorColor: string;
  };
  budgetEstimate: {
    items: Array<{ category: string; description: string; quantity: number; unit: string; rate: number; total: number }>;
    totalEstimate: number;
  };
  contractorList: {
    materials: Array<{ name: string; category: string; quantity: number; unit: string; rate: number; total: number }>;
    totalLabor: number;
    totalMaterial: number;
  };
  recommendations: Array<{
    id: string;
    name: string;
    category: string;
    dimensions: string;
    cost: number;
    image: string;
    storeUrl: string;
  }>;
}

export const STYLES: RoomStyle[] = [
  'Modern',
  'Luxury',
  'Scandinavian',
  'Japandi',
  'Minimalist',
  'Industrial',
  'Traditional Indian',
  'Contemporary'
];

export const BUDGET_TIERS: BudgetTier[] = ['Economy', 'Mid-range', 'Premium', 'Luxury'];

export const ROOM_TYPES: RoomType[] = [
  'Living Room',
  'Bedroom',
  'Kitchen',
  'Office',
  'Home Office',
  'Bathroom',
  'Dining Room',
  'Outdoor'
];

// Helper to get image URL based on style and room type
function getStyleImage(style: RoomStyle, roomType: RoomType): string {
  if (roomType === 'Bedroom') {
    return '/images/scandinavian_bedroom.png';
  }
  if (style === 'Modern') return '/images/modern_living.png';
  if (style === 'Japandi') return '/images/japandi_living.png';
  if (style === 'Traditional Indian') return '/images/traditional_indian.png';
  
  // Default fallbacks
  return '/images/modern_living.png';
}

// Generate a random ID
const uuid = () => Math.random().toString(36).substring(2, 11);

// Generate 3D layout based on style and room type
export function generate3DLayout(style: RoomStyle, roomType: RoomType): DesignResult['layoutData'] {
  const dimensions: [number, number, number] = [6, 2.8, 5]; // Width, Height, Depth
  let wallColor = '#f3f4f6'; // neutral gray
  let floorType: 'wood' | 'tile' | 'carpet' = 'wood';
  let floorColor = '#c8b89a'; // warm natural wood

  const furniture: Furniture3D[] = [];

  // Customize based on style
  switch (style) {
    case 'Scandinavian':
      wallColor = '#fafafa';
      floorType = 'wood';
      floorColor = '#e8dcc8'; // light ash / pale oak
      break;
    case 'Japandi':
      wallColor = '#f5f5f0';
      floorType = 'wood';
      floorColor = '#c4a882'; // warm muted oak
      break;
    case 'Luxury':
      wallColor = '#e8e4df';
      floorType = 'tile';
      floorColor = '#d4c5b0'; // warm marble / travertine
      break;
    case 'Minimalist':
      wallColor = '#ffffff';
      floorType = 'carpet';
      floorColor = '#e8e6e1'; // light warm gray carpet
      break;
    case 'Industrial':
      wallColor = '#4b5563';
      floorType = 'wood';
      floorColor = '#5c4a32'; // dark reclaimed wood
      break;
    case 'Traditional Indian':
      wallColor = '#fff7ed';
      floorType = 'tile';
      floorColor = '#c4956a'; // terracotta / sandstone
      break;
    default:
      wallColor = '#f4f4f5';
      floorType = 'wood';
      floorColor = '#b8977e'; // neutral timber
  }

  if (roomType === 'Bedroom') {
    // Generate bedroom items
    furniture.push(
      {
        id: uuid(),
        type: 'bed',
        name: style === 'Luxury' ? 'King Size Tufted Velvet Bed' : 'Minimalist Oak Platform Bed',
        position: [0, 0.4, -1.8],
        rotation: 0,
        scale: [2.1, 0.8, 2.2],
        color: style === 'Minimalist' ? '#f5f0e8'
          : style === 'Japandi' ? '#d6cfc4'
          : style === 'Scandinavian' ? '#e8e4de'
          : style === 'Luxury' ? '#6b4c3b'
          : style === 'Traditional Indian' ? '#7c3d1e'
          : '#c8bfb0',
        material: style === 'Traditional Indian' || style === 'Japandi' ? 'wood' : 'fabric',
        price: style === 'Luxury' ? 120000 : 45000
      },
      {
        id: uuid(),
        type: 'rug',
        name: 'Soft Area Rug',
        position: [0, 0.01, -1.2],
        rotation: 0,
        scale: [3.2, 0.02, 3],
        color: style === 'Traditional Indian' ? '#b45309'
          : style === 'Japandi' ? '#c8bfb0'
          : style === 'Luxury' ? '#8b7355'
          : '#e0d8cc',
        material: 'carpet',
        price: style === 'Luxury' ? 25000 : 8500
      },
      {
        id: uuid(),
        type: 'cabinet',
        name: 'Wardrobe Closet',
        position: [-2.4, 1.1, 1],
        rotation: Math.PI / 2,
        scale: [1.8, 2.2, 0.6],
        color: style === 'Scandinavian' ? '#f0ede8'
          : style === 'Japandi' ? '#7c6a58'
          : style === 'Industrial' ? '#374151'
          : '#5c4a32',
        material: 'wood',
        price: style === 'Luxury' ? 150000 : 75000
      },
      {
        id: uuid(),
        type: 'plant',
        name: 'Potted Fiddle Leaf Fig',
        position: [2.4, 0.6, -2],
        rotation: 0,
        scale: [0.6, 1.2, 0.6],
        color: '#16a34a',
        material: 'wood',
        price: 2500
      },
      {
        id: uuid(),
        type: 'chair',
        name: 'Accent Reading Chair',
        position: [2.2, 0.4, 1.2],
        rotation: -Math.PI / 4,
        scale: [0.8, 0.8, 0.8],
        color: style === 'Traditional Indian' ? '#8b5e3c'
          : style === 'Luxury' ? '#3d2b1f'
          : style === 'Japandi' ? '#a89080'
          : style === 'Scandinavian' ? '#c8bfb0'
          : '#6b7280',
        material: 'fabric',
        price: style === 'Luxury' ? 35000 : 12000
      },
      {
        id: uuid(),
        type: 'light',
        name: 'Modern Floor Lamp',
        position: [2.4, 0.9, 1.8],
        rotation: 0,
        scale: [0.3, 1.8, 0.3],
        color: style === 'Luxury' ? '#c9a84c' : style === 'Industrial' ? '#6b7280' : '#d4c5a0',
        material: 'metal',
        price: 4500
      }
    );
  } else {
    // Generate living room items as fallback/default
    furniture.push(
      {
        id: uuid(),
        type: 'sofa',
        name: style === 'Luxury' ? 'Italian Velvet 3-Seater Sofa' : 'Modular Comfort Fabric Sofa',
        position: [0, 0.45, 1.5],
        rotation: Math.PI,
        scale: [2.4, 0.9, 0.9],
        color: style === 'Industrial' ? '#374151'
          : style === 'Japandi' ? '#8c7b6b'
          : style === 'Luxury' ? '#3d4a3a'
          : style === 'Scandinavian' ? '#c8bfb0'
          : style === 'Traditional Indian' ? '#8b4513'
          : style === 'Minimalist' ? '#d4cfc8'
          : '#7c6a58',
        material: style === 'Luxury' || style === 'Industrial' ? 'leather' : 'fabric',
        price: style === 'Luxury' ? 180000 : 55000
      },
      {
        id: uuid(),
        type: 'coffee_table',
        name: style === 'Luxury' ? 'White Calacatta Marble Coffee Table' : 'Solid Oak Coffee Table',
        position: [0, 0.25, 0.2],
        rotation: 0,
        scale: [1.2, 0.4, 0.7],
        color: style === 'Luxury' ? '#e8e0d5'
          : style === 'Japandi' ? '#7c6548'
          : style === 'Scandinavian' ? '#d4c9b5'
          : style === 'Industrial' ? '#4a4440'
          : '#8b6914',
        material: style === 'Luxury' ? 'marble' : style === 'Industrial' ? 'metal' : 'wood',
        price: style === 'Luxury' ? 45000 : 14000
      },
      {
        id: uuid(),
        type: 'tv_unit',
        name: 'Floating Entertainment Console',
        position: [0, 0.4, -2.1],
        rotation: 0,
        scale: [2.0, 0.5, 0.45],
        color: style === 'Scandinavian' ? '#f0ede8'
          : style === 'Japandi' ? '#5c4a36'
          : style === 'Luxury' ? '#2c2420'
          : style === 'Industrial' ? '#2d3748'
          : '#3d3028',
        material: 'wood',
        price: style === 'Luxury' ? 70000 : 20000
      },
      {
        id: uuid(),
        type: 'rug',
        name: 'Handwoven Textured Rug',
        position: [0, 0.01, 0.6],
        rotation: 0,
        scale: [3.5, 0.02, 2.5],
        color: style === 'Traditional Indian' ? '#8b4513'
          : style === 'Japandi' ? '#a89880'
          : style === 'Luxury' ? '#6b5b4e'
          : style === 'Industrial' ? '#374151'
          : '#c4b8a4',
        material: 'carpet',
        price: 9500
      },
      {
        id: uuid(),
        type: 'chair',
        name: 'Armchair Accent Lounge',
        position: [-1.8, 0.4, 0.8],
        rotation: Math.PI / 4,
        scale: [0.8, 0.8, 0.8],
        color: style === 'Scandinavian' ? '#8c8078'
          : style === 'Japandi' ? '#7c6a58'
          : style === 'Luxury' ? '#4a3728'
          : style === 'Industrial' ? '#4a5568'
          : style === 'Traditional Indian' ? '#7c3d1e'
          : '#9a8878',
        material: 'fabric',
        price: 15000
      },
      {
        id: uuid(),
        type: 'plant',
        name: 'Potted Monstera Deliciosa',
        position: [2.2, 0.5, -1.8],
        rotation: 0,
        scale: [0.5, 1.0, 0.5],
        color: '#22c55e',
        material: 'wood',
        price: 1800
      }
    );
  }

  return {
    roomDimensions: dimensions,
    furniture,
    wallColor,
    floorType,
    floorColor
  };
}

// Generate complete redesign data
export function generateRedesign(
  roomType: RoomType,
  style: RoomStyle,
  budgetTier: BudgetTier,
  prompt?: string,
  uploadedImage?: string
): DesignResult {
  const layoutData = generate3DLayout(style, roomType);
  const imageUrl = getStyleImage(style, roomType);

  // Multiply cost based on budget tier multiplier
  const multiplier = budgetTier === 'Economy' ? 0.4 : budgetTier === 'Mid-range' ? 1.0 : budgetTier === 'Premium' ? 2.2 : 5.0;

  // Scale furniture prices in the layout
  layoutData.furniture.forEach(item => {
    item.price = Math.round(item.price * multiplier);
  });

  const totalFurniturePrice = layoutData.furniture.reduce((sum, item) => sum + item.price, 0);

  // Generate budget calculator breakdown
  const budgetItems = [
    {
      category: 'Furniture & Decor',
      description: `Complete furniture set for ${roomType} in ${style} style.`,
      quantity: layoutData.furniture.length,
      unit: 'pcs',
      rate: Math.round(totalFurniturePrice / layoutData.furniture.length),
      total: totalFurniturePrice
    },
    {
      category: 'Flooring',
      description: `${layoutData.floorType === 'wood' ? 'Engineered Oak Wood' : layoutData.floorType === 'tile' ? 'Glazed Vitrified Marble Tile' : 'Plush Textured Tufted Carpet'} Flooring Installation.`,
      quantity: 30, // sq meters
      unit: 'sq.m',
      rate: Math.round(1500 * multiplier),
      total: Math.round(30 * 1500 * multiplier)
    },
    {
      category: 'Painting & Walls',
      description: `Wall prep and painting in Matte finish - code ${layoutData.wallColor}.`,
      quantity: 66, // wall area
      unit: 'sq.m',
      rate: Math.round(400 * multiplier),
      total: Math.round(66 * 400 * multiplier)
    },
    {
      category: 'Electrical & Lighting',
      description: 'Concealed LED spotlights, ambient wall sconces, and modular switches installation.',
      quantity: 1,
      unit: 'Lump Sum',
      rate: Math.round(15000 * multiplier),
      total: Math.round(15000 * multiplier)
    },
    {
      category: 'Design Fees & Clean-up',
      description: 'DreamSpace AI platform design fee and post-installation clean-up crew.',
      quantity: 1,
      unit: 'Lump Sum',
      rate: Math.round(8000 * (multiplier * 0.7)),
      total: Math.round(8000 * (multiplier * 0.7))
    }
  ];

  const totalEstimate = budgetItems.reduce((sum, item) => sum + item.total, 0);

  // Contractor mode list (Materials breakdown)
  const contractorMaterials = [
    {
      name: layoutData.floorType === 'wood' ? 'Laminated Wood Planks' : layoutData.floorType === 'tile' ? 'Marble Look Tiles (2x2 ft)' : 'Wool Carpet Roll',
      category: 'Flooring',
      quantity: 33, // including wastage
      unit: 'sq.m',
      rate: Math.round(900 * multiplier),
      total: Math.round(33 * 900 * multiplier)
    },
    {
      name: 'Premium Interior Acrylic Emulsion Paint',
      category: 'Painting',
      quantity: 4,
      unit: 'gallons',
      rate: Math.round(2500 * multiplier),
      total: Math.round(4 * 2500 * multiplier)
    },
    {
      name: 'Wall Putty and Undercoat Primer',
      category: 'Painting',
      quantity: 2,
      unit: 'bags',
      rate: Math.round(1200 * multiplier),
      total: Math.round(2 * 1200 * multiplier)
    },
    {
      name: 'Recessed COB LED Ceiling Lights (9W)',
      category: 'Electrical',
      quantity: 8,
      unit: 'units',
      rate: Math.round(800 * multiplier),
      total: Math.round(8 * 800 * multiplier)
    },
    {
      name: 'Electrical Wires and PVC Conduits',
      category: 'Electrical',
      quantity: 3,
      unit: 'coils',
      rate: Math.round(1500 * multiplier),
      total: Math.round(3 * 1500 * multiplier)
    }
  ];

  const totalMaterial = contractorMaterials.reduce((sum, item) => sum + item.total, 0);
  const totalLabor = Math.round(totalEstimate * 0.35); // Labor is typically ~35% of total renovation

  // Product recommendations with multi-store price comparison
  const storeMap: Record<string, Array<{ store: string; url: string; price: number; logo: string }>> = {
    sofa: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=fabric+sofa+3+seater', price: Math.round((item: any) => item ? 0 : 0) || 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=sofa+3+seater', price: 0, logo: '🏬' },
      { store: 'Pepperfry',    url: 'https://www.pepperfry.com/sofas.html', price: 0, logo: '🛋️' },
      { store: 'Urban Ladder', url: 'https://www.urbanladder.com/collections/sofas', price: 0, logo: '🏡' },
    ],
    bed: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=double+bed+frame', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=double+bed', price: 0, logo: '🏬' },
      { store: 'Pepperfry',    url: 'https://www.pepperfry.com/beds.html', price: 0, logo: '🛋️' },
      { store: 'Urban Ladder', url: 'https://www.urbanladder.com/collections/beds', price: 0, logo: '🏡' },
    ],
    coffee_table: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=coffee+table', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=center+table', price: 0, logo: '🏬' },
      { store: 'Pepperfry',    url: 'https://www.pepperfry.com/coffee-tables.html', price: 0, logo: '🛋️' },
      { store: 'Urban Ladder', url: 'https://www.urbanladder.com/collections/coffee-and-side-tables', price: 0, logo: '🏡' },
    ],
    table: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=coffee+table', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=center+table', price: 0, logo: '🏬' },
      { store: 'Pepperfry',    url: 'https://www.pepperfry.com/coffee-tables.html', price: 0, logo: '🛋️' },
      { store: 'Urban Ladder', url: 'https://www.urbanladder.com/collections/coffee-and-side-tables', price: 0, logo: '🏡' },
    ],
    rug: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=area+rug', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=carpet+rug', price: 0, logo: '🏬' },
      { store: 'Pepperfry',    url: 'https://www.pepperfry.com/rugs.html', price: 0, logo: '🛋️' },
      { store: 'IKEA',         url: 'https://www.ikea.com/in/en/cat/rugs-10653/', price: 0, logo: '🏡' },
    ],
    plant: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=indoor+plant', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=indoor+plant', price: 0, logo: '🏬' },
      { store: 'Nurserylive',  url: 'https://www.nurserylive.com/', price: 0, logo: '🌿' },
      { store: 'Ugaoo',        url: 'https://www.ugaoo.com/collections/indoor-plants', price: 0, logo: '🪴' },
    ],
    chair: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=accent+chair', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=accent+chair', price: 0, logo: '🏬' },
      { store: 'Pepperfry',    url: 'https://www.pepperfry.com/chairs.html', price: 0, logo: '🛋️' },
      { store: 'Urban Ladder', url: 'https://www.urbanladder.com/collections/chairs', price: 0, logo: '🏡' },
    ],
    light: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=floor+lamp', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=floor+lamp', price: 0, logo: '🏬' },
      { store: 'Pepperfry',    url: 'https://www.pepperfry.com/floor-lamps.html', price: 0, logo: '🛋️' },
      { store: 'IKEA',         url: 'https://www.ikea.com/in/en/cat/floor-lamps-10702/', price: 0, logo: '🏡' },
    ],
    cabinet: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=wardrobe+cabinet', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=wardrobe', price: 0, logo: '🏬' },
      { store: 'Pepperfry',    url: 'https://www.pepperfry.com/wardrobes.html', price: 0, logo: '🛋️' },
      { store: 'Urban Ladder', url: 'https://www.urbanladder.com/collections/wardrobes', price: 0, logo: '🏡' },
    ],
    wardrobe: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=wardrobe', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=wardrobe', price: 0, logo: '🏬' },
      { store: 'Pepperfry',    url: 'https://www.pepperfry.com/wardrobes.html', price: 0, logo: '🛋️' },
      { store: 'Urban Ladder', url: 'https://www.urbanladder.com/collections/wardrobes', price: 0, logo: '🏡' },
    ],
    tv: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=smart+tv+55+inch', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=smart+tv', price: 0, logo: '🏬' },
      { store: 'Croma',        url: 'https://www.croma.com/televisions-accessories/televisions/c/10103', price: 0, logo: '📺' },
      { store: 'Reliance',     url: 'https://www.reliancedigital.in/television', price: 0, logo: '🏪' },
    ],
    tv_unit: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=tv+unit+cabinet', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=tv+unit', price: 0, logo: '🏬' },
      { store: 'Pepperfry',    url: 'https://www.pepperfry.com/tv-units.html', price: 0, logo: '🛋️' },
      { store: 'Urban Ladder', url: 'https://www.urbanladder.com/collections/tv-units', price: 0, logo: '🏡' },
    ],
    ac: [
      { store: 'Amazon',       url: 'https://www.amazon.in/s?k=split+ac+1.5+ton', price: 0, logo: '🛒' },
      { store: 'Flipkart',     url: 'https://www.flipkart.com/search?q=split+ac', price: 0, logo: '🏬' },
      { store: 'Croma',        url: 'https://www.croma.com/air-conditioners/c/10161', price: 0, logo: '❄️' },
      { store: 'Reliance',     url: 'https://www.reliancedigital.in/air-conditioners', price: 0, logo: '🏪' },
    ],
  };

  const recommendations = layoutData.furniture.map(item => {
    let image = 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=100&auto=format&fit=crop&q=60';

    if (item.type === 'sofa') image = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=150&auto=format&fit=crop&q=60';
    else if (item.type === 'coffee_table' || item.type === 'table') image = 'https://images.unsplash.com/photo-1581428982868-e410dd047a90?w=150&auto=format&fit=crop&q=60';
    else if (item.type === 'rug') image = 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=150&auto=format&fit=crop&q=60';
    else if (item.type === 'plant') image = 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=150&auto=format&fit=crop&q=60';
    else if (item.type === 'chair') image = 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=150&auto=format&fit=crop&q=60';
    else if (item.type === 'bed') image = 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=150&auto=format&fit=crop&q=60';
    else if (item.type === 'light') image = 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=150&auto=format&fit=crop&q=60';
    else if (item.type === 'cabinet' || item.type === 'wardrobe') image = 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=150&auto=format&fit=crop&q=60';
    else if (item.type === 'tv' || item.type === 'tv_unit') image = 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=150&auto=format&fit=crop&q=60';

    // Build price-varied store links
    const basePrice = item.price || 15000;
    const storeLinks = (storeMap[item.type] || storeMap['sofa']).map((s, i) => ({
      store: s.store,
      url: s.url,
      price: Math.round(basePrice * [1.05, 0.95, 1.10, 0.98][i % 4]), // slight price variation per store
      logo: s.logo,
    }));

    // Real-world dimensions per furniture type (Width × Height × Depth in cm)
    const realDimensions: Record<string, string> = {
      bed:          'W: 152cm × H: 45cm × D: 198cm',  // Standard double/queen
      sofa:         'W: 220cm × H: 85cm × D: 90cm',   // 3-seater sofa
      coffee_table: 'W: 120cm × H: 45cm × D: 60cm',
      table:        'W: 120cm × H: 45cm × D: 60cm',
      dining_table: 'W: 150cm × H: 75cm × D: 90cm',
      desk:         'W: 120cm × H: 75cm × D: 60cm',
      chair:        'W: 75cm × H: 85cm × D: 75cm',
      rug:          'W: 200cm × D: 140cm',
      plant:        'Pot Ø: 25cm × H: 120cm',
      light:        'Base Ø: 30cm × H: 165cm',
      cabinet:      'W: 180cm × H: 210cm × D: 60cm',
      wardrobe:     'W: 180cm × H: 210cm × D: 60cm',
      tv:           'W: 123cm × H: 72cm × D: 8cm (55″)',
      tv_unit:      'W: 160cm × H: 50cm × D: 40cm',
      ac:           'W: 98cm × H: 28cm × D: 22cm (1.5 Ton)',
    };
    const dimensions = realDimensions[item.type] || `W: ${Math.round(item.scale[0]*100)}cm × H: ${Math.round(item.scale[1]*100)}cm × D: ${Math.round(item.scale[2]*100)}cm`;

    return {
      id: item.id,
      name: item.name,
      category: item.type.replace('_', ' ').toUpperCase(),
      dimensions,
      cost: item.price,
      image,
      storeUrl: storeLinks[0]?.url || 'https://www.amazon.in',
      storeLinks,
    };
  });


  return {
    id: uuid(),
    style,
    budgetTier,
    roomType,
    imageUrl,
    detectedElements: {
      walls: 4,
      windows: roomType === 'Bedroom' ? 1 : 2,
      doors: 1,
      furnitureCount: layoutData.furniture.length
    },
    layoutData,
    budgetEstimate: {
      items: budgetItems,
      totalEstimate
    },
    contractorList: {
      materials: contractorMaterials,
      totalMaterial,
      totalLabor
    },
    recommendations
  };
}

// AI Floor Plan Recognition: Blueprint/sketch uploaded -> returns room layouts and coords
export interface FloorPlanRoom {
  id: string;
  name: string;
  x: number; // grid coords
  y: number;
  w: number;
  h: number;
  furniture: Array<{ type: string; x: number; y: number; label: string }>;
}

export interface FloorPlanResult {
  rooms: FloorPlanRoom[];
  outerWalls: Array<[number, number, number, number]>; // [x1, y1, x2, y2]
}

export function parseFloorPlan(imageUrl?: string): FloorPlanResult {
  return {
    rooms: [
      {
        id: 'r1',
        name: 'Living Room',
        x: 0,
        y: 0,
        w: 5,
        h: 4,
        furniture: [
          { type: 'sofa', x: 2.5, y: 3.2, label: '3-Seater Sofa' },
          { type: 'table', x: 2.5, y: 2, label: 'Coffee Table' },
          { type: 'tv', x: 2.5, y: 0.2, label: 'TV Stand' }
        ]
      },
      {
        id: 'r2',
        name: 'Master Bedroom',
        x: 5,
        y: 0,
        w: 4,
        h: 4,
        furniture: [
          { type: 'bed', x: 7, y: 1.5, label: 'King Bed' },
          { type: 'wardrobe', x: 8.5, y: 3.5, label: 'Wardrobe' }
        ]
      },
      {
        id: 'r3',
        name: 'Kitchen & Dining',
        x: 0,
        y: 4,
        w: 5,
        h: 3,
        furniture: [
          { type: 'counter', x: 1, y: 5.5, label: 'Kitchen Counter' },
          { type: 'table', x: 3.8, y: 5.5, label: 'Dining Table' }
        ]
      },
      {
        id: 'r4',
        name: 'Bathroom',
        x: 5,
        y: 4,
        w: 4,
        h: 2,
        furniture: [
          { type: 'toilet', x: 8, y: 5, label: 'Toilet' },
          { type: 'shower', x: 6, y: 5, label: 'Shower Cabin' }
        ]
      }
    ],
    outerWalls: [
      [0, 0, 9, 0],
      [9, 0, 9, 7],
      [9, 7, 0, 7],
      [0, 7, 0, 0]
    ]
  };
}

export interface ExteriorItem3D {
  id: string;
  type: 'structure' | 'roof' | 'lawn' | 'pool' | 'car' | 'driveway' | 'tree';
  name: string;
  position: [number, number, number];
  scale: [number, number, number];
  color: string;
}

// Custom House Plan Generator
export function generateCustomHousePlan(
  width: number,
  length: number,
  floors: number,
  roomCounts: { bedrooms: number; bathrooms: number; living: number; kitchen: number; }
): FloorPlanResult {
  const rooms: FloorPlanRoom[] = [];
  let currentY = 0;
  let roomId = 1;

  // Simple packing algorithm: divide length by total rows needed
  // This is a naive mathematical layout just for visualization purposes
  const totalRows = Math.max(
    1,
    Math.ceil((roomCounts.bedrooms + roomCounts.bathrooms + roomCounts.living + roomCounts.kitchen) / 2)
  );
  
  const rowHeight = length / totalRows;
  let currentX = 0;
  let itemsInRow = 0;

  const addRoom = (name: string, type: 'living' | 'bed' | 'kitchen' | 'bath') => {
    const roomWidth = width / 2; // two rooms per row
    const roomX = currentX;
    const roomY = currentY;

    // Generate basic furniture based on type
    const furniture: any[] = [];
    if (type === 'living') {
      furniture.push({ type: 'sofa', x: roomWidth/2, y: rowHeight/2 + 0.5, label: 'Sofa' });
      furniture.push({ type: 'tv', x: roomWidth/2, y: 0.5, label: 'TV Unit' });
    } else if (type === 'bed') {
      furniture.push({ type: 'bed', x: roomWidth/2, y: rowHeight/2, label: 'Bed' });
      furniture.push({ type: 'wardrobe', x: roomWidth - 0.5, y: rowHeight/2, label: 'Wardrobe' });
    } else if (type === 'kitchen') {
      furniture.push({ type: 'counter', x: roomWidth/2, y: rowHeight - 0.5, label: 'Counter' });
    } else if (type === 'bath') {
      furniture.push({ type: 'toilet', x: roomWidth/2 + 0.5, y: rowHeight - 0.5, label: 'Toilet' });
      furniture.push({ type: 'shower', x: 0.5, y: rowHeight - 0.5, label: 'Shower' });
    }

    rooms.push({
      id: `cr${roomId++}`,
      name: name,
      x: roomX,
      y: roomY,
      w: roomWidth,
      h: rowHeight,
      furniture
    });

    itemsInRow++;
    if (itemsInRow >= 2) {
      currentY += rowHeight;
      currentX = 0;
      itemsInRow = 0;
    } else {
      currentX += roomWidth;
    }
  };

  for (let i = 0; i < roomCounts.living; i++) addRoom(`Living Area ${i+1}`, 'living');
  for (let i = 0; i < roomCounts.kitchen; i++) addRoom(`Kitchen ${i+1}`, 'kitchen');
  for (let i = 0; i < roomCounts.bedrooms; i++) addRoom(`Bedroom ${i+1}`, 'bed');
  for (let i = 0; i < roomCounts.bathrooms; i++) addRoom(`Bathroom ${i+1}`, 'bath');

  // If there's an odd number of rooms, the last room might need to span full width or just leave a gap.
  // For simplicity, we just leave a gap in this mock.

  return {
    rooms,
    outerWalls: [
      [0, 0, width, 0],
      [width, 0, width, length],
      [width, length, 0, length],
      [0, length, 0, 0]
    ]
  };
}

// AI House Generator
export interface HouseGeneratorResult {
  floorPlan: FloorPlanResult;
  exteriorImage: string;
  interiorImage: string;
  roomsDescription: string[];
  specs: {
    bhk: number;
    plotArea: string;
    totalCost: string;
    features: string[];
  };
  exteriorLayoutData: {
    items: ExteriorItem3D[];
  };
  interiorLayoutData: DesignResult['layoutData'];
}

export function generateHouseFromPrompt(prompt: string): HouseGeneratorResult {
  // Simple prompt regex matcher to customize output slightly
  const bhkMatch = prompt.match(/(\d)\s*(?:bhk|bedroom|bed)/i);
  const bhk = bhkMatch ? parseInt(bhkMatch[1]) : 3;

  const sqftMatch = prompt.match(/(\d+)\s*(?:sq\s*ft|sqft|square\s*feet)/i);
  const sqft = sqftMatch ? sqftMatch[1] : '2000';

  const hasGarden = /garden|lawn/i.test(prompt);
  const hasParking = /parking|garage/i.test(prompt);

  const features = ['Vastu-friendly Layout', 'Double-height Ceilings', 'Rainwater Harvesting Ready'];
  if (hasGarden) features.push('Landscaped Front Garden');
  if (hasParking) features.push('Dual SUV Covered Parking');

  const fp = parseFloorPlan();

  // Create 3D Exterior Mock items
  const exteriorItems: ExteriorItem3D[] = [
    // Main lawn
    { id: uuid(), type: 'lawn', name: 'Lawn Grass Patch', position: [0, -0.05, 0], scale: [16, 0.1, 16], color: '#16a34a' },
    // Driveway
    { id: uuid(), type: 'driveway', name: 'Driveway Pad', position: [4.5, 0.005, 3], scale: [3.5, 0.01, 8], color: '#374151' },
    // Main House Structure (White blocks)
    { id: uuid(), type: 'structure', name: 'Villa ground floor core', position: [-1.5, 1.5, -1], scale: [8, 3, 8], color: '#f8fafc' },
    { id: uuid(), type: 'structure', name: 'Villa first floor core', position: [-1, 4.25, -1], scale: [6, 2.5, 6], color: '#e2e8f0' },
    // Roof slab
    { id: uuid(), type: 'roof', name: 'Concrete Overhang Roof', position: [-1, 5.6, -1], scale: [7, 0.25, 7], color: '#1e293b' },
    // Swimming Pool
    { id: uuid(), type: 'pool', name: 'Lap Swimming Pool', position: [-5.5, 0.01, 2], scale: [3.5, 0.01, 6], color: '#06b6d4' },
    // Parking Car
    { id: uuid(), type: 'car', name: 'Modern Electric Sedan', position: [4.5, 0.55, 3], scale: [1.8, 1.1, 3.6], color: '#ef4444' }
  ];

  // Add decorative trees
  exteriorItems.push(
    { id: uuid(), type: 'tree', name: 'Foliage Palm Tree 1', position: [-6, 1.5, -5], scale: [0.6, 3, 0.6], color: '#15803d' },
    { id: uuid(), type: 'tree', name: 'Foliage Palm Tree 2', position: [6, 1.5, -5], scale: [0.6, 3, 0.6], color: '#15803d' }
  );

  // Generate a standard interior layout matching the style
  const interiorLayoutData = generate3DLayout('Modern', 'Living Room');

  return {
    floorPlan: fp,
    exteriorImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
    interiorImage: '/images/modern_living.png',
    roomsDescription: [
      `Grand Living Room (15x20 ft) directly overlooking the ${hasGarden ? 'garden' : 'entrance'}.`,
      `Modular Kitchen with built-in pantry and breakfast counter.`,
      `Master Bedroom with attached walk-in closet and master bath.`,
      bhk > 1 ? `Kids Room with integrated study desks and natural sunlight.` : `Guest Room.`,
      bhk > 2 ? `Dedicated Home Office / Pooja Room aligned with North-East Vastu direction.` : `Utility Store Room.`
    ],
    specs: {
      bhk,
      plotArea: `${sqft} sq ft`,
      totalCost: `₹${(bhk * 20 + parseInt(sqft) * 0.01).toFixed(1)} Lakhs - ₹${(bhk * 25 + parseInt(sqft) * 0.015).toFixed(1)} Lakhs`,
      features
    },
    exteriorLayoutData: {
      items: exteriorItems
    },
    interiorLayoutData
  };
}

// AI Architect Chat feedback & updates
export interface ChatResponse {
  message: string;
  commands?: Array<{
    action: 'add' | 'remove' | 'update_color' | 'update_floor';
    item?: any;
    targetId?: string;
    value?: string;
  }>;
}

export function handleChatAssistant(
  message: string,
  currentLayout: DesignResult['layoutData']
): ChatResponse {
  const q = message.toLowerCase().trim();

  // ─── Color palette resolver ───────────────────────────────────────────────
  const resolveColor = (text: string): { hex: string; name: string } | null => {
    const map: Record<string, { hex: string; name: string }> = {
      // Blues
      blue:        { hex: '#dbeafe', name: 'Sky Blue' },
      'navy blue': { hex: '#1e3a5f', name: 'Deep Navy' },
      'dark blue': { hex: '#1e3a5f', name: 'Dark Navy Blue' },
      'light blue':{ hex: '#bfdbfe', name: 'Baby Blue' },
      ocean:       { hex: '#cffafe', name: 'Ocean Mist' },
      teal:        { hex: '#ccfbf1', name: 'Sea Teal' },
      cyan:        { hex: '#cffafe', name: 'Aqua Cyan' },
      indigo:      { hex: '#e0e7ff', name: 'Soft Indigo' },

      // Greens
      green:       { hex: '#dcfce7', name: 'Sage Green' },
      sage:        { hex: '#d1e7d1', name: 'Sage Meadow' },
      olive:       { hex: '#d9e5c1', name: 'Olive Green' },
      mint:        { hex: '#d1fae5', name: 'Mint Fresh' },
      forest:      { hex: '#a7f3d0', name: 'Forest Green' },
      emerald:     { hex: '#d1fae5', name: 'Emerald Isle' },

      // Reds / Pinks / Purples
      red:         { hex: '#fee2e2', name: 'Blush Red' },
      maroon:      { hex: '#4a1515', name: 'Deep Maroon' },
      pink:        { hex: '#fce7f3', name: 'Soft Rose Pink' },
      rose:        { hex: '#ffe4e6', name: 'Rose Petal' },
      purple:      { hex: '#ede9fe', name: 'Lavender Purple' },
      lavender:    { hex: '#f5f3ff', name: 'Soft Lavender' },
      violet:      { hex: '#ddd6fe', name: 'Violet Mist' },
      magenta:     { hex: '#fce7f3', name: 'Warm Magenta' },

      // Neutrals
      white:       { hex: '#fafafa', name: 'Pure White' },
      'off white': { hex: '#f5f5f0', name: 'Off White' },
      cream:       { hex: '#fefce8', name: 'Warm Cream' },
      beige:       { hex: '#fdf4e3', name: 'Warm Beige' },
      ivory:       { hex: '#fffff0', name: 'Antique Ivory' },
      linen:       { hex: '#faf0e6', name: 'Linen White' },

      // Greys
      grey:        { hex: '#f3f4f6', name: 'Cool Grey' },
      gray:        { hex: '#f3f4f6', name: 'Cool Grey' },
      'dark grey': { hex: '#374151', name: 'Charcoal Grey' },
      'light grey':{ hex: '#f9fafb', name: 'Pale Ash Grey' },
      charcoal:    { hex: '#1f2937', name: 'Charcoal Dark' },
      slate:       { hex: '#64748b', name: 'Slate' },
      silver:      { hex: '#e2e8f0', name: 'Silver Haze' },

      // Warm tones
      yellow:      { hex: '#fef9c3', name: 'Pale Lemon' },
      gold:        { hex: '#fef3c7', name: 'Warm Gold' },
      mustard:     { hex: '#fde68a', name: 'Mustard Yellow' },
      orange:      { hex: '#ffedd5', name: 'Soft Tangerine' },
      peach:       { hex: '#fee2d5', name: 'Peachy Nude' },
      terracotta:  { hex: '#d4846a', name: 'Terracotta Earth' },
      brown:       { hex: '#92400e', name: 'Warm Walnut Brown' },
      tan:         { hex: '#d6b896', name: 'Tan Sand' },

      // Darks
      black:       { hex: '#111111', name: 'Matte Black' },
      'dark wood':  { hex: '#5c3d2e', name: 'Dark Walnut' },
      mocha:        { hex: '#7c5c4a', name: 'Mocha Espresso' },
    };

    // Try longest match first
    const sorted = Object.keys(map).sort((a, b) => b.length - a.length);
    for (const key of sorted) {
      if (text.includes(key)) return map[key];
    }
    return null;
  };

  // ─── Smart furniture placement ────────────────────────────────────────────
  const [rw, rh, rd] = currentLayout.roomDimensions || [6, 3, 6];
  const hw = rw / 2, hd = rd / 2;

  const makeFurniture = (type: string): Furniture3D | null => {
    const base = { id: uuid(), material: 'wood' as const, rotation: 0 };
    switch (type) {
      case 'tv':       return { ...base, type: 'tv',      name: 'Smart TV',         position: [0, rh * 0.33, -(hd - 0.1)], rotation: 0,         scale: [Math.min(1.6, rw * 0.4), 0.8, 0.08], color: '#111111', material: 'wood', price: 45000 };
      case 'sofa':     return { ...base, type: 'sofa',    name: 'Lounge Sofa',      position: [0, 0.45, hd * 0.6],          rotation: Math.PI,   scale: [Math.min(2.2, rw * 0.6), 0.9, 0.9], color: '#c8bfb0', material: 'fabric', price: 28000 };
      case 'ac':       return { ...base, type: 'ac',      name: 'Split AC Unit',    position: [-(hw - 0.15), rh * 0.75, 0], rotation: 0,          scale: [1.0, 0.28, 0.2], color: '#f0f0f0', material: 'metal', price: 35000 };
      case 'bed':      return { ...base, type: 'bed',     name: 'Double Bed',       position: [0, 0.4, -(hd * 0.5)],        rotation: 0,          scale: [1.6, 0.7, 2.0], color: '#c8b8a2', material: 'wood', price: 42000 };
      case 'wardrobe': return { ...base, type: 'wardrobe',name: 'Wardrobe',         position: [hw - 0.5, 1.0, hd * 0.6],   rotation: Math.PI/2, scale: [0.7, 2.1, 1.5], color: '#8b6914', material: 'wood', price: 18000 };
      case 'plant':    return { ...base, type: 'plant',   name: 'Areca Palm',       position: [hw - 0.4, 0.6, -(hd - 0.4)],rotation: 0,          scale: [0.5, 1.3, 0.5], color: '#15803d', material: 'wood', price: 1900 };
      case 'table':    return { ...base, type: 'table',   name: 'Coffee Table',     position: [0, 0.2, 0],                  rotation: 0,          scale: [1.2, 0.4, 0.8], color: '#6b4226', material: 'wood', price: 8000 };
      case 'chair':    return { ...base, type: 'chair',   name: 'Accent Chair',     position: [hw * 0.6, 0.4, hd * 0.5],   rotation: -Math.PI/4,scale: [0.8, 0.8, 0.8], color: '#9a7b5a', material: 'fabric', price: 12000 };
      case 'light':    return { ...base, type: 'light',   name: 'Floor Lamp',       position: [hw - 0.5, 0.9, hd - 0.5],   rotation: 0,          scale: [0.3, 1.8, 0.3], color: '#c9a84c', material: 'metal', price: 4500 };
      case 'rug':      return { ...base, type: 'rug',     name: 'Area Rug',         position: [0, 0.002, 0],                rotation: 0,          scale: [rw * 0.6, 0.01, rd * 0.5], color: '#d4b896', material: 'carpet' as any, price: 9000 };
      case 'desk':     return { ...base, type: 'desk',    name: 'Study Desk',       position: [hw - 0.6, 0.4, -(hd * 0.5)],rotation: Math.PI/2, scale: [1.2, 0.75, 0.6], color: '#5c3d2e', material: 'wood', price: 15000 };
      case 'shelf':    return { ...base, type: 'tv_unit', name: 'Wall Shelf Unit',  position: [0, 1.0, -(hd - 0.15)],       rotation: 0,          scale: [rw * 0.5, 0.5, 0.25], color: '#7c6a58', material: 'wood', price: 7500 };
      default: return null;
    }
  };

  const commands: any[] = [];

  // ─── 1. FURNITURE ADD / REMOVE ────────────────────────────────────────────
  const aliases: Record<string, string> = {
    tv: 'tv', television: 'tv', telly: 'tv',
    sofa: 'sofa', couch: 'sofa', settee: 'sofa',
    ac: 'ac', 'air conditioner': 'ac', aircon: 'ac', 'air con': 'ac', 'a c': 'ac',
    bed: 'bed', cot: 'bed', mattress: 'bed',
    wardrobe: 'wardrobe', closet: 'wardrobe', cupboard: 'wardrobe', almirah: 'wardrobe',
    plant: 'plant', tree: 'plant', palm: 'plant', cactus: 'plant',
    table: 'table', 'coffee table': 'table', 'center table': 'table',
    chair: 'chair', stool: 'chair', armchair: 'chair',
    lamp: 'light', light: 'light', 'floor lamp': 'light',
    rug: 'rug', carpet: 'rug', mat: 'rug',
    desk: 'desk', study: 'desk', 'study table': 'desk',
    shelf: 'shelf', shelves: 'shelf', bookshelf: 'shelf',
  };

  const isRemoving = /\b(remove|delete|take out|get rid of|hide|no more)\b/.test(q);

  const addedItems: string[] = [];
  const removedItems: string[] = [];

  // Sort aliases by length descending to match multi-word first
  const sortedAliases = Object.keys(aliases).sort((a, b) => b.length - a.length);
  const matched = new Set<string>();

  for (const alias of sortedAliases) {
    const regex = new RegExp(`\\b${alias.replace(/ /g, '\\s+')}\\b`, 'i');
    if (regex.test(q) && !matched.has(aliases[alias])) {
      matched.add(aliases[alias]);
      const type = aliases[alias];
      if (isRemoving) {
        const existing = currentLayout.furniture.find(f => f.type === type || (type === 'tv' && f.type === 'tv_unit'));
        if (existing) {
          commands.push({ action: 'remove', targetId: existing.id });
          removedItems.push(type.toUpperCase());
        }
      } else {
        const item = makeFurniture(type);
        if (item) {
          commands.push({ action: 'add', item });
          addedItems.push(type.toUpperCase());
        }
      }
    }
  }

  if (addedItems.length > 0 || removedItems.length > 0) {
    const responses: string[] = [];
    if (addedItems.length > 0) responses.push(`Done! I've placed a **${addedItems.join(', ')}** in a position that makes sense for the room.`);
    if (removedItems.length > 0) responses.push(`Got it. I've removed the **${removedItems.join(', ')}** from your layout.`);
    return { message: responses.join(' '), commands };
  }

  // ─── WALL COLOR ───────────────────────────────────────────────────────────
  const isWallColor = /\b(colour|color|paint|wall|walls|room colour|room color)\b/.test(q);
  if (isWallColor) {
    const resolved = resolveColor(q);
    if (resolved) {
      return {
        message: `Great taste! I've painted the walls **${resolved.name}**. This shade creates a beautiful backdrop that highlights your furniture.`,
        commands: [{ action: 'update_color', targetId: 'wall', value: resolved.hex }]
      };
    } else {
      return {
        message: `I can paint the walls any color! Try:\n• "Paint walls midnight blue"\n• "Room colour sage green"\n• "Change to terracotta"\n\nJust tell me the color name!`,
        commands: []
      };
    }
  }

  // ─── FLOOR ────────────────────────────────────────────────────────────────
  if (/\b(floor|flooring|tile|tiles|marble|wood floor|wooden floor|vinyl|carpet)\b/.test(q)) {
    const isTile = /marble|tile|tiles|ceramic|porcelain/.test(q);
    const isWood = /wood|wooden|hardwood|timber|parquet|oak/.test(q);
    const type = isTile ? 'tile' : isWood ? 'wood' : 'carpet';
    const colorMap = { tile: '#e8e5df', wood: '#7c4a1e', carpet: '#b5a99a' };
    const nameMap = { tile: 'Polished White Marble Tile', wood: 'Rich Walnut Hardwood', carpet: 'Plush Warm Carpet' };
    return {
      message: `Done! I've updated the flooring to **${nameMap[type]}**. It pairs beautifully with the rest of your room.`,
      commands: [
        { action: 'update_floor', value: type },
        { action: 'update_color', targetId: 'floor', value: colorMap[type] }
      ]
    };
  }

  // ─── VASTU ────────────────────────────────────────────────────────────────
  if (/vastu|vastu-?friendly|feng shui|direction|orientation/.test(q)) {
    return {
      message: `Here's my **Vastu analysis**:\n\n✅ **Bed** — Face south or west for deep sleep.\n✅ **Wardrobe** — South-west corner for stability.\n✅ **TV** — South or east wall to avoid disturbance.\n✅ **AC** — West or north wall for optimal airflow.\n⚡ Keep the north-east corner clutter-free for prosperity.`,
      commands: []
    };
  }

  // ─── BUDGET / COST ────────────────────────────────────────────────────────
  if (/budget|cost|cheap|expensive|afford|price|how much|estimate|reduce/.test(q)) {
    const totalCost = currentLayout.furniture.reduce((s, f) => s + (f.price || 0), 0);
    const formatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totalCost);
    return {
      message: `Your current layout has an **estimated furniture cost of ${formatted}**.\n\n💡 To reduce:\n1. Use engineered plywood instead of solid wood (saves ~35%)\n2. Choose fabric sofa over leather\n3. Use vinyl flooring instead of marble`,
      commands: []
    };
  }

  // ─── ROOM SIZE ────────────────────────────────────────────────────────────
  if (/dimension|size|how big|area|square|sq ft|meter|room size|space/.test(q)) {
    const [rW, rH, rD] = currentLayout.roomDimensions || [6, 3, 6];
    const area = (rW * rD).toFixed(1);
    return {
      message: `Your room is **${rW}m × ${rD}m** (${area} sq.m = ${(parseFloat(area) * 10.76).toFixed(0)} sq ft) with **${rH}m** ceiling height.`,
      commands: []
    };
  }

  // ─── STYLE / THEME ───────────────────────────────────────────────────────
  if (/minimalist|japandi|scandinavian|industrial|modern|luxury|traditional|boho|bohemian|style|theme/.test(q)) {
    const style = q.includes('japandi') ? 'Japandi' : q.includes('scandinavian') ? 'Scandinavian' : q.includes('industrial') ? 'Industrial' : q.includes('luxury') ? 'Luxury' : q.includes('traditional') ? 'Traditional Indian' : q.includes('boho') ? 'Bohemian' : 'Modern';
    const styleColors: Record<string, { wall: string; floor: string }> = {
      Japandi: { wall: '#f0ede8', floor: '#6b4c36' },
      Scandinavian: { wall: '#fafaf8', floor: '#c8b89a' },
      Industrial: { wall: '#2d3748', floor: '#1a1a1a' },
      Luxury: { wall: '#1a1625', floor: '#5c3d2e' },
      'Traditional Indian': { wall: '#fef3c7', floor: '#7c4a1e' },
      Bohemian: { wall: '#f5e6d3', floor: '#8b5e3c' },
      Modern: { wall: '#f1f5f9', floor: '#374151' },
    };
    const colors = styleColors[style] || styleColors.Modern;
    return {
      message: `Applied **${style}** style! Walls and flooring updated to match the aesthetic.`,
      commands: [
        { action: 'update_color', targetId: 'wall', value: colors.wall },
        { action: 'update_color', targetId: 'floor', value: colors.floor },
      ]
    };
  }

  // ─── CLEAR ALL ───────────────────────────────────────────────────────────
  if (/clear|reset|start over|empty|remove all|clean/.test(q)) {
    return {
      message: `Done! I've cleared all furniture. The room is empty and ready for you to build your ideal layout.`,
      commands: currentLayout.furniture.map(f => ({ action: 'remove' as const, targetId: f.id }))
    };
  }

  // ─── HELLO ───────────────────────────────────────────────────────────────
  if (/^(hi|hello|hey|namaste|hola)\b/.test(q)) {
    return {
      message: `Hello! 👋 I'm your AI interior design assistant. I can:\n\n🛋️ Add/remove furniture — "add a sofa", "remove the bed"\n🎨 Change wall colors — "paint walls ocean blue"\n🪵 Update flooring — "change to marble tiles"\n💡 Check Vastu — "is this Vastu-friendly?"\n💰 Estimate costs — "what's the total budget?"\n\nWhat would you like to do?`,
      commands: []
    };
  }

  // ─── COLOR FALLBACK ──────────────────────────────────────────────────────
  const colorFallback = resolveColor(q);
  if (colorFallback) {
    return {
      message: `I've applied **${colorFallback.name}** to the walls. Let me know if you'd like it on the floor instead!`,
      commands: [{ action: 'update_color', targetId: 'wall', value: colorFallback.hex }]
    };
  }

  // ─── SMART FALLBACK ──────────────────────────────────────────────────────
  return {
    message: `I understood: *"${message}"*\n\nHere's what I can do:\n• **Add furniture** — "add a TV", "I need a sofa and AC"\n• **Change colors** — "paint walls midnight blue"\n• **Update flooring** — "change floor to marble"\n• **Style themes** — "make it Japandi style"\n• **Vastu check** — "is this room Vastu-friendly?"\n• **Cost estimate** — "what's the total budget?"\n\nTry being more specific and I'll get it done!`,
    commands: []
  };
}

// Pinterest Moodboard parser
export interface PinterestMoodboardResult {
  primaryColors: string[];
  secondaryColors: string[];
  parsedStyle: RoomStyle;
  furniturePreferences: string[];
  extractedTags: string[];
}

export function parsePinterestMoodboard(fileCount: number): PinterestMoodboardResult {
  return {
    primaryColors: ['#d6d3d1', '#f5f5f4', '#a8a29e'], // Stone grays and warm clays
    secondaryColors: ['#78716c', '#b45309'], // Leather, wood accents
    parsedStyle: 'Japandi',
    furniturePreferences: ['Low-profile seating', 'Natural timber frames', 'Boucle fabrics'],
    extractedTags: ['Minimalist Warmth', 'Earthy Tones', 'Wabi-Sabi Inspiration', 'Organic Contours']
  };
}

// Property Developer layouts
export interface DeveloperProjectResult {
  title: string;
  scale: string;
  totalCostEstimate: string;
  layouts: Array<{
    name: string;
    area: string;
    efficiencyRating: string;
    bhkRatio: string;
    unitsCount: number;
  }>;
}

export function generateDeveloperProperty(type: 'apartment' | 'villas' | 'township' | 'commercial'): DeveloperProjectResult {
  switch (type) {
    case 'villas':
      return {
        title: 'DreamSpace Luxury Villa Community Layout',
        scale: '15-Acre Premium Gated Residential Enclave',
        totalCostEstimate: '₹42 Crore - ₹55 Crore (Construction & Amenities)',
        layouts: [
          { name: 'Elite 4BHK Villa (Plot 40x60)', area: '3200 sq ft', efficiencyRating: '92%', bhkRatio: '4 BHK', unitsCount: 32 },
          { name: 'Royal 5BHK Mansion (Plot 60x80)', area: '5200 sq ft', efficiencyRating: '94%', bhkRatio: '5 BHK + Pool', unitsCount: 12 },
          { name: 'Clubhouse & Recreational Hub', area: '15000 sq ft', efficiencyRating: '88%', bhkRatio: 'Community Center', unitsCount: 1 }
        ]
      };
    case 'township':
      return {
        title: 'DreamSpace Integrated Township Masterplan',
        scale: '80-Acre Multi-Zone Mixed Use Urban Enclave',
        totalCostEstimate: '₹220 Crore - ₹280 Crore',
        layouts: [
          { name: 'Mid-Rise Apartment Block (12 Floors)', area: '140,000 sq ft', efficiencyRating: '82%', bhkRatio: '2 & 3 BHK', unitsCount: 8 },
          { name: 'Commercial Row Shops (Stilt + 2)', area: '32,000 sq ft', efficiencyRating: '89%', bhkRatio: 'Retail Shops', unitsCount: 24 },
          { name: 'Premium Row Townhouses', area: '2,200 sq ft each', efficiencyRating: '90%', bhkRatio: '3 BHK Triplex', unitsCount: 64 },
          { name: 'Green Park & Lake Front Development', area: '5 Acres', efficiencyRating: '100%', bhkRatio: 'Civic Spaces', unitsCount: 2 }
        ]
      };
    case 'commercial':
      return {
        title: 'DreamSpace Corporate Tech Park & Workspaces',
        scale: 'G+8 Corporate Office Building',
        totalCostEstimate: '₹85 Crore - ₹105 Crore',
        layouts: [
          { name: 'Co-Working & Flexible Desks Floor', area: '22,000 sq ft', efficiencyRating: '88%', bhkRatio: '450 Seating Capacity', unitsCount: 2 },
          { name: 'Executive Suite & Private Office Floor', area: '22,000 sq ft', efficiencyRating: '81%', bhkRatio: '30 Private Suites', unitsCount: 4 },
          { name: 'Double-Height Amenity & Food Court Stilt', area: '18,000 sq ft', efficiencyRating: '91%', bhkRatio: 'Cafes & Lounge', unitsCount: 1 }
        ]
      };
    case 'apartment':
    default:
      return {
        title: 'DreamSpace Smart Urban Apartment Complex',
        scale: '2-Acre Plot, Twin Towers (Stilt + 14 Floors)',
        totalCostEstimate: '₹28 Crore - ₹36 Crore (Civil & Core Shell)',
        layouts: [
          { name: 'Compact 2BHK Floorplan (Type A)', area: '980 sq ft', efficiencyRating: '84%', bhkRatio: '2 BHK', unitsCount: 56 },
          { name: 'Spacious 3BHK Floorplan (Type B)', area: '1450 sq ft', efficiencyRating: '87%', bhkRatio: '3 BHK', unitsCount: 56 },
          { name: 'Premium 4BHK Penthouse (Top Floor)', area: '2800 sq ft', efficiencyRating: '91%', bhkRatio: '4 BHK + Terrace', unitsCount: 8 }
        ]
      };
  }
}
