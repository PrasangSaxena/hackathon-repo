// Mapping of project types to relevant construction materials
// This is used to filter materials based on the selected use case

export const PROJECT_MATERIAL_MAPPING: Record<string, string[]> = {
  'House Construction': [
    // Cement types
    'Portland Cement',
    'Blended Cement',
    'Fly-Ash Cement',
    // Concrete
    'Ready-Mix Concrete',
    'Concrete',
    'Precast Concrete Block',
    'Concrete Block',
    // Bricks
    'Bricks (Fired Clay)',
    'Bricks (Fly Ash)',
    'Concrete Bricks',
    'AAC Blocks',
    'Hollow Concrete Blocks',
    // Steel/Rebar
    'Recycled Reinforcing Steel',
    'Reinforcing Steel',
    'Steel',
    'Structural Steel',
    'Mild Steel',
    // Wood
    'Timber',
    'Plywood',
    'MDF',
    'Hardwood',
    'Softwood',
    'Engineered Wood',
    'Particle Board',
    'OSB',
    'Laminated Timber',
    // Tiles
    'Float Glass',
    'Tempered Glass',
    'Laminated Glass',
    // Paint
    'Acrylic Paint',
    'Enamel Paint',
    'Emulsion Paint',
    'Oil-Based Paint',
    'Varnish',
    'Primer',
    // Sand (included as aggregate in concrete)
    'Sandstone',
    // Plumbing & Electrical (component materials)
    'PVC',
    'HDPE',
    'Copper',
    'Brass',
    // Insulation
    'Mineral Wool',
    'Rock Wool',
    'Glass Wool',
    'EPS',
    'XPS',
    'Polyurethane Foam',
  ],
  
  'Road Construction': [
    // Asphalt & Bitumen - not in current waste materials, so we'll use related items
    'Concrete',
    'Ready-Mix Concrete',
    // Gravel & Stone
    'Crushed Stone',
    'Stone',
    'Granite',
    'Sandstone',
    'Limestone',
    // Sand
    'Sandstone',
    // Concrete
    'Concrete Block',
    'Precast Concrete Block',
    // Steel mesh
    'Steel',
    'Structural Steel',
    'Galvanized Steel',
    'Reinforcing Steel',
    'Recycled Reinforcing Steel',
    // Paint (road marking)
    'Acrylic Paint',
    'Enamel Paint',
    'Oil-Based Paint',
  ],
  
  'Construction Site': [
    // Scaffolding
    'Steel',
    'Structural Steel',
    'Galvanized Steel',
    // Steel pipes
    'Cast Iron',
    'Wrought Iron',
    'Mild Steel',
    // Plywood sheets
    'Plywood',
    'OSB',
    'MDF',
    'Particle Board',
    // Barriers
    'Timber',
    'Steel',
    'PVC',
    // Note: Safety equipment like helmets, gloves not typically in waste materials
  ],
  
  'Renovation Project': [
    // Paint
    'Acrylic Paint',
    'Enamel Paint',
    'Emulsion Paint',
    'Oil-Based Paint',
    'Varnish',
    'Stain',
    'Primer',
    // Plaster (not in waste materials)
    // Tiles
    'Float Glass',
    'Tempered Glass',
    'Laminated Glass',
    // Wood
    'Timber',
    'Plywood',
    'MDF',
    'Hardwood',
    'Softwood',
    'Engineered Wood',
    // Glass
    'Float Glass',
    'Tempered Glass',
    'Laminated Glass',
    'Insulated Glass Unit',
    'Glass Block',
    // Insulation materials
    'Mineral Wool',
    'Rock Wool',
    'Glass Wool',
    'EPS',
    'XPS',
    'Polyurethane Foam',
    'Cellulose Insulation',
    // Wiring
    'Copper',
    'Aluminum',
    // Plumbing pipes
    'PVC',
    'HDPE',
    'Copper',
    'Steel',
  ],
  
  'Infrastructure Development': [
    // Steel
    'Steel',
    'Structural Steel',
    'Galvanized Steel',
    'Mild Steel',
    'Stainless Steel',
    'Recycled Reinforcing Steel',
    'Reinforcing Steel',
    'Cast Iron',
    'Wrought Iron',
    // Concrete
    'Concrete',
    'Ready-Mix Concrete',
    'Concrete Block',
    'Precast Concrete Block',
    // Asphalt (not in waste materials)
    // Sand
    'Sandstone',
    // Gravel
    'Stone',
    'Granite',
    'Limestone',
    'Crushed Stone',
    // Rebar
    'Reinforcing Steel',
    'Recycled Reinforcing Steel',
    // Pipes
    'PVC',
    'HDPE',
    'Steel',
    'Copper',
    // Cables
    'Copper',
    'Aluminum',
  ],
  
  'Landscaping': [
    // Soil (not in waste materials)
    // Gravel
    'Stone',
    'Granite',
    'Sandstone',
    'Limestone',
    'Slate',
    // Stones
    'Stone',
    'Granite',
    'Marble',
    'Sandstone',
    'Limestone',
    'Slate',
    // Bricks
    'Bricks (Fired Clay)',
    'Bricks (Fly Ash)',
    'Concrete Bricks',
    // Wood
    'Timber',
    'Plywood',
    'Hardwood',
    'Softwood',
    // Mulch (wood chips from surplus items)
    // Irrigation pipes
    'PVC',
    'HDPE',
  ],
  
  'Other': [
    // General construction tools, adhesives, fasteners, paint, protective gear
    // Include most materials as "Other" is a catch-all
    'Steel',
    'Aluminum',
    'Copper',
    'Brass',
    'Timber',
    'Plywood',
    'Acrylic Paint',
    'Enamel Paint',
    'Emulsion Paint',
    'Oil-Based Paint',
    'Varnish',
    'Primer',
    'PVC',
    'HDPE',
  ],
};

/**
 * Check if a material or surplus item is relevant for a given project type
 * @param projectType - The selected project/use case type
 * @param wasteType - The waste material type (e.g., 'Steel', 'Concrete')
 * @param componentMaterials - Array of component materials for surplus items
 * @returns true if the material is relevant for the project type
 */
export function isMaterialRelevantForProject(
  projectType: string,
  wasteType: string,
  componentMaterials?: string[]
): boolean {
  if (!projectType) return true; // No filter applied
  
  const relevantMaterials = PROJECT_MATERIAL_MAPPING[projectType] || [];
  
  // Check if the waste type itself matches
  const directMatch = relevantMaterials.some(material => 
    wasteType.toLowerCase().includes(material.toLowerCase()) ||
    material.toLowerCase().includes(wasteType.toLowerCase())
  );
  
  if (directMatch) return true;
  
  // For surplus items, check if any component materials match
  if (componentMaterials && componentMaterials.length > 0) {
    return componentMaterials.some(component => 
      relevantMaterials.some(material => 
        component.toLowerCase().includes(material.toLowerCase()) ||
        material.toLowerCase().includes(component.toLowerCase())
      )
    );
  }
  
  return false;
}
