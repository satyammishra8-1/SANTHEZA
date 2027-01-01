import {Category} from '../models/Category.js';
import {College, type ICollege} from '../models/College.js';

const DEFAULT_CATEGORIES = [
  {
    slug: 'books-study',
    name: 'Books & Study Material',
    shortName: 'Books & Study',
    description: 'VTU textbooks, semester notes, reference guides, and exam prep.',
    sortOrder: 1,
  },
  {
    slug: 'engineering-equipment',
    name: 'Engineering Equipment',
    shortName: 'Engg. Gear',
    description: 'Scientific calculators, mini-drafters, lab coats, and drawing kits.',
    sortOrder: 2,
  },
  {
    slug: 'electronics-accessories',
    name: 'Electronics & Accessories',
    shortName: 'Electronics',
    description: 'Headphones, power banks, Arduino/ESP32 kits, and audio gear.',
    sortOrder: 3,
  },
  {
    slug: 'laptops-peripherals',
    name: 'Laptops & Peripherals',
    shortName: 'Laptops & Tech',
    description: 'Laptops, SSDs, mechanical keyboards, mice, and monitors.',
    sortOrder: 4,
  },
  {
    slug: 'hostel-furniture',
    name: 'Hostel & Room Essentials',
    shortName: 'Hostel Gear',
    description: 'Study lamps, chairs, kettles, mattresses, and room organizers.',
    sortOrder: 5,
  },
  {
    slug: 'cycles-accessories',
    name: 'Cycles & Commute',
    shortName: 'Cycles',
    description: 'Campus bicycles, locks, helmets, and commute accessories.',
    sortOrder: 6,
  },
  {
    slug: 'other-essentials',
    name: 'Other Campus Essentials',
    shortName: 'Other',
    description: 'Guitars, sports gear, backpacks, and everything else on campus.',
    sortOrder: 7,
  },
];

let cachedDefaultCollege: ICollege | null = null;

export async function getDefaultCollege(): Promise<ICollege> {
  if (cachedDefaultCollege) return cachedDefaultCollege;
  let college = await College.findOne({slug: 'gcem-bengaluru'});
  if (!college) {
    college = await College.create({
      slug: 'gcem-bengaluru',
      name: 'Gopalan College of Engineering and Management',
      shortName: 'GCEM',
      city: 'Bengaluru',
      campusLocation: 'Hoodi, Whitefield, Bengaluru',
      pickupPoints: [
        'Central Library Portico',
        'Canteen Lawn Seating',
        'CS Block Lobby',
        'Mechanical Block Entrance',
        'Main Campus Cycle Stand',
        'Boys Hostel Block A Gate',
        'Girls Hostel Block B Gate',
      ],
      active: true,
    });
  }
  cachedDefaultCollege = college;
  return college;
}

export async function ensureSystemBootstrap(): Promise<void> {
  await getDefaultCollege();
  const count = await Category.countDocuments();
  if (count === 0) {
    await Category.insertMany(
      DEFAULT_CATEGORIES.map((c) => ({...c, active: true}))
    );
  }
}
