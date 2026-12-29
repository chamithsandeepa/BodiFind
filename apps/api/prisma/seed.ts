import { PrismaClient, LocationType } from '@prisma/client';

const prisma = new PrismaClient();

const FACILITIES = [
  { name: 'Wi-Fi / Broadband', slug: 'wifi', icon: 'wifi', category: 'Connectivity', sortOrder: 1 },
  { name: 'Air Conditioning', slug: 'air-conditioning', icon: 'snowflake', category: 'Comfort', sortOrder: 2 },
  { name: 'Ceiling Fan', slug: 'fan', icon: 'fan', category: 'Comfort', sortOrder: 3 },
  { name: 'Attached Bathroom', slug: 'attached-bathroom', icon: 'bath', category: 'Bathroom', sortOrder: 4 },
  { name: 'Hot Water', slug: 'hot-water', icon: 'flame', category: 'Bathroom', sortOrder: 5 },
  { name: 'Separate Entrance', slug: 'separate-entrance', icon: 'door-open', category: 'Privacy', sortOrder: 6 },
  { name: 'Kitchen Access', slug: 'kitchen-access', icon: 'utensils', category: 'Meals', sortOrder: 7 },
  { name: 'Meals Available', slug: 'meals-available', icon: 'soup', category: 'Meals', sortOrder: 8 },
  { name: 'Study Table & Chair', slug: 'study-desk', icon: 'lamp-desk', category: 'Furniture', sortOrder: 9 },
  { name: 'Bed & Mattress', slug: 'bed-mattress', icon: 'bed-double', category: 'Furniture', sortOrder: 10 },
  { name: 'Wardrobe', slug: 'wardrobe', icon: 'box', category: 'Furniture', sortOrder: 11 },
  { name: 'Washing Machine', slug: 'washing-machine', icon: 'washing-machine', category: 'Laundry', sortOrder: 12 },
  { name: 'Clothes Drying Area', slug: 'drying-area', icon: 'sun', category: 'Laundry', sortOrder: 13 },
  { name: 'Refrigerator', slug: 'refrigerator', icon: 'refrigerator', category: 'Appliances', sortOrder: 14 },
  { name: 'CCTV Security', slug: 'cctv', icon: 'camera', category: 'Security', sortOrder: 15 },
  { name: '24/7 Gate Access', slug: 'gate-access', icon: 'key-round', category: 'Security', sortOrder: 16 },
  { name: 'Backup Power / Inverter', slug: 'backup-power', icon: 'zap', category: 'Utilities', sortOrder: 17 },
  { name: 'Solar Water / Power', slug: 'solar', icon: 'sun-medium', category: 'Utilities', sortOrder: 18 },
  { name: 'Bike Parking', slug: 'bike-parking', icon: 'bike', category: 'Parking', sortOrder: 19 },
  { name: 'Car Parking', slug: 'car-parking', icon: 'car', category: 'Parking', sortOrder: 20 },
  { name: 'Near Bus Route', slug: 'near-bus-route', icon: 'bus', category: 'Access', sortOrder: 21 },
  { name: 'Near Railway Station', slug: 'near-railway', icon: 'train-front', category: 'Access', sortOrder: 22 },
  { name: 'Near University', slug: 'near-university', icon: 'graduation-cap', category: 'Access', sortOrder: 23 },
];

interface CitySeed {
  name: string;
  slug: string;
  lat: number;
  lng: number;
  isPopular?: boolean;
}

interface DistrictSeed {
  name: string;
  slug: string;
  cities: CitySeed[];
}

interface ProvinceSeed {
  name: string;
  slug: string;
  districts: DistrictSeed[];
}

