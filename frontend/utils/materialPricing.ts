// Material pricing database for calculating savings from reusing materials
// All prices are estimates for new materials in Indian market

export interface MaterialPrice {
  name: string;
  unit: string;
  minPrice: number;
  maxPrice: number;
  avgPrice: number;
  category: string;
}

export const MATERIAL_PRICING: MaterialPrice[] = [
  // Construction Materials (Surplus)
  { name: 'Portland Cement', unit: 'kg', minPrice: 7, maxPrice: 12, avgPrice: 9.5, category: 'Cement' },
  { name: 'Blended Cement', unit: 'kg', minPrice: 7, maxPrice: 12, avgPrice: 9.5, category: 'Cement' },
  { name: 'Fly-Ash Cement', unit: 'kg', minPrice: 7, maxPrice: 12, avgPrice: 9.5, category: 'Cement' },
  { name: 'Ready-Mix Concrete', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Concrete' },
  { name: 'Concrete', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Concrete' },
  { name: 'Precast Concrete Block', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Concrete' },
  { name: 'Concrete Block', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Concrete' },
  { name: 'Recycled Reinforcing Steel', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Steel' },
  { name: 'Reinforcing Steel', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Steel' },
  { name: 'Steel', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Steel' },
  { name: 'Structural Steel', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Steel' },
  { name: 'Galvanized Steel', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Steel' },
  { name: 'Mild Steel', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Steel' },
  { name: 'Stainless Steel', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Steel' },
  { name: 'Cast Iron', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Metal' },
  { name: 'Wrought Iron', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Metal' },
  { name: 'Aluminum', unit: 'kg', minPrice: 100, maxPrice: 150, avgPrice: 125, category: 'Metal' },
  { name: 'Aluminum Composite Panel', unit: 'kg', minPrice: 100, maxPrice: 150, avgPrice: 125, category: 'Metal' },
  { name: 'Copper', unit: 'kg', minPrice: 800, maxPrice: 1500, avgPrice: 1150, category: 'Metal' },
  { name: 'Brass', unit: 'kg', minPrice: 400, maxPrice: 600, avgPrice: 500, category: 'Metal' },
  { name: 'Zinc', unit: 'kg', minPrice: 200, maxPrice: 300, avgPrice: 250, category: 'Metal' },
  { name: 'Lead', unit: 'kg', minPrice: 150, maxPrice: 250, avgPrice: 200, category: 'Metal' },
  { name: 'Timber', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Wood' },
  { name: 'Plywood', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Wood' },
  { name: 'MDF', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Wood' },
  { name: 'Hardwood', unit: 'kg', minPrice: 15, maxPrice: 30, avgPrice: 22.5, category: 'Wood' },
  { name: 'Softwood', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Wood' },
  { name: 'Engineered Wood', unit: 'kg', minPrice: 10, maxPrice: 20, avgPrice: 15, category: 'Wood' },
  { name: 'Particle Board', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Wood' },
  { name: 'OSB', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Wood' },
  { name: 'Laminated Timber', unit: 'kg', minPrice: 10, maxPrice: 20, avgPrice: 15, category: 'Wood' },
  { name: 'Bricks (Fired Clay)', unit: 'piece', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Bricks' },
  { name: 'Bricks (Fly Ash)', unit: 'piece', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Bricks' },
  { name: 'Concrete Bricks', unit: 'piece', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Bricks' },
  { name: 'AAC Blocks', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Blocks' },
  { name: 'Hollow Concrete Blocks', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Blocks' },
  { name: 'Stone', unit: 'kg', minPrice: 10, maxPrice: 30, avgPrice: 20, category: 'Stone' },
  { name: 'Granite', unit: 'kg', minPrice: 20, maxPrice: 50, avgPrice: 35, category: 'Stone' },
  { name: 'Marble', unit: 'kg', minPrice: 30, maxPrice: 100, avgPrice: 65, category: 'Stone' },
  { name: 'Sandstone', unit: 'kg', minPrice: 15, maxPrice: 40, avgPrice: 27.5, category: 'Stone' },
  { name: 'Limestone', unit: 'kg', minPrice: 10, maxPrice: 25, avgPrice: 17.5, category: 'Stone' },
  { name: 'Slate', unit: 'kg', minPrice: 15, maxPrice: 35, avgPrice: 25, category: 'Stone' },
  { name: 'Float Glass', unit: 'kg', minPrice: 40, maxPrice: 80, avgPrice: 60, category: 'Glass' },
  { name: 'Tempered Glass', unit: 'kg', minPrice: 40, maxPrice: 80, avgPrice: 60, category: 'Glass' },
  { name: 'Laminated Glass', unit: 'kg', minPrice: 40, maxPrice: 80, avgPrice: 60, category: 'Glass' },
  { name: 'Insulated Glass Unit', unit: 'kg', minPrice: 40, maxPrice: 80, avgPrice: 60, category: 'Glass' },
  { name: 'Glass Block', unit: 'kg', minPrice: 40, maxPrice: 80, avgPrice: 60, category: 'Glass' },
  { name: 'PVC', unit: 'kg', minPrice: 60, maxPrice: 120, avgPrice: 90, category: 'Plastic' },
  { name: 'HDPE', unit: 'kg', minPrice: 60, maxPrice: 120, avgPrice: 90, category: 'Plastic' },
  { name: 'LDPE', unit: 'kg', minPrice: 60, maxPrice: 120, avgPrice: 90, category: 'Plastic' },
  { name: 'PP', unit: 'kg', minPrice: 60, maxPrice: 120, avgPrice: 90, category: 'Plastic' },
  { name: 'Polycarbonate', unit: 'kg', minPrice: 150, maxPrice: 300, avgPrice: 225, category: 'Plastic' },
  { name: 'Acrylic', unit: 'kg', minPrice: 150, maxPrice: 300, avgPrice: 225, category: 'Plastic' },
  { name: 'FRP', unit: 'kg', minPrice: 100, maxPrice: 200, avgPrice: 150, category: 'Plastic' },
  { name: 'Fiberglass', unit: 'kg', minPrice: 100, maxPrice: 200, avgPrice: 150, category: 'Plastic' },
  
  // Furniture (Waste Items)
  { name: 'Wooden Dining Table', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Furniture' },
  { name: 'Bed Frame', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Furniture' },
  { name: 'Cabinet/Wardrobe', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Furniture' },
  { name: 'Office Desk', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Furniture' },
  { name: 'Bookshelf', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Furniture' },
  { name: 'Steel Chair', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Furniture' },
  { name: 'Aluminum Table', unit: 'kg', minPrice: 100, maxPrice: 150, avgPrice: 125, category: 'Furniture' },
  { name: 'Filing Cabinet', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Furniture' },
  { name: 'Sofa', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Furniture' },
  { name: 'Armchair', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Furniture' },
  { name: 'Office Chair', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Furniture' },
  { name: 'Garden Chair', unit: 'kg', minPrice: 5, maxPrice: 60, avgPrice: 32.5, category: 'Furniture' },
  { name: 'Stackable Stool', unit: 'kg', minPrice: 5, maxPrice: 60, avgPrice: 32.5, category: 'Furniture' },
  { name: 'Kids Chair', unit: 'kg', minPrice: 5, maxPrice: 60, avgPrice: 32.5, category: 'Furniture' },
  { name: 'Coffee Table (Glass Top)', unit: 'kg', minPrice: 5, maxPrice: 60, avgPrice: 32.5, category: 'Furniture' },
  { name: 'Display Cabinet (Glass)', unit: 'kg', minPrice: 5, maxPrice: 60, avgPrice: 32.5, category: 'Furniture' },
  
  // Plumbing Fixtures
  { name: 'Bathroom Sink', unit: 'piece', minPrice: 300, maxPrice: 1000, avgPrice: 650, category: 'Plumbing' },
  { name: 'Kitchen Sink', unit: 'piece', minPrice: 300, maxPrice: 1000, avgPrice: 650, category: 'Plumbing' },
  { name: 'Pedestal Sink', unit: 'piece', minPrice: 500, maxPrice: 2000, avgPrice: 1250, category: 'Plumbing' },
  { name: 'Standard Toilet', unit: 'piece', minPrice: 1000, maxPrice: 5000, avgPrice: 3000, category: 'Plumbing' },
  { name: 'Squat Pan', unit: 'piece', minPrice: 500, maxPrice: 2000, avgPrice: 1250, category: 'Plumbing' },
  { name: 'Bathroom Tap/Faucet', unit: 'piece', minPrice: 200, maxPrice: 1000, avgPrice: 600, category: 'Plumbing' },
  { name: 'Kitchen Tap', unit: 'piece', minPrice: 300, maxPrice: 1500, avgPrice: 900, category: 'Plumbing' },
  { name: 'Mixer Tap', unit: 'piece', minPrice: 800, maxPrice: 3000, avgPrice: 1900, category: 'Plumbing' },
  { name: 'Acrylic Shower Tray', unit: 'piece', minPrice: 1000, maxPrice: 5000, avgPrice: 3000, category: 'Plumbing' },
  { name: 'Fiberglass Shower Tray', unit: 'piece', minPrice: 1500, maxPrice: 6000, avgPrice: 3750, category: 'Plumbing' },
  { name: 'Ceramic Shower Tray', unit: 'piece', minPrice: 1000, maxPrice: 4000, avgPrice: 2500, category: 'Plumbing' },
  
  // Pipes
  { name: 'PVC Water Supply Pipe', unit: 'meter', minPrice: 50, maxPrice: 150, avgPrice: 100, category: 'Pipes' },
  { name: 'PVC Drainage Pipe', unit: 'meter', minPrice: 40, maxPrice: 120, avgPrice: 80, category: 'Pipes' },
  { name: 'Irrigation Pipe (HDPE)', unit: 'meter', minPrice: 60, maxPrice: 200, avgPrice: 130, category: 'Pipes' },
  { name: 'Underground Water Pipe (HDPE)', unit: 'meter', minPrice: 80, maxPrice: 250, avgPrice: 165, category: 'Pipes' },
  { name: 'Plumbing Copper Pipe', unit: 'kg', minPrice: 800, maxPrice: 1500, avgPrice: 1150, category: 'Pipes' },
  { name: 'Heating Copper Pipe', unit: 'kg', minPrice: 800, maxPrice: 1500, avgPrice: 1150, category: 'Pipes' },
  { name: 'Structural Steel Pipe', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Pipes' },
  { name: 'Scaffolding Pipe', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Pipes' },
  
  // Structural Components
  { name: 'Concrete Paving Block', unit: 'piece', minPrice: 40, maxPrice: 100, avgPrice: 70, category: 'Structural' },
  { name: 'Foundation Slab', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Structural' },
  { name: 'Wall Brick (Fired Clay)', unit: 'piece', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Structural' },
  { name: 'Floor Brick', unit: 'piece', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Structural' },
  { name: 'Reinforced Concrete Beam', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Structural' },
  { name: 'Concrete Column', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Structural' },
  { name: 'Concrete Slab', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Structural' },
  { name: 'Construction Beam (Timber)', unit: 'kg', minPrice: 5, maxPrice: 15, avgPrice: 10, category: 'Structural' },
  { name: 'Shuttering Planks', unit: 'kg', minPrice: 5, maxPrice: 10, avgPrice: 7.5, category: 'Structural' },
  { name: 'Clay Roof Tile', unit: 'piece', minPrice: 10, maxPrice: 50, avgPrice: 30, category: 'Structural' },
  { name: 'Concrete Roof Tile', unit: 'piece', minPrice: 20, maxPrice: 60, avgPrice: 40, category: 'Structural' },
  
  // Windows & Panels
  { name: 'Window Pane', unit: 'sqft', minPrice: 40, maxPrice: 80, avgPrice: 60, category: 'Windows' },
  { name: 'Glass Door', unit: 'piece', minPrice: 2000, maxPrice: 10000, avgPrice: 6000, category: 'Windows' },
  { name: 'Window Frame', unit: 'kg', minPrice: 5, maxPrice: 100, avgPrice: 52.5, category: 'Windows' },
  { name: 'Gypsum Board', unit: 'sqft', minPrice: 20, maxPrice: 60, avgPrice: 40, category: 'Panels' },
  { name: 'False Ceiling Panel', unit: 'sqft', minPrice: 25, maxPrice: 100, avgPrice: 62.5, category: 'Panels' },
  
  // Flooring & Tiles
  { name: 'Ceramic Floor Tile', unit: 'sqft', minPrice: 30, maxPrice: 150, avgPrice: 90, category: 'Flooring' },
  { name: 'Porcelain Wall Tile', unit: 'sqft', minPrice: 30, maxPrice: 150, avgPrice: 90, category: 'Flooring' },
  { name: 'Bathroom Tile', unit: 'sqft', minPrice: 30, maxPrice: 150, avgPrice: 90, category: 'Flooring' },
  { name: 'Oak Floor Plank', unit: 'sqft', minPrice: 250, maxPrice: 800, avgPrice: 525, category: 'Flooring' },
  { name: 'Teak Flooring', unit: 'sqft', minPrice: 300, maxPrice: 1000, avgPrice: 650, category: 'Flooring' },
  { name: 'Laminated Wood Plank', unit: 'sqft', minPrice: 80, maxPrice: 300, avgPrice: 190, category: 'Flooring' },
  { name: 'HDF Plank', unit: 'sqft', minPrice: 60, maxPrice: 200, avgPrice: 130, category: 'Flooring' },
  { name: 'Wall-to-Wall Carpet', unit: 'sqft', minPrice: 50, maxPrice: 300, avgPrice: 175, category: 'Flooring' },
  { name: 'Carpet Tile', unit: 'sqft', minPrice: 40, maxPrice: 200, avgPrice: 120, category: 'Flooring' },
  
  // Metal Components
  { name: 'Steel I-Beam', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Metal Components' },
  { name: 'Rebar Rod', unit: 'kg', minPrice: 60, maxPrice: 80, avgPrice: 70, category: 'Metal Components' },
  { name: 'Aluminum Façade Panel', unit: 'kg', minPrice: 100, maxPrice: 200, avgPrice: 150, category: 'Metal Components' },
  { name: 'Decorative Aluminum Sheet', unit: 'kg', minPrice: 100, maxPrice: 200, avgPrice: 150, category: 'Metal Components' },
  { name: 'Copper Electrical Wire', unit: 'kg', minPrice: 800, maxPrice: 1500, avgPrice: 1150, category: 'Wiring' },
  { name: 'Aluminum Power Cable', unit: 'kg', minPrice: 100, maxPrice: 300, avgPrice: 200, category: 'Wiring' },
  
  // Paint
  { name: 'Wall Paint Can', unit: 'liter', minPrice: 300, maxPrice: 1500, avgPrice: 900, category: 'Paint' },
  { name: 'Enamel Paint Can', unit: 'liter', minPrice: 400, maxPrice: 1800, avgPrice: 1100, category: 'Paint' },
  { name: 'Exterior Paint Can', unit: 'liter', minPrice: 400, maxPrice: 2000, avgPrice: 1200, category: 'Paint' },
  
  // Insulation
  { name: 'Wall Insulation (Mineral Wool)', unit: 'sqft', minPrice: 50, maxPrice: 200, avgPrice: 125, category: 'Insulation' },
  { name: 'Roof Insulation (Foam)', unit: 'sqft', minPrice: 60, maxPrice: 300, avgPrice: 180, category: 'Insulation' },
  
  // Other
  { name: 'Packaging Box', unit: 'piece', minPrice: 10, maxPrice: 100, avgPrice: 55, category: 'Packaging' },
  { name: 'Carton', unit: 'piece', minPrice: 5, maxPrice: 50, avgPrice: 27.5, category: 'Packaging' },
  { name: 'Beverage Bottle', unit: 'piece', minPrice: 10, maxPrice: 50, avgPrice: 30, category: 'Packaging' },
  { name: 'Food Jar', unit: 'piece', minPrice: 20, maxPrice: 200, avgPrice: 110, category: 'Packaging' },
];

// Get average price for a material (new purchase)
export function getNewMaterialPrice(materialName: string): number | null {
  const material = MATERIAL_PRICING.find(m => m.name === materialName);
  return material ? material.avgPrice : null;
}

// Get material pricing info
export function getMaterialPricing(materialName: string): MaterialPrice | null {
  return MATERIAL_PRICING.find(m => m.name === materialName) || null;
}

// Calculate cost if materials were purchased new
export function calculateNewMaterialCost(materialName: string, quantity: number): number {
  const price = getNewMaterialPrice(materialName);
  if (!price) {
    // Return a conservative estimate if material not found
    return quantity * 50; // Default ₹50 per unit
  }
  return price * quantity;
}

// Calculate savings by comparing new cost vs reused cost
export function calculateSavings(
  materialName: string,
  quantity: number,
  reusedPrice: number
): { 
  newCost: number;
  reusedCost: number;
  savings: number;
  savingsPercent: number;
} {
  const newCost = calculateNewMaterialCost(materialName, quantity);
  const reusedCost = reusedPrice * quantity;
  const savings = newCost - reusedCost;
  const savingsPercent = newCost > 0 ? (savings / newCost) * 100 : 0;
  
  return {
    newCost,
    reusedCost,
    savings,
    savingsPercent
  };
}
