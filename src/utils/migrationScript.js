// src/utils/migrationScript.js
import { migrateProducts, addCategory } from '../services/adminService';

// Mock products to migrate (without images as requested)
const MOCK_PRODUCTS = [
  {
    name: 'Elegant Gold Necklace',
    description: 'A timeless gold-plated necklace for any occasion.',
    price: 12500,
    material: 'gold',
    category: 'necklaces',
    is_in_stock: true,
    average_rating: 4.6,
    review_count: 18,
    featured: true,
    created_at: '2025-08-10T10:00:00Z',
  },
  {
    name: 'Silver Charm Bracelet',
    description: 'Sterling silver bracelet with delicate charms.',
    price: 5500,
    material: 'silver',
    category: 'bracelets',
    is_in_stock: true,
    average_rating: 4.3,
    review_count: 9,
    featured: true,
    created_at: '2025-08-08T10:00:00Z',
  },
  {
    name: 'Pearl Pendant Necklace',
    description: 'Classic pearl pendant with gold accents.',
    price: 9800,
    material: 'gold',
    category: 'necklaces',
    is_in_stock: true,
    average_rating: 4.8,
    review_count: 22,
    featured: false,
    created_at: '2025-08-05T10:00:00Z',
  },
  {
    name: 'Classic Solitaire Ring',
    description: 'Elegant solitaire ring with a brilliant stone.',
    price: 22000,
    material: 'gold',
    category: 'rings',
    is_in_stock: true,
    average_rating: 4.7,
    review_count: 31,
    featured: false,
    created_at: '2025-08-03T10:00:00Z',
  },
  {
    name: 'Birthstone Pendant - January',
    description: 'Beautiful January birthstone pendant necklace.',
    price: 7500,
    material: 'gold',
    category: 'necklaces',
    is_in_stock: true,
    average_rating: 4.5,
    review_count: 14,
    featured: true,
    created_at: '2025-08-01T10:00:00Z',
  },
  {
    name: 'Beaded Anklet',
    description: 'Lightweight anklet made with premium beads.',
    price: 2500,
    material: 'beads',
    category: 'anklets',
    is_in_stock: true,
    average_rating: 4.1,
    review_count: 6,
    featured: false,
    created_at: '2025-07-30T10:00:00Z',
  },
  {
    name: 'Luxury Gift Box',
    description: 'Premium box to present and store your jewelry.',
    price: 1200,
    material: 'mixed',
    category: 'accessories',
    is_in_stock: true,
    average_rating: 4.0,
    review_count: 5,
    featured: false,
    created_at: '2025-07-28T10:00:00Z',
  },
  {
    name: 'Sterling Silver Anklet',
    description: '92.5 sterling silver anklet with fine motifs.',
    price: 4000,
    material: 'silver',
    category: 'anklets',
    is_in_stock: true,
    average_rating: 4.2,
    review_count: 11,
    featured: false,
    created_at: '2025-07-25T10:00:00Z',
  },
];

// Default categories to create
const DEFAULT_CATEGORIES = [
  { name: 'necklaces', description: 'Beautiful necklaces for every occasion' },
  { name: 'bracelets', description: 'Elegant bracelets and bangles' },
  { name: 'anklets', description: 'Delicate anklets for a touch of elegance' },
  { name: 'rings', description: 'Stunning rings for special moments' },
  { name: 'accessories', description: 'Jewelry accessories and gift items' },
];

export const runMigration = async () => {
  try {
    console.log('Starting migration...');
    
    // First, create default categories
    console.log('Creating default categories...');
    for (const category of DEFAULT_CATEGORIES) {
      try {
        await addCategory(category);
        console.log(`Created category: ${category.name}`);
      } catch (error) {
        console.log(`Category ${category.name} might already exist, skipping...`);
      }
    }
    
    // Then migrate products
    console.log('Migrating products...');
    await migrateProducts(MOCK_PRODUCTS);
    console.log('Migration completed successfully!');
    
    return { success: true, message: 'Migration completed successfully' };
  } catch (error) {
    console.error('Migration failed:', error);
    return { success: false, message: error.message };
  }
};