const SRI_LANKA_LOCATIONS: ProvinceSeed[] = [
  {
    name: 'Western Province',
    slug: 'western-province',
    districts: [
      {
        name: 'Colombo',
        slug: 'colombo-district',
        cities: [
          { name: 'Colombo', slug: 'colombo', lat: 6.9271, lng: 79.8612, isPopular: true },
          { name: 'Nugegoda', slug: 'nugegoda', lat: 6.8649, lng: 79.8997, isPopular: true },
          { name: 'Maharagama', slug: 'maharagama', lat: 6.848, lng: 79.9265, isPopular: true },
          { name: 'Malabe', slug: 'malabe', lat: 6.9061, lng: 79.9696, isPopular: true },
          { name: 'Moratuwa', slug: 'moratuwa', lat: 6.773, lng: 79.8816, isPopular: true },
          { name: 'Dehiwala', slug: 'dehiwala', lat: 6.8511, lng: 79.8659, isPopular: true },
          { name: 'Mount Lavinia', slug: 'mount-lavinia', lat: 6.8301, lng: 79.8647 },
          { name: 'Rajagiriya', slug: 'rajagiriya', lat: 6.9094, lng: 79.8955 },
          { name: 'Battaramulla', slug: 'battaramulla', lat: 6.8982, lng: 79.9182 },
          { name: 'Kaduwela', slug: 'kaduwela', lat: 6.9355, lng: 79.9841 },
          { name: 'Homagama', slug: 'homagama', lat: 6.844, lng: 80.0024 },
          { name: 'Kottawa', slug: 'kottawa', lat: 6.8412, lng: 79.9654 },
          { name: 'Piliyandala', slug: 'piliyandala', lat: 6.8018, lng: 79.9227 },
          { name: 'Borella', slug: 'borella', lat: 6.9147, lng: 79.8779 },
          { name: 'Kollupitiya', slug: 'kollupitiya', lat: 6.9062, lng: 79.8527 },
          { name: 'Bambalapitiya', slug: 'bambalapitiya', lat: 6.8935, lng: 79.8559 },
          { name: 'Wellawatte', slug: 'wellawatte', lat: 6.8741, lng: 79.8606 },
          { name: 'Ratmalana', slug: 'ratmalana', lat: 6.8206, lng: 79.8818 },
        ],
      },
      {
        name: 'Gampaha',
        slug: 'gampaha-district',
        cities: [
          { name: 'Kelaniya', slug: 'kelaniya', lat: 6.9553, lng: 79.922, isPopular: true },
          { name: 'Gampaha', slug: 'gampaha', lat: 7.0873, lng: 79.9994 },
          { name: 'Kiribathgoda', slug: 'kiribathgoda', lat: 6.9794, lng: 79.9277, isPopular: true },
          { name: 'Negombo', slug: 'negombo', lat: 7.2008, lng: 79.8737, isPopular: true },
          { name: 'Kadawatha', slug: 'kadawatha', lat: 7.0016, lng: 79.953 },
          { name: 'Wattala', slug: 'wattala', lat: 6.9892, lng: 79.8913 },
          { name: 'Katunayake', slug: 'katunayake', lat: 7.1695, lng: 79.8884 },
          { name: 'Ja-Ela', slug: 'ja-ela', lat: 7.0744, lng: 79.8913 },
          { name: 'Ragama', slug: 'ragama', lat: 7.0281, lng: 79.9219 },
        ],
      },
      {
        name: 'Kalutara',
        slug: 'kalutara-district',
        cities: [
          { name: 'Panadura', slug: 'panadura', lat: 6.7106, lng: 79.9074 },
          { name: 'Kalutara', slug: 'kalutara', lat: 6.5854, lng: 79.9607 },
          { name: 'Horana', slug: 'horana', lat: 6.7159, lng: 80.0626 },
        ],
      },
    ],
  },
  {
    name: 'Central Province',
    slug: 'central-province',
    districts: [
      {
        name: 'Kandy',
        slug: 'kandy-district',
        cities: [
          { name: 'Kandy', slug: 'kandy', lat: 7.2906, lng: 80.6337, isPopular: true },
          { name: 'Peradeniya', slug: 'peradeniya', lat: 7.2699, lng: 80.5938, isPopular: true },
          { name: 'Katugastota', slug: 'katugastota', lat: 7.319, lng: 80.625 },
        ],
      },
      {
        name: 'Matale',
        slug: 'matale-district',
        cities: [{ name: 'Matale', slug: 'matale', lat: 7.4675, lng: 80.6234 }],
      },
      {
        name: 'Nuwara Eliya',
        slug: 'nuwara-eliya-district',
        cities: [{ name: 'Nuwara Eliya', slug: 'nuwara-eliya', lat: 6.9497, lng: 80.7891 }],
      },
    ],
  },
  {
    name: 'Southern Province',
    slug: 'southern-province',
    districts: [
      {
        name: 'Galle',
        slug: 'galle-district',
        cities: [
          { name: 'Galle', slug: 'galle', lat: 6.0535, lng: 80.221, isPopular: true },
          { name: 'Karapitiya', slug: 'karapitiya', lat: 6.0681, lng: 80.2279 },
        ],
      },
      {
        name: 'Matara',
        slug: 'matara-district',
        cities: [{ name: 'Matara', slug: 'matara', lat: 5.9549, lng: 80.555, isPopular: true }],
      },
      {
        name: 'Hambantota',
        slug: 'hambantota-district',
        cities: [{ name: 'Hambantota', slug: 'hambantota', lat: 6.1241, lng: 81.1185 }],
      },
    ],
  },
  {
    name: 'North Western Province',
    slug: 'north-western-province',
    districts: [
      {
        name: 'Kurunegala',
        slug: 'kurunegala-district',
        cities: [
          { name: 'Kurunegala', slug: 'kurunegala', lat: 7.4863, lng: 80.3623, isPopular: true },
          { name: 'Kuliyapitiya', slug: 'kuliyapitiya', lat: 7.4688, lng: 80.0401 },
        ],
      },
      {
        name: 'Puttalam',
        slug: 'puttalam-district',
        cities: [
          { name: 'Chilaw', slug: 'chilaw', lat: 7.5758, lng: 79.7953 },
          { name: 'Puttalam', slug: 'puttalam', lat: 8.0408, lng: 79.8394 },
        ],
      },
    ],
  },
  {
    name: 'Northern Province',
    slug: 'northern-province',
    districts: [
      {
        name: 'Jaffna',
        slug: 'jaffna-district',
        cities: [{ name: 'Jaffna', slug: 'jaffna', lat: 9.6615, lng: 80.0255, isPopular: true }],
      },
      {
        name: 'Kilinochchi',
        slug: 'kilinochchi-district',
        cities: [{ name: 'Kilinochchi', slug: 'kilinochchi', lat: 9.3803, lng: 80.377 }],
      },
      {
        name: 'Mannar',
        slug: 'mannar-district',
        cities: [{ name: 'Mannar', slug: 'mannar', lat: 8.981, lng: 79.9044 }],
      },
      {
        name: 'Vavuniya',
        slug: 'vavuniya-district',
        cities: [{ name: 'Vavuniya', slug: 'vavuniya', lat: 8.7542, lng: 80.4982 }],
      },
      {
        name: 'Mullaitivu',
        slug: 'mullaitivu-district',
        cities: [{ name: 'Mullaitivu', slug: 'mullaitivu', lat: 9.2671, lng: 80.8142 }],
      },
    ],
  },
  {
    name: 'Eastern Province',
    slug: 'eastern-province',
    districts: [
      {
        name: 'Batticaloa',
        slug: 'batticaloa-district',
        cities: [{ name: 'Batticaloa', slug: 'batticaloa', lat: 7.731, lng: 81.6747 }],
      },
      {
        name: 'Ampara',
        slug: 'ampara-district',
        cities: [
          { name: 'Ampara', slug: 'ampara', lat: 7.2975, lng: 81.6747 },
          { name: 'Oluvil', slug: 'oluvil', lat: 7.2747, lng: 81.8492 },
        ],
      },
      {
        name: 'Trincomalee',
        slug: 'trincomalee-district',
        cities: [{ name: 'Trincomalee', slug: 'trincomalee', lat: 8.5874, lng: 81.2152 }],
      },
    ],
  },
  {
    name: 'North Central Province',
    slug: 'north-central-province',
    districts: [
      {
        name: 'Anuradhapura',
        slug: 'anuradhapura-district',
        cities: [
          { name: 'Anuradhapura', slug: 'anuradhapura', lat: 8.3114, lng: 80.4037 },
          { name: 'Mihintale', slug: 'mihintale', lat: 8.3506, lng: 80.5042 },
        ],
      },
      {
        name: 'Polonnaruwa',
        slug: 'polonnaruwa-district',
        cities: [{ name: 'Polonnaruwa', slug: 'polonnaruwa', lat: 7.9403, lng: 81.0188 }],
      },
    ],
  },
  {
    name: 'Uva Province',
    slug: 'uva-province',
    districts: [
      {
        name: 'Badulla',
        slug: 'badulla-district',
        cities: [
          { name: 'Badulla', slug: 'badulla', lat: 6.9934, lng: 81.055 },
          { name: 'Bandarawela', slug: 'bandarawela', lat: 6.8329, lng: 80.985 },
        ],
      },
      {
        name: 'Moneragala',
        slug: 'moneragala-district',
        cities: [{ name: 'Moneragala', slug: 'moneragala', lat: 6.8728, lng: 81.3507 }],
      },
    ],
  },
  {
    name: 'Sabaragamuwa Province',
    slug: 'sabaragamuwa-province',
    districts: [
      {
        name: 'Ratnapura',
        slug: 'ratnapura-district',
        cities: [
          { name: 'Ratnapura', slug: 'ratnapura', lat: 6.6828, lng: 80.3992 },
          { name: 'Belihuloya', slug: 'belihuloya', lat: 6.7097, lng: 80.7819 },
        ],
      },
      {
        name: 'Kegalle',
        slug: 'kegalle-district',
        cities: [{ name: 'Kegalle', slug: 'kegalle', lat: 7.2513, lng: 80.3464 }],
      },
    ],
  },
];

