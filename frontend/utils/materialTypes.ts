// Surplus Materials - Leftover construction materials
export const SURPLUS_MATERIALS = [
  'Portland Cement',
  'Blended Cement',
  'Fly-Ash Cement',
  'Ready-Mix Concrete',
  'Concrete',
  'Precast Concrete Block',
  'Concrete Block',
  'Recycled Reinforcing Steel',
  'Reinforcing Steel',
  'Steel',
  'Structural Steel',
  'Galvanized Steel',
  'Mild Steel',
  'Stainless Steel',
  'Cast Iron',
  'Wrought Iron',
  'Aluminum',
  'Aluminum Composite Panel',
  'Copper',
  'Brass',
  'Zinc',
  'Lead',
  'Timber',
  'Plywood',
  'MDF',
  'Hardwood',
  'Softwood',
  'Engineered Wood',
  'Particle Board',
  'OSB',
  'Laminated Timber',
  'Bricks (Fired Clay)',
  'Bricks (Fly Ash)',
  'Concrete Bricks',
  'AAC Blocks',
  'Hollow Concrete Blocks',
  'Stone',
  'Granite',
  'Marble',
  'Sandstone',
  'Limestone',
  'Slate',
  'Float Glass',
  'Tempered Glass',
  'Laminated Glass',
  'Insulated Glass Unit',
  'Glass Block',
  'PVC',
  'HDPE',
  'LDPE',
  'PP',
  'Polycarbonate',
  'Acrylic',
  'FRP',
  'Fiberglass',
  'Mineral Wool',
  'Rock Wool',
  'Glass Wool',
  'EPS',
  'XPS',
  'Polyurethane Foam',
  'Cellulose Insulation',
  'Acrylic Paint',
  'Enamel Paint',
  'Emulsion Paint',
  'Oil-Based Paint',
  'Varnish',
  'Stain',
  'Primer',
  'Other'
];

// Waste Materials - Discarded items with component materials (furniture, fixtures, etc.)
export interface WasteItem {
  category: string;
  items: {
    name: string;
    description: string;
    componentMaterials: string[];
  }[];
}