async function seedFacilities() {
  for (const facility of FACILITIES) {
    await prisma.facility.upsert({
      where: { slug: facility.slug },
      update: {
        name: facility.name,
        icon: facility.icon,
        category: facility.category,
        sortOrder: facility.sortOrder,
      },
      create: facility,
    });
  }
  console.log(`Seeded ${FACILITIES.length} facilities.`);
}

async function seedLocations() {
  let provinceCount = 0;
  let districtCount = 0;
  let cityCount = 0;

  for (const prov of SRI_LANKA_LOCATIONS) {
    const provinceRecord = await prisma.location.upsert({
      where: { slug: prov.slug },
      update: { name: prov.name, type: LocationType.PROVINCE },
      create: { name: prov.name, slug: prov.slug, type: LocationType.PROVINCE },
    });
    provinceCount++;

    for (const dist of prov.districts) {
      const districtRecord = await prisma.location.upsert({
        where: { slug: dist.slug },
        update: { name: dist.name, type: LocationType.DISTRICT, parentId: provinceRecord.id },
        create: {
          name: dist.name,
          slug: dist.slug,
          type: LocationType.DISTRICT,
          parentId: provinceRecord.id,
        },
      });
      districtCount++;

      for (const city of dist.cities) {
        const cityRecord = await prisma.location.upsert({
          where: { slug: city.slug },
          update: {
            name: city.name,
            type: LocationType.CITY,
            parentId: districtRecord.id,
            latitude: city.lat,
            longitude: city.lng,
            isPopular: Boolean(city.isPopular),
          },
          create: {
            name: city.name,
            slug: city.slug,
            type: LocationType.CITY,
            parentId: districtRecord.id,
            latitude: city.lat,
            longitude: city.lng,
            isPopular: Boolean(city.isPopular),
          },
        });
        await prisma.$executeRaw`
          UPDATE "locations"
          SET "center_point" = ST_SetSRID(ST_MakePoint(${city.lng}, ${city.lat}), 4326)::geography
          WHERE "id" = ${cityRecord.id}::uuid
        `;
        cityCount++;
      }
    }
  }
  console.log(
    `Seeded ${provinceCount} provinces, ${districtCount} districts, and ${cityCount} cities.`,
  );
}

async function main() {
  console.log('Starting BodiFind database seed...');
  await seedFacilities();
  await seedLocations();
  console.log(
    'Reference data seeding complete. Note: no fake production listings or hardcoded admin accounts were created.',
  );
  console.log('To create the initial admin account securely, run: pnpm db:admin');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