export const WASTE_ITEMS: WasteItem[] = [
  {
    category: 'Furniture',
    items: [
      {
        name: 'Wooden Dining Table',
        description: 'Solid wood dining table',
        componentMaterials: ['Timber', 'Wood Varnish', 'Metal Screws']
      },
      {
        name: 'Bed Frame',
        description: 'Wooden or metal bed frame',
        componentMaterials: ['Timber/Plywood', 'MDF', 'Metal Bolts', 'Wood Veneer']
      },
      {
        name: 'Cabinet/Wardrobe',
        description: 'Storage furniture',
        componentMaterials: ['Plywood', 'MDF', 'Timber', 'Wood Veneer', 'Metal Hinges']
      },
      {
        name: 'Office Desk',
        description: 'Wooden or laminate office desk',
        componentMaterials: ['MDF', 'Laminate', 'Timber Frame', 'Metal Hardware']
      },
      {
        name: 'Bookshelf',
        description: 'Wooden bookshelf or display unit',
        componentMaterials: ['Plywood', 'MDF', 'Timber', 'Wood Chips']
      },
      {
        name: 'Steel Chair',
        description: 'Metal frame chair',
        componentMaterials: ['Steel', 'Aluminum', 'Metal Bolts', 'Screws']
      },
      {
        name: 'Aluminum Table',
        description: 'Lightweight aluminum table',
        componentMaterials: ['Aluminum', 'Metal Fasteners']
      },
      {
        name: 'Filing Cabinet',
        description: 'Metal filing cabinet',
        componentMaterials: ['Steel', 'Aluminum', 'Metal Screws']
      },
      {
        name: 'Sofa',
        description: 'Upholstered sofa',
        componentMaterials: ['Foam', 'Fabric/Leather', 'Metal Springs', 'Timber Frame']
      },
      {
        name: 'Armchair',
        description: 'Upholstered armchair',
        componentMaterials: ['Foam', 'Fabric', 'Timber Frame', 'Metal Springs']
      },
      {
        name: 'Office Chair',
        description: 'Swivel office chair',
        componentMaterials: ['Foam Padding', 'Fabric', 'Steel Frame', 'Plastic Base']
      },
      {
        name: 'Garden Chair',
        description: 'Plastic outdoor chair',
        componentMaterials: ['HDPE', 'PP Plastics']
      },
      {
        name: 'Stackable Stool',
        description: 'Plastic stackable stool',
        componentMaterials: ['HDPE', 'PP Plastics']
      },
      {
        name: 'Kids Chair',
        description: 'Small plastic chair for children',
        componentMaterials: ['HDPE', 'PP Plastics']
      },
      {
        name: 'Coffee Table (Glass Top)',
        description: 'Table with glass top',
        componentMaterials: ['Float Glass', 'Tempered Glass', 'Timber/Metal Frame']
      },
      {
        name: 'Display Cabinet (Glass)',
        description: 'Display cabinet with glass panels',
        componentMaterials: ['Float Glass', 'Timber/MDF Frame', 'Metal Hinges']
      }
    ]
  },
  {
    category: 'Plumbing Fixtures',
    items: [
      {
        name: 'Bathroom Sink',
        description: 'Ceramic wash basin',
        componentMaterials: ['Ceramic', 'Porcelain']
      },
      {
        name: 'Kitchen Sink',
        description: 'Stainless steel or ceramic sink',
        componentMaterials: ['Stainless Steel', 'Ceramic', 'Aluminum']
      },
      {
        name: 'Pedestal Sink',
        description: 'Freestanding wash basin',
        componentMaterials: ['Ceramic', 'Porcelain']
      },
      {
        name: 'Standard Toilet',
        description: 'Ceramic toilet bowl',
        componentMaterials: ['Ceramic', 'Porcelain', 'Metal Flush Mechanism']
      },
      {
        name: 'Squat Pan',
        description: 'Floor-mounted toilet',
        componentMaterials: ['Ceramic', 'Porcelain']
      },
      {
        name: 'Bathroom Tap/Faucet',
        description: 'Water faucet',
        componentMaterials: ['Brass', 'Stainless Steel', 'Copper', 'Plastic Handles']
      },
      {
        name: 'Kitchen Tap',
        description: 'Kitchen faucet',
        componentMaterials: ['Brass', 'Stainless Steel', 'Copper', 'Plastic Parts']
      },
      {
        name: 'Mixer Tap',
        description: 'Hot/cold water mixer',
        componentMaterials: ['Brass', 'Stainless Steel', 'Plastic Components']
      },
      {
        name: 'Acrylic Shower Tray',
        description: 'Shower base',
        componentMaterials: ['Acrylic', 'Fiberglass']
      },
      {
        name: 'Fiberglass Shower Tray',
        description: 'Fiberglass shower base',
        componentMaterials: ['Fiberglass', 'Acrylic']
      },
      {
        name: 'Ceramic Shower Tray',
        description: 'Ceramic shower base',
        componentMaterials: ['Ceramic', 'Porcelain']
      }
    ]
  },
  {
    category: 'Pipes & Plumbing',
    items: [
      {
        name: 'PVC Water Supply Pipe',
        description: 'PVC plumbing pipe',
        componentMaterials: ['PVC']
      },
      {
        name: 'PVC Drainage Pipe',
        description: 'PVC drainage pipe',
        componentMaterials: ['PVC']
      },
      {
        name: 'Irrigation Pipe (HDPE)',
        description: 'HDPE irrigation pipe',
        componentMaterials: ['HDPE']
      },
      {
        name: 'Underground Water Pipe (HDPE)',
        description: 'HDPE water pipe',
        componentMaterials: ['HDPE']
      },
      {
        name: 'Plumbing Copper Pipe',
        description: 'Copper water pipe',
        componentMaterials: ['Copper']
      },
      {
        name: 'Heating Copper Pipe',
        description: 'Copper heating pipe',
        componentMaterials: ['Copper']
      },
      {
        name: 'Structural Steel Pipe',
        description: 'Steel structural pipe',
        componentMaterials: ['Steel']
      },
      {
        name: 'Scaffolding Pipe',
        description: 'Steel scaffolding pipe',
        componentMaterials: ['Steel', 'Galvanized Steel']
      }
    ]
  },
  {
    category: 'Structural Components',
    items: [
      {
        name: 'Concrete Paving Block',
        description: 'Precast concrete block',
        componentMaterials: ['Crushed Concrete', 'Aggregate']
      },
      {
        name: 'Foundation Slab',
        description: 'Concrete foundation',
        componentMaterials: ['Crushed Concrete', 'Aggregate']
      },
      {
        name: 'Wall Brick (Fired Clay)',
        description: 'Clay building brick',
        componentMaterials: ['Whole Bricks', 'Crushed Bricks']
      },
      {
        name: 'Floor Brick',
        description: 'Clay floor brick',
        componentMaterials: ['Whole Bricks', 'Crushed Bricks']
      },
      {
        name: 'Reinforced Concrete Beam',
        description: 'Concrete beam with rebar',
        componentMaterials: ['Steel Rebar', 'Crushed Concrete']
      },
      {
        name: 'Concrete Column',
        description: 'Structural concrete column',
        componentMaterials: ['Steel Rebar', 'Crushed Concrete']
      },
      {
        name: 'Concrete Slab',
        description: 'Concrete floor/roof slab',
        componentMaterials: ['Steel Rebar', 'Crushed Concrete']
      },
      {
        name: 'Construction Beam (Timber)',
        description: 'Wooden structural beam',
        componentMaterials: ['Reusable Wood', 'Timber', 'Wood Chips']
      },
      {
        name: 'Shuttering Planks',
        description: 'Formwork timber',
        componentMaterials: ['Reusable Wood', 'Wood Chips', 'Mulch']
      },
      {
        name: 'Clay Roof Tile',
        description: 'Traditional roof tile',
        componentMaterials: ['Reusable Tiles', 'Crushed Tiles']
      },
      {
        name: 'Concrete Roof Tile',
        description: 'Concrete roofing tile',
        componentMaterials: ['Reusable Tiles', 'Crushed Tiles']
      }
    ]
  },
  {
    category: 'Windows & Panels',
    items: [
      {
        name: 'Window Pane',
        description: 'Glass window',
        componentMaterials: ['Float Glass', 'Tempered Glass']
      },
      {
        name: 'Glass Door',
        description: 'Glass panel door',
        componentMaterials: ['Float Glass', 'Tempered Glass', 'Metal Frame']
      },
      {
        name: 'Window Frame',
        description: 'Wooden or aluminum window frame',
        componentMaterials: ['Timber', 'Aluminum', 'PVC']
      },
      {
        name: 'Gypsum Board',
        description: 'Drywall panel',
        componentMaterials: ['Gypsum', 'Metal Screws']
      },
      {
        name: 'False Ceiling Panel',
        description: 'Ceiling drywall',
        componentMaterials: ['Gypsum', 'Metal Fasteners']
      }
    ]
  },
  {
    category: 'Flooring & Tiles',
    items: [
      {
        name: 'Ceramic Floor Tile',
        description: 'Ceramic flooring tile',
        componentMaterials: ['Whole Tiles', 'Crushed Ceramic Tiles']
      },
      {
        name: 'Porcelain Wall Tile',
        description: 'Porcelain wall tile',
        componentMaterials: ['Whole Tiles', 'Crushed Tiles']
      },
      {
        name: 'Bathroom Tile',
        description: 'Ceramic/porcelain bathroom tile',
        componentMaterials: ['Whole Tiles', 'Crushed Tiles']
      },
      {
        name: 'Oak Floor Plank',
        description: 'Hardwood flooring',
        componentMaterials: ['Timber Planks', 'Wood Chips', 'Wood Veneer']
      },
      {
        name: 'Teak Flooring',
        description: 'Teak hardwood floor',
        componentMaterials: ['Timber Planks', 'Wood Chips']
      },
      {
        name: 'Laminated Wood Plank',
        description: 'Laminate flooring',
        componentMaterials: ['MDF', 'HDF', 'Plastic Wear Layer']
      },
      {
        name: 'HDF Plank',
        description: 'High-density fiberboard flooring',
        componentMaterials: ['HDF', 'MDF', 'Wood Composite']
      },
      {
        name: 'Wall-to-Wall Carpet',
        description: 'Fitted carpet',
        componentMaterials: ['Polypropylene Fibers', 'Nylon Fibers', 'Foam Padding']
      },
      {
        name: 'Carpet Tile',
        description: 'Modular carpet tile',
        componentMaterials: ['Polypropylene', 'Nylon', 'Foam']
      }
    ]
  },
  {
    category: 'Metal Components',
    items: [
      {
        name: 'Steel I-Beam',
        description: 'Structural steel beam',
        componentMaterials: ['Steel']
      },
      {
        name: 'Rebar Rod',
        description: 'Reinforcing steel rod',
        componentMaterials: ['Steel']
      },
      {
        name: 'Aluminum Façade Panel',
        description: 'Exterior cladding',
        componentMaterials: ['Aluminum Sheets']
      },
      {
        name: 'Decorative Aluminum Sheet',
        description: 'Aluminum decorative panel',
        componentMaterials: ['Aluminum Sheets']
      },
      {
        name: 'Copper Electrical Wire',
        description: 'Electrical wiring',
        componentMaterials: ['Copper', 'Plastic Insulation']
      },
      {
        name: 'Aluminum Power Cable',
        description: 'Electrical cable',
        componentMaterials: ['Aluminum', 'Plastic Insulation']
      }
    ]
  },
  {
    category: 'Paint & Coatings',
    items: [
      {
        name: 'Wall Paint Can',
        description: 'Interior wall paint',
        componentMaterials: ['Metal Can', 'Leftover Paint']
      },
      {
        name: 'Enamel Paint Can',
        description: 'Enamel coating paint',
        componentMaterials: ['Metal Can', 'Leftover Paint']
      },
      {
        name: 'Exterior Paint Can',
        description: 'Outdoor paint',
        componentMaterials: ['Metal Can', 'Leftover Paint']
      }
    ]
  },
  {
    category: 'Insulation & Other',
    items: [
      {
        name: 'Wall Insulation (Mineral Wool)',
        description: 'Thermal insulation',
        componentMaterials: ['Mineral Wool', 'Reusable Insulation']
      },
      {
        name: 'Roof Insulation (Foam)',
        description: 'Foam insulation board',
        componentMaterials: ['Polyurethane Foam', 'EPS']
      },
      {
        name: 'Packaging Box',
        description: 'Cardboard packaging',
        componentMaterials: ['Cardboard', 'Paper']
      },
      {
        name: 'Carton',
        description: 'Cardboard carton',
        componentMaterials: ['Cardboard', 'Paper']
      },
      {
        name: 'Beverage Bottle',
        description: 'Glass bottle',
        componentMaterials: ['Float Glass', 'Recycled Glass']
      },
      {
        name: 'Food Jar',
        description: 'Glass food container',
        componentMaterials: ['Float Glass', 'Recycled Glass']
      }
    ]
  }
];

// Get all waste item names for dropdown
export function getAllWasteItemNames(): string[] {
  const names: string[] = [];
  WASTE_ITEMS.forEach(category => {
    category.items.forEach(item => {
      names.push(item.name);
    });
  });
  return names.sort();
}

// Get component materials for a waste item
export function getComponentMaterials(itemName: string): string[] {
  for (const category of WASTE_ITEMS) {
    const item = category.items.find(i => i.name === itemName);
    if (item) {
      return item.componentMaterials;
    }
  }
  return [];
}

// Get category for a waste item
export function getWasteItemCategory(itemName: string): string {
  for (const category of WASTE_ITEMS) {
    const item = category.items.find(i => i.name === itemName);
    if (item) {
      return category.category;
    }
  }
  return '';
}
