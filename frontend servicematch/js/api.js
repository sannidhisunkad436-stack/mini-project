/* ============================================================
  ServiceMatch – Backend REST API Client
  File: js/api.js
   ============================================================ */

'use strict';

/* ----------------------------------------------------------
  SECTION 1: CONFIGURATION
  Set DEMO_MODE = false when your Spring Boot + PostgreSQL
  backend is running on http://localhost:8080.
   ---------------------------------------------------------- */
const DEMO_MODE = false;
const API_BASE_URL = 'http://localhost:8080/api';

/* ----------------------------------------------------------
  SECTION 1B: LOCAL DEMO STORE (Active only when DEMO_MODE = true)
   ---------------------------------------------------------- */
const DEMO_STORAGE_KEY = 'sm_demo_db_v8';

function createInitialDemoDb() {
  return {
    users: [
      { id: 1, name: 'Admin User', email: 'admin@servicematch.com', phone: '9876543210', password: 'admin123', role: 'admin' },
      { id: 101, name: 'Priya Sharma', email: 'priya@example.com', phone: '9876500001', password: 'password123', role: 'customer' },
      { id: 102, name: 'Aarav Mehta', email: 'aarav@example.com', phone: '9876500011', password: 'password123', role: 'customer' },
      { id: 103, name: 'Neha Kulkarni', email: 'neha@example.com', phone: '9876500012', password: 'password123', role: 'customer' },
      { id: 104, name: 'Rohan Verma', email: 'rohan@example.com', phone: '9876500013', password: 'password123', role: 'customer' },
      { id: 105, name: 'Snehal Patil', email: 'snehal@example.com', phone: '9876500015', password: 'password123', role: 'customer' },
      { id: 106, name: 'Karthik Rao', email: 'karthik@example.com', phone: '9876500016', password: 'password123', role: 'customer' },
      { id: 107, name: 'Divya Hegde', email: 'divya@example.com', phone: '9876500017', password: 'password123', role: 'customer' },
      { id: 108, name: 'Siddharth Joshi', email: 'siddharth@example.com', phone: '9876500018', password: 'password123', role: 'customer' },
      { id: 109, name: 'Ananya Bhat', email: 'ananya.c@example.com', phone: '9876500019', password: 'password123', role: 'customer' },
      { id: 110, name: 'Vikram Shetty', email: 'vikram.c@example.com', phone: '9876500020', password: 'password123', role: 'customer' },
      { id: 111, name: 'Meghna Desai', email: 'meghna@example.com', phone: '9876500021', password: 'password123', role: 'customer' },
      { id: 112, name: 'Pranav Kamath', email: 'pranav@example.com', phone: '9876500022', password: 'password123', role: 'customer' },
      { id: 201, name: 'Ramesh Kulkarni', email: 'ramesh@example.com', phone: '9876500002', password: 'password123', role: 'provider', providerId: 1 },
      { id: 202, name: 'Ananya Deshpande', email: 'ananya@example.com', phone: '9876500003', password: 'password123', role: 'provider', providerId: 2 },
      { id: 203, name: 'Vikram Patil', email: 'vikram@example.com', phone: '9876500004', password: 'password123', role: 'provider', providerId: 3 },
      { id: 204, name: 'Sneha Joshi', email: 'sneha@example.com', phone: '9876500005', password: 'password123', role: 'provider', providerId: 4 },
      { id: 205, name: 'Kiran Rao', email: 'kiran@example.com', phone: '9876500006', password: 'password123', role: 'provider', providerId: 5 },
      { id: 206, name: 'Meera Nair', email: 'meera@example.com', phone: '9876500007', password: 'password123', role: 'provider', providerId: 6 },
      { id: 207, name: 'Suresh Gowda', email: 'suresh@example.com', phone: '9876500008', password: 'password123', role: 'provider', providerId: 7 },
      { id: 208, name: 'Dr. Kavita Hegde', email: 'kavita@example.com', phone: '9876500009', password: 'password123', role: 'provider', providerId: 8 },
      { id: 209, name: 'Arjun Shetty', email: 'arjun@example.com', phone: '9876500010', password: 'password123', role: 'provider', providerId: 9 },
      { id: 210, name: 'Lakshmi Bhat', email: 'lakshmi@example.com', phone: '9876500014', password: 'password123', role: 'provider', providerId: 10 }
    ],
    categories: [
      { id: 1, name: 'Home Services', description: 'Plumbers, electricians, cleaners and other home maintenance professionals.', isActive: true },
      { id: 2, name: 'Education', description: 'Tutors, coaching centres and learning professionals for all subjects.', isActive: true },
      { id: 3, name: 'Creative Services', description: 'Photographers, graphic designers, illustrators and creative artists.', isActive: true },
      { id: 4, name: 'Technical Services', description: 'IT support, laptop repair, software and networking professionals.', isActive: true },
      { id: 5, name: 'Event Services', description: 'Event planners, decorators, caterers and coordinators.', isActive: true },
      { id: 6, name: 'Spa & Beauty', description: 'Salon styling, spa therapies, skincare, bridal makeup and grooming services.', isActive: true },
      { id: 7, name: 'Cleaning & Housekeeping', description: 'Deep home cleaning, kitchen and sofa sanitization, and housekeeping pros.', isActive: true },
      { id: 8, name: 'Health & Wellness', description: 'Personal yoga trainers, fitness coaching, physiotherapy and nutrition guidance.', isActive: true },
      { id: 9, name: 'Auto & Vehicle Care', description: 'Car and bike mechanics, doorstep servicing, detailing and wash experts.', isActive: true },
      { id: 10, name: 'Food & Catering', description: 'Home-style tiffins, party catering, private chefs and custom bakery orders.', isActive: true },
      { id: 11, name: 'Legal & Finance', description: 'Tax filing, GST consulting, accounting, legal drafting, and notary services.', isActive: true },
      { id: 12, name: 'Movers & Packers', description: 'House shifting, local transport, furniture packing, and goods delivery.', isActive: true },
      { id: 13, name: 'Pet Care', description: 'Dog walking, pet grooming, veterinary home visits, and pet boarding.', isActive: true },
      { id: 14, name: 'Appliance Repair', description: 'AC, washing machine, refrigerator, and RO water purifier servicing.', isActive: true },
      { id: 15, name: 'Music & Art Coaching', description: 'Guitar, classical vocal, drawing, and dance classes for kids and adults.', isActive: true }
    ],
    providers: [
      {
        id: 1,
        userId: 201,
        name: 'Ramesh Kulkarni',
        businessName: 'Kulkarni Home Fix & Electricals',
        categories: ['Home Services', 'Technical Services'],
        category: 'Home Services',
        location: 'Hubballi',
        serviceArea: ['Hubballi', 'Vidyanagar', 'Gokul Road'],
        experience: 8,
        experienceLabel: '8 Years',
        startingPrice: 400,
        rating: 4.8,
        totalReviews: 24,
        verificationStatus: 'verified',
        isActive: true,
        description: 'Licensed electrician and plumbing specialist for residential repairs, wiring, and appliance setup.',
        availableSlots: [
          { date: '2026-12-12', time: 'Morning' },
          { date: '2026-12-12', time: 'Afternoon' },
          { date: '2026-12-13', time: 'Morning' }
        ]
      },
      {
        id: 2,
        userId: 202,
        name: 'Ananya Deshpande',
        businessName: 'BrightMinds Academic Coaching',
        categories: ['Education'],
        category: 'Education',
        location: 'Hubballi',
        serviceArea: ['Hubballi', 'Dharwad'],
        experience: 6,
        experienceLabel: '6 Years',
        startingPrice: 600,
        rating: 4.9,
        totalReviews: 19,
        verificationStatus: 'verified',
        isActive: true,
        description: 'Mathematics, Computer Science and BCA/PUC exam mentoring, both home-visit and online.',
        availableSlots: [
          { date: '2026-12-12', time: 'Evening' },
          { date: '2026-12-14', time: 'Morning' }
        ]
      },
      {
        id: 3,
        userId: 203,
        name: 'Vikram Patil',
        businessName: 'Patil Lens & Design Studio',
        categories: ['Creative Services', 'Event Services'],
        category: 'Creative Services',
        location: 'Dharwad',
        serviceArea: ['Dharwad', 'Hubballi'],
        experience: 5,
        experienceLabel: '5 Years',
        startingPrice: 1500,
        rating: 4.7,
        totalReviews: 14,
        verificationStatus: 'verified',
        isActive: true,
        description: 'Event photography, brand graphics, and portrait shoots with fast digital delivery.',
        availableSlots: [
          { date: '2026-12-13', time: 'Afternoon' },
          { date: '2026-12-15', time: 'Evening' }
        ]
      },
      {
        id: 4,
        userId: 204,
        name: 'Sneha Joshi',
        businessName: 'QuickByte IT & Laptop Care',
        categories: ['Technical Services'],
        category: 'Technical Services',
        location: 'Hubballi',
        serviceArea: ['Hubballi', 'Keshwapur'],
        experience: 7,
        experienceLabel: '7 Years',
        startingPrice: 500,
        rating: 4.6,
        totalReviews: 11,
        verificationStatus: 'verified',
        isActive: true,
        description: 'Laptop diagnostics, OS setup, Wi-Fi troubleshooting, and small-office network support.',
        availableSlots: [
          { date: '2026-12-12', time: 'Afternoon' },
          { date: '2026-12-12', time: 'Evening' }
        ]
      },
      {
        id: 5,
        userId: 205,
        name: 'Kiran Rao',
        businessName: 'Celebration Craft Events',
        categories: ['Event Services'],
        category: 'Event Services',
        location: 'Hubballi',
        serviceArea: ['Hubballi', 'Dharwad'],
        experience: 4,
        experienceLabel: '4 Years',
        startingPrice: 2000,
        rating: 4.5,
        totalReviews: 7,
        verificationStatus: 'pending',
        isActive: true,
        description: 'Birthday, college fest, and corporate event decoration and stage coordination.',
        availableSlots: [
          { date: '2026-12-14', time: 'Morning' }
        ]
      },
      {
        id: 6,
        userId: 206,
        name: 'Meera Nair',
        businessName: 'Aura Spa & Beauty Studio',
        categories: ['Spa & Beauty'],
        category: 'Spa & Beauty',
        location: 'Hubballi',
        serviceArea: ['Hubballi', 'Vidyanagar', 'Keshwapur'],
        experience: 6,
        experienceLabel: '6 Years',
        startingPrice: 500,
        rating: 4.8,
        totalReviews: 22,
        verificationStatus: 'verified',
        isActive: true,
        description: 'Certified salon and spa specialist offering aroma facials, hair styling, skincare, and bridal grooming.',
        availableSlots: [
          { date: '2026-12-17', time: 'Afternoon' },
          { date: '2026-12-17', time: 'Evening' },
          { date: '2026-12-18', time: 'Morning' }
        ]
      },
      {
        id: 7,
        userId: 207,
        name: 'Suresh Gowda',
        businessName: 'SparkleClean Home Care',
        categories: ['Cleaning & Housekeeping', 'Home Services'],
        category: 'Cleaning & Housekeeping',
        location: 'Hubballi',
        serviceArea: ['Hubballi', 'Dharwad', 'Gokul Road'],
        experience: 5,
        experienceLabel: '5 Years',
        startingPrice: 450,
        rating: 4.7,
        totalReviews: 16,
        verificationStatus: 'verified',
        isActive: true,
        description: 'Eco-friendly deep cleaning for bathrooms, kitchens, sofas, and residential apartments.',
        availableSlots: [
          { date: '2026-12-17', time: 'Morning' },
          { date: '2026-12-17', time: 'Afternoon' },
          { date: '2026-12-18', time: 'Afternoon' }
        ]
      },
      {
        id: 8,
        userId: 208,
        name: 'Dr. Kavita Hegde',
        businessName: 'Prana Yoga & Physio Care',
        categories: ['Health & Wellness'],
        category: 'Health & Wellness',
        location: 'Dharwad',
        serviceArea: ['Dharwad', 'Hubballi'],
        experience: 9,
        experienceLabel: '9 Years',
        startingPrice: 550,
        rating: 4.9,
        totalReviews: 29,
        verificationStatus: 'verified',
        isActive: true,
        description: 'Therapeutic yoga sessions, posture physiotherapy, and personalized wellness coaching at home or online.',
        availableSlots: [
          { date: '2026-12-17', time: 'Morning' },
          { date: '2026-12-17', time: 'Evening' },
          { date: '2026-12-19', time: 'Evening' }
        ]
      },
      {
        id: 9,
        userId: 209,
        name: 'Arjun Shetty',
        businessName: 'RapidFix Auto & Bike Care',
        categories: ['Auto & Vehicle Care'],
        category: 'Auto & Vehicle Care',
        location: 'Hubballi',
        serviceArea: ['Hubballi', 'Unkal', 'Vidyanagar'],
        experience: 7,
        experienceLabel: '7 Years',
        startingPrice: 350,
        rating: 4.6,
        totalReviews: 18,
        verificationStatus: 'verified',
        isActive: true,
        description: 'Doorstep two-wheeler tune-ups, car interior detailing, battery checks, and periodic servicing.',
        availableSlots: [
          { date: '2026-12-17', time: 'Morning' },
          { date: '2026-12-18', time: 'Afternoon' },
          { date: '2026-12-18', time: 'Evening' }
        ]
      },
      {
        id: 10,
        userId: 210,
        name: 'Lakshmi Bhat',
        businessName: 'Annapurna Homely Kitchen & Catering',
        categories: ['Food & Catering', 'Event Services'],
        category: 'Food & Catering',
        location: 'Dharwad',
        serviceArea: ['Dharwad', 'Hubballi'],
        experience: 10,
        experienceLabel: '10 Years',
        startingPrice: 700,
        rating: 4.9,
        totalReviews: 31,
        verificationStatus: 'verified',
        isActive: true,
        description: 'Hygienic home-style tiffin plans, festival meals, and small-gathering vegetarian catering.',
        availableSlots: [
          { date: '2026-12-18', time: 'Morning' },
          { date: '2026-12-18', time: 'Afternoon' },
          { date: '2026-12-19', time: 'Afternoon' }
        ]
      }
    ],
    services: [
      { id: 1, providerId: 1, categoryId: 1, categoryName: 'Home Services', serviceName: 'Pipe Leak & Tap Repair', price: 400, description: 'Quick leak fixing and bathroom/kitchen fitting replacement.' },
      { id: 2, providerId: 1, categoryId: 1, categoryName: 'Home Services', serviceName: 'Switchboard & Wiring Check', price: 550, description: 'Full electrical safety inspection and MCB/switch repair.' },
      { id: 3, providerId: 2, categoryId: 2, categoryName: 'Education', serviceName: '1-on-1 Math & Coding Tutoring', price: 600, description: 'Focused 90-minute session covering syllabus and practice problems.' },
      { id: 4, providerId: 3, categoryId: 3, categoryName: 'Creative Services', serviceName: 'Event Portrait Package', price: 1500, description: '2-hour coverage with 40 edited high-resolution photos.' },
      { id: 5, providerId: 4, categoryId: 4, categoryName: 'Technical Services', serviceName: 'Laptop Tune-Up & OS Repair', price: 500, description: 'SSD/RAM check, malware cleanup, and driver installation.' },
      { id: 6, providerId: 5, categoryId: 5, categoryName: 'Event Services', serviceName: 'Backdrop & Floral Decor', price: 2000, description: 'Custom stage/backdrop setup for intimate gatherings.' },
      { id: 7, providerId: 6, categoryId: 6, categoryName: 'Spa & Beauty', serviceName: 'Relaxing Aroma Spa & Facial', price: 600, description: '60-minute herbal facial, neck-shoulder massage, and skin hydration.' },
      { id: 8, providerId: 6, categoryId: 6, categoryName: 'Spa & Beauty', serviceName: 'Haircut, Styling & Grooming', price: 500, description: 'Personalized haircut, blow-dry styling, and conditioning care.' },
      { id: 9, providerId: 7, categoryId: 7, categoryName: 'Cleaning & Housekeeping', serviceName: 'Bathroom & Kitchen Deep Clean', price: 450, description: 'Descaling, grease removal, and floor sanitization.' },
      { id: 10, providerId: 7, categoryId: 7, categoryName: 'Cleaning & Housekeeping', serviceName: 'Sofa & Carpet Sanitization', price: 750, description: 'Vacuum extraction and stain treatment for upholstery.' },
      { id: 11, providerId: 8, categoryId: 8, categoryName: 'Health & Wellness', serviceName: '1-on-1 Therapeutic Yoga Session', price: 550, description: 'Guided 60-minute mobility, breathing, and core alignment session.' },
      { id: 12, providerId: 8, categoryId: 8, categoryName: 'Health & Wellness', serviceName: 'Home Physiotherapy Consultation', price: 800, description: 'Joint and back pain assessment with recovery exercise plan.' },
      { id: 13, providerId: 9, categoryId: 9, categoryName: 'Auto & Vehicle Care', serviceName: 'Doorstep Bike Tune-Up & Oil Change', price: 350, description: 'Engine oil replacement, brake check, and chain lubrication.' },
      { id: 14, providerId: 9, categoryId: 9, categoryName: 'Auto & Vehicle Care', serviceName: 'Car Interior Detailing & Wash', price: 650, description: 'Foam wash, cabin vacuuming, and dashboard polish.' },
      { id: 15, providerId: 10, categoryId: 10, categoryName: 'Food & Catering', serviceName: 'Weekly Home-Style Tiffin Trial', price: 700, description: '5-day fresh lunch delivery with traditional North Karnataka sides.' },
      { id: 16, providerId: 10, categoryId: 10, categoryName: 'Food & Catering', serviceName: 'Small Gathering Veg Catering (10 Guests)', price: 1400, description: 'Starter, two curries, pulao, and dessert prepared fresh.' }
    ],
    requests: [
      {
        id: 1,
        customerId: 101,
        customerName: 'Priya Sharma',
        providerId: 1,
        providerName: 'Ramesh Kulkarni',
        serviceId: 1,
        service: 'Pipe Leak & Tap Repair',
        preferredDate: '2026-12-14',
        preferredTime: 'Morning',
        location: 'Vidyanagar, Hubballi',
        serviceMode: 'On-site',
        description: 'Kitchen sink mixer tap is dripping continuously.',
        submittedOn: '2026-12-10',
        status: 'pending',
        hasReview: false,
        rating: null
      },
      {
        id: 2,
        customerId: 101,
        customerName: 'Priya Sharma',
        providerId: 2,
        providerName: 'Ananya Deshpande',
        serviceId: 3,
        service: '1-on-1 Math & Coding Tutoring',
        preferredDate: '2026-12-13',
        preferredTime: 'Evening',
        location: 'Vidyanagar, Hubballi',
        serviceMode: 'Remote',
        description: 'Data structures and SQL revision before internal assessment.',
        submittedOn: '2026-12-08',
        status: 'accepted',
        hasReview: false,
        rating: null
      },
      {
        id: 3,
        customerId: 101,
        customerName: 'Priya Sharma',
        providerId: 4,
        providerName: 'Sneha Joshi',
        serviceId: 5,
        service: 'Laptop Tune-Up & OS Repair',
        preferredDate: '2026-12-05',
        preferredTime: 'Afternoon',
        location: 'Vidyanagar, Hubballi',
        serviceMode: 'On-site',
        description: 'Laptop running slow and overheating during builds.',
        submittedOn: '2026-12-03',
        status: 'completed',
        hasReview: false,
        rating: null
      },
      {
        id: 4,
        customerId: 102,
        customerName: 'Aarav Mehta',
        providerId: 9,
        providerName: 'Arjun Shetty',
        serviceId: 13,
        service: 'Doorstep Bike Tune-Up & Oil Change',
        preferredDate: '2026-12-18',
        preferredTime: 'Afternoon',
        location: 'Unkal Cross, Hubballi',
        serviceMode: 'On-site',
        description: 'Routine 5,000 km servicing and brake pad inspection.',
        submittedOn: '2026-12-15',
        status: 'accepted',
        hasReview: false,
        rating: null
      },
      {
        id: 5,
        customerId: 103,
        customerName: 'Neha Kulkarni',
        providerId: 6,
        providerName: 'Meera Nair',
        serviceId: 7,
        service: 'Relaxing Aroma Spa & Facial',
        preferredDate: '2026-12-12',
        preferredTime: 'Afternoon',
        location: 'Keshwapur, Hubballi',
        serviceMode: 'On-site',
        description: 'Home spa facial and relaxation massage.',
        submittedOn: '2026-12-09',
        status: 'completed',
        hasReview: true,
        rating: 5
      },
      {
        id: 6,
        customerId: 104,
        customerName: 'Rohan Verma',
        providerId: 8,
        providerName: 'Dr. Kavita Hegde',
        serviceId: 11,
        service: '1-on-1 Therapeutic Yoga Session',
        preferredDate: '2026-12-19',
        preferredTime: 'Evening',
        location: 'Saptapur, Dharwad',
        serviceMode: 'Remote',
        description: 'Lower back stiffness relief and evening mobility routine.',
        submittedOn: '2026-12-16',
        status: 'pending',
        hasReview: false,
        rating: null
      }
    ],
    reviews: [
      { id: 1, providerId: 1, requestId: 901, customerName: 'Karthik M.', rating: 5, comment: 'Arrived on time and fixed the wiring issue cleanly.' },
      { id: 2, providerId: 2, requestId: 902, customerName: 'Neha R.', rating: 5, comment: 'Explained concepts very clearly with practical examples.' },
      { id: 3, providerId: 6, requestId: 5, customerName: 'Neha Kulkarni', rating: 5, comment: 'Very calming spa session and hygienic setup at home.' },
      { id: 4, providerId: 7, requestId: 903, customerName: 'Aarav Mehta', rating: 5, comment: 'Kitchen tiles and chimney looked spotless after cleaning.' },
      { id: 5, providerId: 8, requestId: 904, customerName: 'Priya Sharma', rating: 5, comment: 'Gentle posture guidance that helped my neck pain within days.' },
      { id: 6, providerId: 10, requestId: 905, customerName: 'Rohan Verma', rating: 5, comment: 'Fresh, delicious home-cooked food delivered right on time.' }
    ],
    reports: [
      { id: 1, type: 'review', targetId: 901, reason: 'Duplicate feedback test entry', reporter: 'Ramesh Kulkarni', reporterId: 201, status: 'pending' }
    ],
    logs: [
      { timestamp: '2026-12-11T09:30:00Z', action: 'Verified provider profile', target: 'Sneha Joshi (QuickByte IT)' },
      { timestamp: '2026-12-10T14:15:00Z', action: 'Updated category status', target: 'Event Services -> Active' }
    ]
  };
}

const REGIONAL_PROVIDER_SEEDS = [
  // Home Services (+5 -> 7 verified)
  ['Deepak Bhat', 'Bhat Plumbing & Sanitary', 'Home Services', 'Bengaluru', ['Bengaluru', 'Indiranagar', 'Koramangala'], 7, 450, 4.7, 19, 'Expert residential plumbing, concealed pipe repair, and water heater setup.', 'Concealed Pipe & Tap Installation', 450, 'Leak detection and bathroom fitting installation.'],
  ['Prakash Nayak', 'Nayak Electrical Works', 'Home Services', 'Belagavi', ['Belagavi', 'Tilakwadi', 'Shahapur'], 9, 400, 4.8, 25, 'Inverter wiring, earthing checkups, and residential electrical maintenance.', 'Inverter & Distribution Box Setup', 500, 'Complete safety check and inverter backup wiring.'],
  ['Harish Acharya', 'Acharya Carpentry & Fix', 'Home Services', 'Mangaluru', ['Mangaluru', 'Bejai', 'Kadri'], 6, 500, 4.6, 15, 'Custom door locks, modular hinge repair, and wooden furniture restoration.', 'Door Lock & Hinge Restoration', 500, 'Repair and alignment for home doors and cabinets.'],
  ['Mahesh Kulkarni', 'Kulkarni Painting & Waterproofing', 'Home Services', 'Mysuru', ['Mysuru', 'Vijayanagar', 'Kuvempunagar'], 8, 600, 4.7, 21, 'Interior wall painting, dampness treatment, and terrace waterproofing.', 'Room Touch-Up & Damp Seal', 600, 'Anti-fungal coat and wall putty finish.'],
  ['Ganesh Patil', 'Patil Borewell & Motor Care', 'Home Services', 'Davangere', ['Davangere', 'Harihar'], 10, 550, 4.8, 17, 'Sump pump servicing, overhead tank plumbing, and pressure booster setup.', 'Water Motor & Pump Servicing', 550, 'Motor winding check and valve replacement.'],
  ['Naveen Joshi', 'Joshi Carpentry & Woodwork', 'Home Services', 'Udupi', ['Udupi', 'Manipal'], 6, 450, 4.7, 14, 'Modular wardrobe hinges, mosquito mesh doors, and kitchen cabinet repair.', 'Mosquito Mesh & Cabinet Repair', 450, 'Sliding mesh frame fitting and hinge replacement.'],

  // Education (+6 -> 7 verified)
  ['Dr. Nandini Rao', 'Rao Science & NEET Academy', 'Education', 'Bengaluru', ['Bengaluru', 'Jayanagar', 'BTM Layout'], 11, 700, 4.9, 34, 'Physics and Chemistry mentoring for PU, CBSE, and competitive entrance exams.', '1-on-1 Physics & Chemistry Coaching', 700, '90-minute concept clarity and problem-solving session.'],
  ['Prof. Arvind Joshi', 'Joshi Commerce & Tally Hub', 'Education', 'Belagavi', ['Belagavi', 'Camp', 'Vadgaon'], 8, 550, 4.8, 22, 'Accountancy, GST practicals, and B.Com/BBA exam preparation.', 'Accounting & Tally Prime Tuition', 550, 'Practical ledger and balance sheet coaching.'],
  ['Shruti Pai', 'SpeakWell English & IELTS', 'Education', 'Mangaluru', ['Mangaluru', 'Hampankatta', 'Surathkal'], 7, 650, 4.9, 28, 'Spoken English fluency, IELTS prep, and interview communication training.', 'IELTS & Spoken English Session', 650, 'Interactive speaking and writing feedback.'],
  ['Karthik Hegde', 'CodeCraft Python & DSA Lab', 'Education', 'Mysuru', ['Mysuru', 'Gokulam', 'Hebbal'], 5, 600, 4.7, 16, 'Hands-on Python, Java, and SQL coaching for college and placement prep.', 'Python & SQL Placement Prep', 600, 'Live coding practice and mock technical review.'],
  ['Sumitra Deshpande', 'Vedic Maths & Foundation Tutor', 'Education', 'Kalaburagi', ['Kalaburagi', 'Sedam Road'], 9, 450, 4.8, 20, 'School mathematics, mental calculation, and Olympiad foundation for grades 4-10.', 'School Math & Olympiad Coaching', 450, 'Personalized weekly math practice session.'],
  ['Meera Deshpande', 'Deshpande Biology & Science Hub', 'Education', 'Dharwad', ['Dharwad', 'Hubballi'], 9, 550, 4.9, 23, 'Class 8-12 Biology, Botany, and CBSE board exam mentoring.', 'Board Exam Biology Mentoring', 550, 'Diagram practice and NCERT chapter mastery.'],

  // Creative Services (+6 -> 7 verified)
  ['Riya Menon', 'Menon Candid & Brand Studio', 'Creative Services', 'Bengaluru', ['Bengaluru', 'HSR Layout', 'Whitefield'], 6, 1800, 4.9, 27, 'Editorial portraits, product photography, and lifestyle brand shoots.', 'Product & Portrait Mini Shoot', 1800, '90-minute shoot with 30 color-graded photos.'],
  ['Aditya Kamath', 'Kamath Motion & Reel Craft', 'Creative Services', 'Mangaluru', ['Mangaluru', 'Udupi'], 5, 1400, 4.7, 15, 'Short-form video editing, event highlight reels, and drone footage.', 'Event Highlight Reel Editing', 1400, '4K cut with licensed music and color grading.'],
  ['Pallavi Shinde', 'Shinde Brand & Packaging Design', 'Creative Services', 'Belagavi', ['Belagavi', 'Hubballi'], 7, 1200, 4.8, 19, 'Logo identity, brochure design, and social media visual kits.', 'Logo & Brand Identity Kit', 1200, '3 custom logo concepts with vector source files.'],
  ['Nikhil Urs', 'Urs Fine Art & Illustration', 'Creative Services', 'Mysuru', ['Mysuru', 'Bengaluru'], 6, 950, 4.8, 14, 'Digital portraits, wedding caricature invites, and custom wall murals.', 'Custom Digital Portrait Illustration', 950, 'Print-ready high-resolution illustrated artwork.'],
  ['Tanvi Kulkarni', 'Kulkarni Copy & Content Studio', 'Creative Services', 'Shivamogga', ['Shivamogga', 'Davangere'], 4, 800, 4.6, 12, 'Website copywriting, product catalogs, and bilingual brochure scripts.', 'Website & Brochure Copywriting', 800, 'Polished brand messaging up to 1,000 words.'],
  ['Kunal Verma', 'Verma UI & Graphic Lab', 'Creative Services', 'Hubballi', ['Hubballi', 'Bengaluru'], 5, 1100, 4.8, 17, 'Social media creatives, wedding monogram logos, and pitch deck visuals.', 'Social Media & Pitch Deck Design', 1100, '10 custom templates and brand color guide.'],

  // Technical Services (+6 -> 8 verified)
  ['Raghavendra Iyer', 'CloudDesk IT & Wi-Fi Pro', 'Technical Services', 'Bengaluru', ['Bengaluru', 'Electronic City', 'BTM Layout'], 8, 600, 4.8, 26, 'Mesh Wi-Fi setup, office LAN cabling, and cloud backup configuration.', 'Home & Office Mesh Wi-Fi Setup', 600, 'Router optimization and dead-zone elimination.'],
  ['Zaid Khan', 'ByteFix Mac & Laptop Lab', 'Technical Services', 'Mysuru', ['Mysuru', 'Nazarbad'], 6, 550, 4.7, 18, 'SSD/RAM upgrades, thermal paste service, and data recovery.', 'SSD Upgrade & Thermal Service', 550, 'Hardware cleanup and OS migration.'],
  ['Pranav Sawant', 'Sawant CCTV & Smart Locks', 'Technical Services', 'Belagavi', ['Belagavi', 'Khanapur Road'], 7, 700, 4.8, 21, 'IP camera installation, DVR mobile viewing, and smart door lock setup.', 'CCTV Camera & App Configuration', 700, 'Installation and remote phone alert setup.'],
  ['Ashwini Prabhu', 'Prabhu Web & WordPress Care', 'Technical Services', 'Udupi', ['Udupi', 'Mangaluru'], 5, 850, 4.9, 14, 'Small-business website maintenance, SSL renewal, and speed optimization.', 'Website Speed & Security Audit', 850, 'Plugin cleanup, SSL fix, and backup automation.'],
  ['Chetan Gowda', 'Gowda Printer & Network Support', 'Technical Services', 'Tumakuru', ['Tumakuru', 'Bengaluru'], 6, 450, 4.6, 13, 'Wireless printer setup, desktop assembly, and virus removal.', 'Printer Network & PC Tune-Up', 450, 'Driver setup and malware scan.'],
  ['Harsha Vardhan', 'NetPulse Fiber & Router Care', 'Technical Services', 'Davangere', ['Davangere', 'Shivamogga'], 7, 500, 4.7, 16, 'Broadband extender setup, office NAS backup, and Linux workstation setup.', 'Router Extender & NAS Backup Setup', 500, 'Dual-band Wi-Fi tuning and local backup config.'],

  // Event Services (+7 -> 9 verified)
  ['Shreya Kapoor', 'Kapoor Milestone Events', 'Event Services', 'Bengaluru', ['Bengaluru', 'Yelahanka', 'Hebbal'], 8, 2500, 4.9, 30, 'End-to-end birthday, engagement, and corporate townhall coordination.', 'Complete Birthday Event Coordination', 2500, 'Theme decor, sound setup, and schedule management.'],
  ['Omkar Desai', 'Desai Mandap & Floral Art', 'Event Services', 'Belagavi', ['Belagavi', 'Hubballi', 'Dharwad'], 9, 2200, 4.8, 24, 'Traditional floral mandap, haldi stage, and entrance arch decoration.', 'Floral Stage & Entrance Decor', 2200, 'Fresh marigold and orchid stage styling.'],
  ['Fathima Begum', 'Starlight Sound & Lighting', 'Event Services', 'Kalaburagi', ['Kalaburagi', 'Bidar'], 6, 1800, 4.7, 17, 'DJ console, wireless mics, and warm fairy-light canopy setup.', 'Event Sound & Warm Lighting Package', 1800, 'PA speakers, 2 mics, and ambient LED lights.'],
  ['Rohan Naik', 'Naik Balloon & Kids Party', 'Event Services', 'Mangaluru', ['Mangaluru', 'Udupi'], 5, 1400, 4.8, 20, 'Organic balloon garlands, magic show host, and game corner.', 'Balloon Arch & Kids Game Host', 1400, '2-hour interactive games and themed backdrop.'],
  ['Meenakshi Shetty', 'Shetty Heritage Celebrations', 'Event Services', 'Shivamogga', ['Shivamogga', 'Chikkamagaluru'], 7, 1900, 4.7, 15, 'Housewarming pooja setup, seating arrangements, and hospitality crew.', 'Grihapravesha Decor & Seating Setup', 1900, 'Traditional torana, chairs, and dining setup.'],
  ['Neha Shetty', 'Shetty Corporate & College Fests', 'Event Services', 'Udupi', ['Udupi', 'Mangaluru'], 6, 2000, 4.8, 18, 'Stage backdrop, registration desk, and emcee coordination for campus and corporate events.', 'Stage Setup & Emcee Coordination', 2000, 'Backdrop framing, mic check, and event flow hosting.'],
  ['Aravind Kulkarni', 'Kulkarni Mehendi & Sangeet Decor', 'Event Services', 'Mysuru', ['Mysuru', 'Mandya'], 8, 2400, 4.9, 22, 'Floral marigold canopies, fairy-light drapes, and sangeet seating lounges.', 'Sangeet Lounge & Fairy-Light Decor', 2400, 'Low seating bolsters, lanterns, and stage lights.'],

  // Spa & Beauty (+6 -> 7 verified)
  ['Anjali Verma', 'Velvet Glow Salon & Spa', 'Spa & Beauty', 'Bengaluru', ['Bengaluru', 'Koramangala', 'Indiranagar'], 7, 650, 4.9, 33, 'At-home hydrafacial, keratin hair spa, and relaxing Swedish massage.', 'Hydra Glow Facial & Hair Spa', 650, '75-minute skin brightening and scalp therapy.'],
  ['Sana Sheikh', 'Sana Bridal & Mehendi Studio', 'Spa & Beauty', 'Belagavi', ['Belagavi', 'Dharwad'], 8, 800, 4.8, 26, 'HD bridal makeup, saree draping, and organic bridal mehendi.', 'Party Makeup & Saree Draping', 800, 'Long-wear makeup and hairstyling at your venue.'],
  ['Divya Alva', 'Coastal Bliss Wellness Spa', 'Spa & Beauty', 'Mangaluru', ['Mangaluru', 'Udupi'], 6, 550, 4.7, 19, 'Herbal hair oil massage, pedicure, manicure, and de-tan therapy.', 'Manicure, Pedicure & De-Tan Ritual', 550, 'Complete hand and foot spa care.'],
  ['Pooja Raj', 'Blossom Beauty Lounge', 'Spa & Beauty', 'Mysuru', ['Mysuru', 'Saraswathipuram'], 5, 450, 4.6, 14, 'Eyebrow shaping, waxing, cleanup facial, and blow-dry styling.', 'Express Cleanup & Blow-Dry', 450, 'Quick glow facial and styling session.'],
  ['Keerthi Gowda', 'Lotus Ayurvedic Beauty Care', 'Spa & Beauty', 'Hassan', ['Hassan', 'Mysuru'], 6, 500, 4.8, 16, 'Ayurvedic ubtan pack, herbal facial, and stress-relief head massage.', 'Ayurvedic Herbal Facial & Head Spa', 500, 'Natural botanical skincare treatment.'],
  ['Rashmi Nair', 'Nair Organic Skin & Hair Studio', 'Spa & Beauty', 'Udupi', ['Udupi', 'Manipal'], 5, 550, 4.8, 18, 'Organic fruit facials, keratin hair spa, and relaxing foot reflexology.', 'Organic Fruit Facial & Foot Spa', 550, 'Natural glow facial and 20-minute reflexology.'],

  // Cleaning & Housekeeping (+6 -> 7 verified)
  ['Raju Nayak', 'PureSpace Deep Cleaners', 'Cleaning & Housekeeping', 'Bengaluru', ['Bengaluru', 'Marathahalli', 'Whitefield'], 6, 550, 4.8, 29, 'Mechanized 2BHK/3BHK deep cleaning, balcony pressure wash, and glass care.', 'Full Kitchen & Chimney Degreasing', 550, 'Steam and food-safe degreaser cleaning.'],
  ['Lata Pawar', 'FreshNest Home Hygiene', 'Cleaning & Housekeeping', 'Belagavi', ['Belagavi', 'Tilakwadi'], 5, 400, 4.7, 18, 'Bathroom descaling, wardrobe sanitization, and move-in apartment cleaning.', '2-Bathroom Deep Sanitization', 400, 'Tile grout scrubbing and hard-water stain removal.'],
  ['Iqbal Mulla', 'Mulla Pest & Tank Clean', 'Cleaning & Housekeeping', 'Vijayapura', ['Vijayapura', 'Bagalkot'], 8, 600, 4.8, 23, 'Overhead water tank UV cleaning and odorless herbal pest control.', 'Overhead Water Tank UV Cleaning', 600, 'Sludge removal and anti-bacterial spray.'],
  ['Kaveri Naik', 'Coastal Sparkle Housekeeping', 'Cleaning & Housekeeping', 'Karwar', ['Karwar', 'Udupi'], 4, 450, 4.6, 11, 'Post-renovation dust removal, window track cleaning, and floor polishing.', 'Post-Renovation Room Cleanup', 450, 'Fine dust vacuuming and glass polish.'],
  ['Naveen Kumar', 'EcoShield Pest & Sofa Care', 'Cleaning & Housekeeping', 'Ballari', ['Ballari', 'Hospet'], 7, 500, 4.7, 15, 'Cockroach gel treatment, termite inspection, and mattress vacuuming.', 'Mattress & Upholstery Deep Vacuum', 500, 'Dust-mite extraction and fabric sanitization.'],
  ['Prakash Shetty', 'Shetty Glass & Balcony Clean', 'Cleaning & Housekeeping', 'Mangaluru', ['Mangaluru', 'Udupi'], 6, 480, 4.7, 16, 'High-pressure balcony wash, sliding window track clean, and utility scrubbing.', 'Balcony & Window Track Deep Clean', 480, 'Pressure wash and grime removal for glass tracks.'],

  // Health & Wellness (+6 -> 7 verified)
  ['Dr. Sameer Kulkarni', 'ActiveLife Ortho & Physio', 'Health & Wellness', 'Bengaluru', ['Bengaluru', 'Malleswaram', 'Rajajinagar'], 10, 750, 4.9, 36, 'Post-surgery rehabilitation, sports injury recovery, and home physiotherapy.', 'Home Orthopedic Physio Session', 750, '45-minute pain-relief therapy and mobility plan.'],
  ['Yogacharya Mahesh Bhat', 'Sattva Ashtanga Yoga', 'Health & Wellness', 'Mysuru', ['Mysuru', 'Gokulam'], 12, 500, 4.9, 41, 'Traditional Ashtanga yoga, pranayama, and guided meditation.', 'Morning Ashtanga & Pranayama Class', 500, '60-minute breath and posture training.'],
  ['Nisha Dsouza', 'FitCore Personal Training', 'Health & Wellness', 'Mangaluru', ['Mangaluru', 'Kankanady'], 6, 600, 4.8, 20, 'Strength conditioning, fat-loss workouts, and senior mobility coaching.', '1-on-1 Strength & Mobility Workout', 600, 'Customized 60-minute home fitness session.'],
  ['Dr. Pallavi Joshi', 'NutriBalance Diet Clinic', 'Health & Wellness', 'Belagavi', ['Belagavi', 'Hubballi'], 7, 550, 4.8, 18, 'PCOS, diabetes, and sustainable weight-management meal planning.', 'Personalized Nutrition Consultation', 550, '40-minute assessment and 14-day meal chart.'],
  ['Vinayak Patil', 'Pranava Rehab & Cupping', 'Health & Wellness', 'Shivamogga', ['Shivamogga', 'Davangere'], 5, 650, 4.7, 13, 'Trigger-point release, dry cupping, and athletic recovery therapy.', 'Sports Recovery & Trigger Therapy', 650, 'Targeted muscle recovery session.'],
  ['Dr. Anusha Rao', 'Rao Women Wellness & Pilates', 'Health & Wellness', 'Hubballi', ['Hubballi', 'Dharwad'], 8, 600, 4.9, 24, 'Postnatal core recovery, mat Pilates, and guided stress-relief breathing.', 'Mat Pilates & Core Recovery Session', 600, '50-minute guided posture and core strength class.'],

  // Auto & Vehicle Care (+6 -> 7 verified)
  ['Vikramaditya Rao', 'PitStop Doorstep Auto Care', 'Auto & Vehicle Care', 'Bengaluru', ['Bengaluru', 'JP Nagar', 'Banashankari'], 8, 500, 4.8, 27, 'Car battery jump-start, periodic oil service, and ceramic foam wash.', 'Doorstep Car Periodic Checkup', 500, 'Fluids, filters, brake pad, and battery health check.'],
  ['Imtiyaz Shaikh', 'Shaikh Two-Wheeler Garage', 'Auto & Vehicle Care', 'Belagavi', ['Belagavi', 'Nehru Nagar'], 9, 300, 4.7, 32, 'Scooter and motorcycle servicing, clutch tuning, and puncture assist.', 'Scooter Full Service & Wash', 300, 'Oil change, air filter clean, and brake tuning.'],
  ['Santosh Amin', 'Coastline Car Detailing', 'Auto & Vehicle Care', 'Mangaluru', ['Mangaluru', 'Ballalbagh'], 6, 750, 4.9, 21, '3M interior steam clean, headlight restoration, and wax polish.', 'Headlight Polish & Interior Steam', 750, 'Clarity restoration and cabin sanitization.'],
  ['Basavaraj Hiremath', 'Hiremath Wheel & AC Auto', 'Auto & Vehicle Care', 'Gadag', ['Gadag', 'Hubballi'], 7, 600, 4.6, 14, 'Car AC gas top-up, alternator check, and roadside battery help.', 'Car AC Cooling Check & Gas Top-Up', 600, 'Vent temperature test and refrigerant refill.'],
  ['Pradeep Gowda', 'Gowda Bike & EV Care', 'Auto & Vehicle Care', 'Mysuru', ['Mysuru', 'Hootagalli'], 5, 400, 4.7, 16, 'Electric scooter diagnostics, brake fluid bleed, and chain sprocket care.', 'EV Scooter Diagnostics & Tune-Up', 400, 'Controller check, brake pads, and tire pressure.'],
  ['Rakesh Pawar', 'Pawar Car Spa & Battery Assist', 'Auto & Vehicle Care', 'Dharwad', ['Dharwad', 'Hubballi'], 6, 450, 4.7, 15, 'Doorstep battery replacement check, wiper/bulb fix, and exterior foam wash.', 'Foam Wash & Battery Health Check', 450, 'Pressure foam wash and alternator voltage test.'],

  // Food & Catering (+6 -> 7 verified)
  ['Chef Madhuri Rao', 'SpiceRoute Boutique Catering', 'Food & Catering', 'Bengaluru', ['Bengaluru', 'Malleshwaram', 'Sadashivanagar'], 9, 1500, 4.9, 29, 'Live chaat counters, South Indian festive meals, and corporate lunch boxes.', 'House Party Buffet (15 Guests)', 1500, 'Curated 4-course veg menu with servingware.'],
  ['Nazeer Ahmed', 'Royal Deccan Kitchen', 'Food & Catering', 'Kalaburagi', ['Kalaburagi', 'Bidar'], 11, 1200, 4.8, 25, 'Authentic dum biryani handis, kebabs, and family celebration trays.', 'Family Dum Biryani Handi (10 Servings)', 1200, 'Slow-cooked biryani with raita and salan.'],
  ['Savita Kamath', 'Karavali Home Tiffins', 'Food & Catering', 'Mangaluru', ['Mangaluru', 'Udupi'], 7, 650, 4.8, 22, 'Coastal vegetarian home meals, neer dosa platters, and weekly tiffins.', 'Weekly Coastal Lunch Tiffin (5 Days)', 650, 'Freshly packed daily homestyle lunch.'],
  ['Rekha Kulkarni', 'Sattvic Festive Meals', 'Food & Catering', 'Belagavi', ['Belagavi', 'Dharwad'], 8, 900, 4.9, 19, 'No-onion-garlic pooja thalis, holige platters, and senior tiffin plans.', 'Traditional Pooja Thali (8 Guests)', 900, 'Festive menu with puran poli and kosambari.'],
  ['Clara Fernandes', 'Fernandes Artisan Bakery', 'Food & Catering', 'Mysuru', ['Mysuru', 'VV Mohalla'], 6, 750, 4.8, 24, 'Custom theme cakes, eggless brownies, and savory tea-time boxes.', 'Custom Celebration Cake (1 Kg)', 750, 'Freshly baked sponge with custom topper.'],
  ['Anitha Shenoy', 'Shenoy Millet & Healthy Tiffins', 'Food & Catering', 'Udupi', ['Udupi', 'Manipal'], 7, 600, 4.8, 20, 'High-protein millet lunch boxes, diabetic-friendly meals, and snack platters.', '5-Day Healthy Millet Tiffin Pack', 600, 'Nutritious daily lunch with fresh salads.'],

  // Legal & Finance (+7 -> 7 verified)
  ['Adv. Siddharth Rao', 'Rao Tax & Legal Advisory', 'Legal & Finance', 'Hubballi', ['Hubballi', 'Dharwad'], 11, 800, 4.9, 28, 'Income tax return filing, GST registration, rental agreements, and notary work.', 'ITR Filing & Tax Consultation', 800, 'Complete assessment and e-filing assistance.'],
  ['CA Vivek Deshpande', 'Deshpande & Co. Chartered Accountants', 'Legal & Finance', 'Bengaluru', ['Bengaluru', 'Basavanagudi', 'Jayanagar'], 12, 1200, 4.9, 35, 'Startup incorporation, GST monthly returns, and balance sheet audits.', 'GST Registration & Monthly Return', 1200, 'End-to-end GST portal filing and compliance.'],
  ['Adv. Farhan Qureshi', 'Qureshi Property & Legal Desk', 'Legal & Finance', 'Belagavi', ['Belagavi', 'Camp'], 9, 950, 4.8, 21, 'Property title verification, sale deed drafting, and affidavit attestation.', 'Property Document Verification', 950, 'Encumbrance review and legal opinion.'],
  ['Snehalata Pai', 'Pai Bookkeeping & Payroll', 'Legal & Finance', 'Mangaluru', ['Mangaluru', 'Udupi'], 7, 700, 4.7, 16, 'SME tally bookkeeping, TDS filing, and MSME Udyam registration.', 'MSME Udyam & TDS Filing', 700, 'Quick registration and quarterly TDS prep.'],
  ['Raghavendra Kulkarni', 'Kulkarni Mutual & Tax Planners', 'Legal & Finance', 'Mysuru', ['Mysuru', 'Kuvempunagar'], 8, 600, 4.8, 19, '80C tax-saving review, capital gains calculation, and retirement planning.', 'Tax-Saving & Capital Gains Review', 600, '1-on-1 portfolio tax optimization session.'],
  ['Adv. Shobha Patil', 'Patil Family & Notary Services', 'Legal & Finance', 'Kalaburagi', ['Kalaburagi', 'Vijayapura'], 10, 500, 4.7, 14, 'Rental agreements, power of attorney drafting, and name-change affidavits.', 'Rental Agreement & Affidavit Drafting', 500, 'Stamp paper drafting and verification.'],
  ['CA Harish Prabhu', 'Prabhu Audit & Compliance Hub', 'Legal & Finance', 'Udupi', ['Udupi', 'Mangaluru'], 9, 850, 4.8, 22, 'Freelancer tax filing, partnership deed review, and quarterly GST returns.', 'Freelancer ITR & GST Filing', 850, '44ADA presumptive tax filing and compliance check.'],

  // Movers & Packers (+7 -> 7 verified)
  ['Manoj Deshmukh', 'SafeShift Movers Hubballi', 'Movers & Packers', 'Hubballi', ['Hubballi', 'Dharwad', 'Gadag'], 8, 1200, 4.8, 26, 'Bubble-wrapped packing, tempo transport, and careful loading across twin cities.', '1BHK Local Shifting & Packing', 1800, 'Cartons, bubble wrap, and 3-helper loading crew.'],
  ['Suresh Yadav', 'MetroMove Logistics Bengaluru', 'Movers & Packers', 'Bengaluru', ['Bengaluru', 'Whitefield', 'Yelahanka'], 9, 1600, 4.7, 38, 'GPS-tracked mini-trucks, wardrobe boxes, and appliance dismantling.', '2BHK Apartment Relocation', 2800, 'Full packing, dismantling, and reassembly.'],
  ['Gopal Shetty', 'Coastal Express Packers', 'Movers & Packers', 'Mangaluru', ['Mangaluru', 'Udupi', 'Karwar'], 7, 1300, 4.8, 20, 'Moisture-proof packing for coastal shifting and intercity parcel transport.', 'Single Room / PG Shifting', 1300, 'Waterproof wrapping and doorstep delivery.'],
  ['Kiran Jadhav', 'Jadhav Tempo & Furniture Move', 'Movers & Packers', 'Belagavi', ['Belagavi', 'Kolhapur'], 6, 950, 4.6, 17, 'Same-day sofa, fridge, and office desk transport with padded blankets.', 'Single Appliance / Sofa Move', 950, 'Safe pickup and placement within city limits.'],
  ['Nagaraj Gowda', 'Heritage Movers Mysuru', 'Movers & Packers', 'Mysuru', ['Mysuru', 'Mandya', 'Bengaluru'], 10, 1500, 4.9, 24, 'Zero-damage glass crating, office IT shifting, and insured transit.', 'Office Desk & Workstation Shift', 1500, 'Anti-static wrap for monitors and office furniture.'],
  ['Imran Nadaf', 'Nadaf Cargo & Home Shift', 'Movers & Packers', 'Davangere', ['Davangere', 'Shivamogga', 'Hubballi'], 5, 1100, 4.7, 13, 'Two-wheeler crating and budget household relocation across central Karnataka.', 'Two-Wheeler Packing & Transport', 1100, 'Foam wrap and secure carrier transport.'],
  ['Vinod Patil', 'Patil Swift Shift & Storage', 'Movers & Packers', 'Kalaburagi', ['Kalaburagi', 'Bidar'], 7, 1350, 4.7, 15, 'Carton box supply, wardrobe packing, and safe inter-district household moving.', '1BHK Express Packing & Transit', 1350, 'Corrugated box packing and insured tempo move.'],

  // Pet Care (+7 -> 7 verified)
  ['Dr. Pooja Kamat', 'Paws & Whiskers Vet & Grooming', 'Pet Care', 'Dharwad', ['Dharwad', 'Hubballi'], 6, 450, 4.9, 25, 'Gentle dog and cat grooming, vaccination checkups, and home vet visits.', 'Full Dog Bath, Trim & Nail Clip', 650, 'Anti-tick shampoo bath, blow-dry, and nail care.'],
  ['Rohan Dsilva', 'HappyTails Dog Walking & Training', 'Pet Care', 'Bengaluru', ['Bengaluru', 'Indiranagar', 'Koramangala'], 5, 350, 4.8, 31, 'Daily leash walks, puppy obedience training, and behavior socialization.', '5-Day Morning Dog Walking Pack', 700, '45-minute GPS-tracked daily walks.'],
  ['Dr. Akshay Bhat', 'Coastal Pet Clinic & Home Care', 'Pet Care', 'Mangaluru', ['Mangaluru', 'Udupi'], 8, 500, 4.9, 22, 'At-home pet health checkups, deworming, and senior pet care.', 'At-Home Pet Vet Consultation', 500, 'Physical checkup and vaccination schedule review.'],
  ['Shilpa Kulkarni', 'CozyPaws Pet Boarding', 'Pet Care', 'Mysuru', ['Mysuru', 'Jayalakshmipuram'], 4, 550, 4.8, 18, 'Cage-free home boarding for dogs and cats with daily photo updates.', '24-Hour Cage-Free Pet Boarding', 550, 'Home meals, playtime, and evening walk.'],
  ['Sameer Naik', 'FurryFresh Mobile Grooming', 'Pet Care', 'Belagavi', ['Belagavi', 'Tilakwadi'], 5, 450, 4.7, 14, 'Doorstep grooming van with ear cleaning, deshedding, and paw balm.', 'Cat & Puppy Deshedding Session', 450, 'Gentle coat brushing and ear hygiene.'],
  ['Anitha Gowda', 'PetSitter Hubballi Care', 'Pet Care', 'Hubballi', ['Hubballi', 'Vidyanagar', 'Keshwapur'], 4, 300, 4.7, 12, 'Trusted drop-in pet feeding, litter care, and evening walks.', 'Drop-In Pet Feeding & Walk', 300, 'Fresh meal service and 30-minute play walk.'],
  ['Karthik Gowda', 'Hegde Dog Obedience & Groom', 'Pet Care', 'Shivamogga', ['Shivamogga', 'Davangere'], 6, 450, 4.8, 17, 'Basic puppy commands, leash manners, nail clipping, and medicated baths.', 'Puppy Obedience & Medicated Bath', 450, '45-minute training walk and coat wash.'],

  // Appliance Repair (+7 -> 7 verified)
  ['Imran Khan', 'CoolTech AC & Appliance Fix', 'Appliance Repair', 'Hubballi', ['Hubballi', 'Dharwad'], 9, 400, 4.8, 29, 'Split/window AC jet servicing, gas refill, refrigerator, and washer repair.', 'AC Jet Service & Filter Clean', 500, 'Indoor/outdoor coil foam wash and drain clear.'],
  ['Venkatesh Murthy', 'Murthy Washer & Fridge Care', 'Appliance Repair', 'Bengaluru', ['Bengaluru', 'BTM Layout', 'HSR Layout'], 10, 450, 4.9, 34, 'Front-load washing machine drum/PCB repair and inverter fridge fixes.', 'Front-Load Washer Diagnostics & Fix', 450, 'Drain pump check, spin balance, and error reset.'],
  ['Salim Mulla', 'PureDrop RO & Chimney Service', 'Appliance Repair', 'Belagavi', ['Belagavi', 'Shahapur'], 6, 350, 4.7, 20, 'RO membrane replacement, TDS calibration, and kitchen chimney service.', 'RO Water Purifier Filter & TDS Check', 350, 'Sediment filter clean and TDS testing.'],
  ['Dinesh Poojary', 'Coastal Appliance Solutions', 'Appliance Repair', 'Mangaluru', ['Mangaluru', 'Surathkal'], 7, 450, 4.8, 18, 'Microwave magnetron repair, geyser thermostat fix, and AC PCB service.', 'Geyser & Microwave Repair', 450, 'Heating element check and safety thermostat test.'],
  ['Ramesh Nayak', 'Nayak Chill & Freezer Tech', 'Appliance Repair', 'Mysuru', ['Mysuru', 'Vijayanagar'], 8, 500, 4.7, 16, 'Double-door refrigerator cooling fix, compressor relay, and gas charging.', 'Refrigerator Cooling & Relay Repair', 500, 'Thermostat check and gas pressure test.'],
  ['Sharanappa Patil', 'Patil Home Appliance Hub', 'Appliance Repair', 'Ballari', ['Ballari', 'Hospet'], 5, 350, 4.6, 11, 'Induction stove, mixer-grinder, ceiling fan, and air cooler servicing.', 'Induction & Small Appliance Repair', 350, 'Coil inspection and power board repair.'],
  ['Maheshwar Gowda', 'Gowda Chimney & Hob Tech', 'Appliance Repair', 'Dharwad', ['Dharwad', 'Hubballi'], 7, 400, 4.8, 19, 'Auto-clean kitchen chimney servicing, 4-burner gas hob repair, and RO check.', 'Kitchen Chimney & Gas Hob Service', 400, 'Blower degreasing and ignition spark repair.'],

  // Music & Art Coaching (+7 -> 7 verified)
  ['Anirudh Joshi', 'Swaralaya Music & Guitar Studio', 'Music & Art Coaching', 'Hubballi', ['Hubballi', 'Vidyanagar', 'Dharwad'], 8, 500, 4.9, 24, 'Acoustic/electric guitar, keyboard chords, and Trinity grade exam prep.', '1-on-1 Acoustic Guitar Session', 500, 'Chords, strumming patterns, and song practice.'],
  ['Vidushi Meenakshi Rao', 'Raaga Hindustani & Carnatic Academy', 'Music & Art Coaching', 'Bengaluru', ['Bengaluru', 'Basavanagudi', 'Malleswaram'], 14, 650, 4.9, 37, 'Classical vocal training, voice culture, and harmonium basics for all ages.', 'Classical Vocal & Voice Culture Class', 650, '60-minute raga alapana and rhythm training.'],
  ['Sneha Shenoy', 'Palette & Brush Art Studio', 'Music & Art Coaching', 'Mangaluru', ['Mangaluru', 'Bejai'], 7, 450, 4.8, 21, 'Watercolor, charcoal sketching, acrylic canvas, and kids creative drawing.', 'Watercolor & Sketching Workshop', 450, '90-minute guided painting session.'],
  ['Kavya Gowda', 'NatyaKala Dance & Bharatanatyam', 'Music & Art Coaching', 'Mysuru', ['Mysuru', 'Saraswathipuram'], 9, 550, 4.9, 26, 'Bharatanatyam adavus, semi-classical choreography, and annual stage prep.', 'Bharatanatyam & Semi-Classical Class', 550, 'Posture, mudras, and rhythm coaching.'],
  ['Prashant Kulkarni', 'Tabla & Flute Rhythm School', 'Music & Art Coaching', 'Dharwad', ['Dharwad', 'Hubballi'], 10, 500, 4.8, 19, 'Hindustani tabla taal training and bamboo flute basics at home or online.', 'Tabla & Rhythm Foundation Class', 500, 'Hand placement and teen-taal composition.'],
  ['Aishwarya Deshmukh', 'CraftBox Calligraphy & Clay Art', 'Music & Art Coaching', 'Belagavi', ['Belagavi', 'Tilakwadi'], 5, 400, 4.7, 14, 'Brush calligraphy, mandala art, and clay modeling classes for kids.', 'Mandala & Calligraphy Session', 400, 'Relaxing guided lettering and art class.'],
  ['Raghavendra Bhat', 'Bhat Violin & Sketch Academy', 'Music & Art Coaching', 'Udupi', ['Udupi', 'Manipal'], 8, 500, 4.8, 16, 'Carnatic violin fundamentals, pencil portrait shading, and weekend art camps.', 'Violin Basics & Portrait Sketching', 500, '60-minute individual music or sketching lesson.'],
  ['Shraddha Kulkarni', 'Sangeet Sadhana Vocal Studio', 'Music & Art Coaching', 'Hubballi', ['Hubballi', 'Vidyanagar', 'Deshpande Nagar'], 7, 450, 4.9, 26, 'Classical and light vocal training, harmonium accompaniment, and sugama sangeeta.', 'Light & Classical Vocal Coaching', 450, '60-minute vocal warmups, swara practice, and song coaching.', 'december-all'],
  ['Varun Deshpande', 'NoteCraft Piano & Keyboard Lab', 'Music & Art Coaching', 'Hubballi', ['Hubballi', 'Keshwapur', 'Unkal'], 6, 500, 4.8, 21, 'Electronic keyboard, piano chords, staff notation, and instrumental arrangements.', 'Keyboard & Piano Chords Class', 500, 'Hands-on chord progression and melody session.', 'december-all'],
  ['Meghana Patil', 'Rangoli & Canvas Fine Arts', 'Music & Art Coaching', 'Hubballi', ['Hubballi', 'Gokul Road', 'Vidyanagar'], 5, 400, 4.8, 18, 'Acrylic painting, oil pastels, portrait sketching, and school art portfolio guidance.', 'Acrylic Painting & Sketching Class', 400, 'Guided 90-minute canvas and shading workshop.', 'december-all'],
  ['Nikhil Nadkarni', 'Nadkarni Flute & Bansuri Gurukul', 'Music & Art Coaching', 'Hubballi', ['Hubballi', 'Deshpande Nagar', 'Navanagar'], 9, 550, 4.9, 23, 'Hindustani bamboo flute (bansuri) fingering, breath control, and raga improvisation.', '1-on-1 Bansuri Flute Training', 550, 'Breath control, sargam, and raga alankar session.', 'december-all'],
  ['Tejaswini Joshi', 'NrityaTarang Kathak & Folk Dance', 'Music & Art Coaching', 'Hubballi', ['Hubballi', 'Keshwapur', 'Shirur Park'], 8, 600, 4.9, 27, 'Kathak tatkar, graceful choreography, and cultural or wedding dance preparation.', 'Kathak & Semi-Classical Dance', 600, '60-minute footwork, mudras, and choreography session.', 'december-all'],
  ['Rohan Kulkarni', 'BeatBox Drums & Percussion Hub', 'Music & Art Coaching', 'Hubballi', ['Hubballi', 'Vidyanagar', 'Gokul Road'], 6, 500, 4.7, 15, 'Acoustic drums, cajon, djembe rhythm grooves, and live band timing workshops.', 'Drums & Cajon Rhythm Coaching', 500, 'Rudiments, beat patterns, and tempo training.', 'december-all'],
  ['Pallavi Bhat', 'KalaKriti Craft & Calligraphy', 'Music & Art Coaching', 'Hubballi', ['Hubballi', 'Navanagar', 'Unkal'], 4, 350, 4.8, 16, 'Brush calligraphy, terracotta clay craft, mandala art, and kids creative workshops.', 'Calligraphy & Creative Craft Workshop', 350, 'Relaxing hand-lettering and craft session.', 'december-all']
];

function buildDecemberAllSlots() {
  const slots = [];
  const times = ['Morning', 'Afternoon', 'Evening'];
  for (let day = 1; day <= 31; day++) {
    const dateStr = '2026-12-' + String(day).padStart(2, '0');
    times.forEach(function(time) {
      slots.push({ date: dateStr, time: time });
    });
  }
  return slots;
}

function appendRegionalProviders(db) {
  const catIdByName = {};
  db.categories.forEach(function(c) { catIdByName[c.name] = c.id; });

  const decemberAllSlots = buildDecemberAllSlots();

  let nextUserId = Math.max(200, ...db.users.map(function(u) { return u.id; })) + 1;
  let nextProviderId = Math.max(0, ...db.providers.map(function(p) { return p.id; })) + 1;
  let nextServiceId = Math.max(0, ...db.services.map(function(s) { return s.id; })) + 1;

  REGIONAL_PROVIDER_SEEDS.forEach(function(row) {
    const [
      name, businessName, categoryName, location, serviceArea,
      experience, startingPrice, rating, totalReviews, description,
      serviceName, servicePrice, serviceDesc
    ] = row;

    const pid = nextProviderId++;
    const uid = nextUserId++;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '');
    const email = slug + '.' + pid + '@example.com';
    const phone = String(9876510000 + pid);

    db.users.push({
      id: uid,
      name: name,
      email: email,
      phone: phone,
      password: 'password123',
      role: 'provider',
      providerId: pid
    });

    db.providers.push({
      id: pid,
      userId: uid,
      name: name,
      businessName: businessName,
      categories: [categoryName],
      category: categoryName,
      location: location,
      serviceArea: serviceArea,
      experience: experience,
      experienceLabel: experience + ' Years',
      startingPrice: startingPrice,
      rating: rating,
      totalReviews: totalReviews,
      verificationStatus: 'verified',
      isActive: true,
      description: description,
      availableSlots: decemberAllSlots.map(function(s) { return { date: s.date, time: s.time }; })
    });

    db.services.push({
      id: nextServiceId++,
      providerId: pid,
      categoryId: catIdByName[categoryName] || 1,
      categoryName: categoryName,
      serviceName: serviceName,
      price: servicePrice,
      description: serviceDesc
    });
  });
}

function mergeLegacyDemoDb(targetDb, legacyRaw) {
  try {
    const legacy = JSON.parse(legacyRaw);
    if (!legacy || typeof legacy !== 'object') return;

    const existingCatNames = new Set(targetDb.categories.map(function(c) { return (c.name || '').toLowerCase(); }));
    let nextCatId = Math.max(0, ...targetDb.categories.map(function(c) { return c.id; })) + 1;
    (legacy.categories || []).forEach(function(cat) {
      if (cat && cat.name && !existingCatNames.has(cat.name.toLowerCase())) {
        targetDb.categories.push(Object.assign({}, cat, { id: nextCatId++ }));
        existingCatNames.add(cat.name.toLowerCase());
      }
    });

    const existingEmails = new Set(targetDb.users.map(function(u) { return (u.email || '').toLowerCase(); }));
    const existingProvIdByKey = {};
    targetDb.providers.forEach(function(p) {
      existingProvIdByKey[((p.name || '') + '|' + (p.businessName || '')).toLowerCase()] = p.id;
    });
    let nextUserId = Math.max(0, ...targetDb.users.map(function(u) { return u.id; })) + 1;
    let nextProvId = Math.max(0, ...targetDb.providers.map(function(p) { return p.id; })) + 1;
    let nextSvcId = Math.max(0, ...targetDb.services.map(function(s) { return s.id; })) + 1;
    const provIdMap = {};

    (legacy.providers || []).forEach(function(prov) {
      if (!prov) return;
      const key = ((prov.name || '') + '|' + (prov.businessName || '')).toLowerCase();
      if (existingProvIdByKey[key]) {
        provIdMap[prov.id] = existingProvIdByKey[key];
      } else {
        const newPid = nextProvId++;
        provIdMap[prov.id] = newPid;
        existingProvIdByKey[key] = newPid;
        targetDb.providers.push(Object.assign({}, prov, { id: newPid }));
      }
    });

    (legacy.users || []).forEach(function(user) {
      if (user && user.email && !existingEmails.has(user.email.toLowerCase())) {
        const mappedPid = user.providerId && provIdMap[user.providerId] ? provIdMap[user.providerId] : user.providerId;
        targetDb.users.push(Object.assign({}, user, { id: nextUserId++, providerId: mappedPid || null }));
        existingEmails.add(user.email.toLowerCase());
      }
    });

    const catIdByName = {};
    targetDb.categories.forEach(function(c) { catIdByName[(c.name || '').toLowerCase()] = c.id; });
    const existingSvcKeys = new Set(targetDb.services.map(function(s) {
      return s.providerId + '|' + (s.serviceName || '').toLowerCase();
    }));
    (legacy.services || []).forEach(function(svc) {
      if (!svc) return;
      const mappedPid = provIdMap[svc.providerId] || svc.providerId;
      const svcKey = mappedPid + '|' + (svc.serviceName || '').toLowerCase();
      if (!existingSvcKeys.has(svcKey)) {
        const catId = catIdByName[(svc.categoryName || '').toLowerCase()] || svc.categoryId || 1;
        targetDb.services.push(Object.assign({}, svc, { id: nextSvcId++, providerId: mappedPid, categoryId: catId }));
        existingSvcKeys.add(svcKey);
      }
    });
  } catch (_) {}
}

function ensureProviderServiceRequests(db) {
  const customers = (db.users || []).filter(function(u) { return u && u.role === 'customer'; });
  if (!customers.length || !Array.isArray(db.providers)) return;

  db.requests = Array.isArray(db.requests) ? db.requests : [];
  const servicesByProv = {};
  (db.services || []).forEach(function(s) {
    if (!servicesByProv[s.providerId]) servicesByProv[s.providerId] = [];
    servicesByProv[s.providerId].push(s);
  });

  const existingByProv = {};
  const usedSlotByProv = new Set();
  let maxReqId = 0;
  db.requests.forEach(function(r) {
    if (r.id > maxReqId) maxReqId = r.id;
    existingByProv[r.providerId] = (existingByProv[r.providerId] || 0) + 1;
    if (r.preferredDate && r.preferredTime) {
      usedSlotByProv.add(r.providerId + '|' + r.preferredDate + '|' + r.preferredTime);
    }
  });

  const remoteCategories = new Set([
    'Education', 'Creative Services', 'Technical Services', 'Legal & Finance', 'Music & Art Coaching'
  ]);
  const noteTemplates = [
    function(svc, area) { return 'Need ' + svc + ' at ' + area + '. Please confirm availability for this slot.'; },
    function(svc, area) { return 'Looking for a reliable ' + svc + ' session near ' + area + ' with all required setup.'; },
    function(svc, area) { return 'Booking ' + svc + ' for our household/family in ' + area + ' on the preferred date.'; },
    function(svc, area) { return 'Follow-up request for ' + svc + ' in ' + area + '; flexible on exact arrival window.'; }
  ];
  const fallbackTimes = ['Morning', 'Afternoon', 'Evening'];
  const statusCycles = [
    ['pending', 'accepted', 'completed', 'pending'],
    ['accepted', 'completed', 'pending', 'accepted'],
    ['completed', 'pending', 'accepted', 'completed'],
    ['pending', 'completed', 'accepted', 'rejected']
  ];
  const targetPerProvider = 4;

  db.providers.forEach(function(prov, pIdx) {
    const existingCount = existingByProv[prov.id] || 0;
    const needed = Math.max(0, targetPerProvider - existingCount);
    if (needed === 0) return;

    const provServices = servicesByProv[prov.id] || [];
    const primaryCat = (prov.categories && prov.categories[0]) || prov.category || 'General Service';
    const slots = Array.isArray(prov.availableSlots) ? prov.availableSlots : [];
    const areas = Array.isArray(prov.serviceArea) && prov.serviceArea.length ? prov.serviceArea : [prov.location || 'Hubballi'];
    const city = prov.location || 'Hubballi';
    const cycle = statusCycles[pIdx % statusCycles.length];

    let slotOffset = 0;
    for (let k = 0; k < needed; k++) {
      const cust = customers[(pIdx * 3 + existingCount + k) % customers.length];
      const svcObj = provServices.length ? provServices[(existingCount + k) % provServices.length] : null;
      const svcName = svcObj ? svcObj.serviceName : (primaryCat + ' Consultation');
      const svcId = svcObj ? svcObj.id : 1;

      let chosenDate = '';
      let chosenTime = '';
      // Prefer provider's advertised slots without reusing an already-booked slot
      while (slotOffset < slots.length) {
        const candidate = slots[slotOffset++];
        const key = prov.id + '|' + candidate.date + '|' + candidate.time;
        if (!usedSlotByProv.has(key)) {
          chosenDate = candidate.date;
          chosenTime = candidate.time;
          usedSlotByProv.add(key);
          break;
        }
      }
      if (!chosenDate) {
        let dayNum = 10 + ((pIdx + k * 5) % 18);
        for (let attempt = 0; attempt < 25; attempt++) {
          const d = '2026-12-' + String(dayNum).padStart(2, '0');
          const t = fallbackTimes[(pIdx + k + attempt) % fallbackTimes.length];
          const key = prov.id + '|' + d + '|' + t;
          if (!usedSlotByProv.has(key)) {
            chosenDate = d;
            chosenTime = t;
            usedSlotByProv.add(key);
            break;
          }
          dayNum = (dayNum % 28) + 1;
        }
      }

      const area = areas[(existingCount + k) % areas.length];
      const fullLoc = area.toLowerCase() === city.toLowerCase() ? city : (area + ', ' + city);
      const status = cycle[(existingCount + k) % cycle.length];
      const serviceMode = (remoteCategories.has(primaryCat) && (k % 2 === 1)) ? 'Remote' : 'On-site';
      const subDay = Math.max(1, Math.min(17, Number(chosenDate.slice(-2)) - 3));
      const submittedOn = '2026-12-' + String(subDay).padStart(2, '0');

      db.requests.push({
        id: ++maxReqId,
        customerId: cust.id,
        customerName: cust.name,
        providerId: prov.id,
        providerName: prov.name,
        serviceId: svcId,
        service: svcName,
        preferredDate: chosenDate,
        preferredTime: chosenTime,
        location: fullLoc,
        serviceMode: serviceMode,
        description: noteTemplates[(pIdx + k) % noteTemplates.length](svcName, area),
        submittedOn: submittedOn,
        status: status,
        hasReview: false,
        rating: null
      });
    }
  });
}

function ensureAllDecemberSlots(db) {
  const decemberAllSlots = buildDecemberAllSlots();
  (db.providers || []).forEach(function(p) {
    p.availableSlots = decemberAllSlots.map(function(s) { return { date: s.date, time: s.time }; });
  });
}

function getDemoDb() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  const initial = createInitialDemoDb();
  appendRegionalProviders(initial);
  const legacyKeys = [
    'sm_demo_db_v7',
    'sm_demo_db_v6',
    'sm_demo_db_v5',
    'sm_demo_db_v4',
    'sm_demo_db_v3',
    'sm_demo_db_v2'
  ];
  let legacyRaw = null;
  for (let i = 0; i < legacyKeys.length; i++) {
    legacyRaw = localStorage.getItem(legacyKeys[i]);
    if (legacyRaw) break;
  }
  if (legacyRaw) {
    mergeLegacyDemoDb(initial, legacyRaw);
  }
  ensureAllDecemberSlots(initial);
  ensureProviderServiceRequests(initial);
  legacyKeys.forEach(function(oldKey) {
    try { localStorage.removeItem(oldKey); } catch (_) {}
  });
  saveDemoDb(initial);
  return initial;
}

function saveDemoDb(db) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
}

function enrichProviderForUi(p) {
  const slots = Array.isArray(p.availableSlots) ? p.availableSlots : [];
  return Object.assign({}, p, {
    availableDates: [...new Set(slots.map(s => s.date))],
    availableTimes: [...new Set(slots.map(s => s.time))]
  });
}

function buildDemoRankingScore(provider, filters) {
  const kw = (filters.keyword || '').toLowerCase();
  const textBlob = [
    provider.name,
    provider.businessName,
    provider.description,
    (provider.categories || []).join(' ')
  ].join(' ').toLowerCase();

  const matchScore = !kw ? 88 : (textBlob.includes(kw) ? 95 : 72);
  const ratingScore = Math.min(100, Math.round(((Number(provider.rating) || 4) / 5) * 100));
  const expScore = Math.min(100, 50 + (Number(provider.experience) || 1) * 6);
  const loc = (filters.location || '').toLowerCase();
  const locMatch = !loc || (provider.location || '').toLowerCase().includes(loc) ||
    (provider.serviceArea || []).some(a => a.toLowerCase().includes(loc));
  const locScore = locMatch ? 95 : 60;
  const budget = Number(filters.budget) || provider.startingPrice || 1000;
  const priceScore = provider.startingPrice <= budget
    ? Math.min(100, Math.round(70 + ((budget - provider.startingPrice) / Math.max(budget, 1)) * 30))
    : 40;
  const slots = Array.isArray(provider.availableSlots) ? provider.availableSlots : [];
  const slotMatch = (!filters.date && !filters.time) || slots.some(s =>
    (!filters.date || s.date === filters.date) && (!filters.time || s.time === filters.time)
  );
  const availScore = slotMatch ? 96 : 65;

  const breakdown = [
    { label: 'Service Match (M)', score: matchScore, weight: '0.30', contribution: matchScore * 0.30 },
    { label: 'Customer Rating (R)', score: ratingScore, weight: '0.25', contribution: ratingScore * 0.25 },
    { label: 'Experience (E)', score: expScore, weight: '0.15', contribution: expScore * 0.15 },
    { label: 'Location Fit (L)', score: locScore, weight: '0.15', contribution: locScore * 0.15 },
    { label: 'Budget Fit (P)', score: priceScore, weight: '0.10', contribution: priceScore * 0.10 },
    { label: 'Availability (A)', score: availScore, weight: '0.05', contribution: availScore * 0.05 }
  ];
  const total = breakdown.reduce((sum, item) => sum + item.contribution, 0);

  return {
    total: Number(total.toFixed(1)),
    note: 'Preview ranking computed locally in DEMO_MODE',
    breakdown
  };
}

async function handleDemoApiRequest(endpoint, method, data) {
  const db = getDemoDb();
  const sessionUser = typeof getSessionUser === 'function' ? getSessionUser() : null;

  // AUTH
  if (endpoint === '/login' && method === 'POST') {
    const email = (data.email || '').trim().toLowerCase();
    const user = db.users.find(u => u.email.toLowerCase() === email && u.role === data.role);
    if (!user || user.password !== data.password) {
      throw new Error('Invalid email, password, or role. Demo accounts: priya@example.com / password123 (Customer), ramesh@example.com / password123 (Provider), admin@servicematch.com / admin123 (Admin).');
    }
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      providerId: user.providerId || null,
      token: 'demo-jwt-' + user.role + '-' + user.id
    };
  }

  if (endpoint === '/register' && method === 'POST') {
    const email = (data.email || '').trim().toLowerCase();
    if (db.users.some(u => u.email.toLowerCase() === email)) {
      throw new Error('An account with this email already exists.');
    }
    const nextUserId = Math.max(0, ...db.users.map(u => u.id)) + 1;
    let providerId = null;
    if (data.role === 'provider') {
      providerId = Math.max(0, ...db.providers.map(p => p.id)) + 1;
      const cats = Array.isArray(data.categories) && data.categories.length ? data.categories : ['Home Services'];
      db.providers.push({
        id: providerId,
        userId: nextUserId,
        name: data.name,
        businessName: data.name + ' Services',
        categories: cats,
        category: cats[0],
        location: 'Hubballi',
        serviceArea: ['Hubballi'],
        experience: 1,
        experienceLabel: '1 Year',
        startingPrice: 500,
        rating: 0,
        totalReviews: 0,
        verificationStatus: 'pending',
        isActive: true,
        description: 'New registered provider awaiting admin verification.',
        availableSlots: []
      });
    }
    const newUser = {
      id: nextUserId,
      name: data.name,
      email: data.email.trim(),
      phone: data.phone || '',
      password: data.password,
      role: data.role,
      providerId
    };
    db.users.push(newUser);
    saveDemoDb(db);
    return { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, providerId };
  }

  if (endpoint === '/me' && method === 'GET') {
    if (!sessionUser) throw new Error('Not authenticated');
    const u = db.users.find(item => item.id === sessionUser.id) || sessionUser;
    return { id: u.id, name: u.name, email: u.email, phone: u.phone || '', role: u.role, providerId: u.providerId || null };
  }

  // CATEGORIES
  if (endpoint === '/categories' && method === 'GET') {
    return db.categories.filter(c => c.isActive);
  }
  if (endpoint === '/admin/categories' && method === 'GET') {
    return db.categories;
  }
  if (endpoint === '/admin/categories' && method === 'POST') {
    const nextId = Math.max(0, ...db.categories.map(c => c.id)) + 1;
    const cat = { id: nextId, name: data.name, description: data.description || '', isActive: true };
    db.categories.push(cat);
    db.logs.push({ timestamp: new Date().toISOString(), action: 'Added category', target: cat.name });
    saveDemoDb(db);
    return cat;
  }
  let match = endpoint.match(/^\/admin\/categories\/(\d+)$/);
  if (match && method === 'PATCH') {
    const cat = db.categories.find(c => c.id === Number(match[1]));
    if (!cat) throw new Error('Category not found');
    cat.name = data.name;
    cat.description = data.description || '';
    db.logs.push({ timestamp: new Date().toISOString(), action: 'Updated category', target: cat.name });
    saveDemoDb(db);
    return cat;
  }
  match = endpoint.match(/^\/admin\/categories\/(\d+)\/status$/);
  if (match && method === 'PATCH') {
    const cat = db.categories.find(c => c.id === Number(match[1]));
    if (!cat) throw new Error('Category not found');
    cat.isActive = Boolean(data.isActive);
    db.logs.push({ timestamp: new Date().toISOString(), action: 'Toggled category status', target: cat.name });
    saveDemoDb(db);
    return cat;
  }

  // PROVIDERS & SEARCH
  if (endpoint === '/providers/verified' && method === 'GET') {
    return db.providers.filter(p => p.verificationStatus === 'verified' && p.isActive).map(enrichProviderForUi);
  }
  if (endpoint === '/providers/search' && method === 'POST') {
    const f = data || {};
    const kw = (f.keyword || '').toLowerCase();
    const loc = (f.location || '').toLowerCase();
    const budget = Number(f.budget);

    const matched = db.providers
      .filter(p => p.verificationStatus === 'verified' && p.isActive)
      .filter(p => {
        if (f.category && !(p.categories || []).includes(f.category) && p.category !== f.category) return false;
        if (Number.isFinite(budget) && budget > 0 && Number(p.startingPrice) > budget) return false;
        if (loc) {
          const inLoc = (p.location || '').toLowerCase().includes(loc) ||
            (p.serviceArea || []).some(a => a.toLowerCase().includes(loc));
          if (!inLoc) return false;
        }
        if (kw) {
          const provSvcs = db.services.filter(s => s.providerId === p.id).map(s => s.serviceName).join(' ');
          const blob = [p.name, p.businessName, p.description, (p.categories || []).join(' '), provSvcs].join(' ').toLowerCase();
          if (!blob.includes(kw)) return false;
        }
        return true;
      })
      .map(p => {
        const enriched = enrichProviderForUi(p);
        enriched.rankingScore = buildDemoRankingScore(p, f);
        return enriched;
      })
      .sort((a, b) => b.rankingScore.total - a.rankingScore.total);

    return matched;
  }

  match = endpoint.match(/^\/providers\/(\d+)$/);
  if (match && method === 'GET') {
    const p = db.providers.find(item => item.id === Number(match[1]));
    if (!p) throw new Error('Provider not found');
    return enrichProviderForUi(p);
  }
  if (match && method === 'PATCH') {
    const p = db.providers.find(item => item.id === Number(match[1]));
    if (!p) throw new Error('Provider not found');
    if (data.isActive !== undefined) {
      p.isActive = Boolean(data.isActive);
      db.logs.push({ timestamp: new Date().toISOString(), action: p.isActive ? 'Reactivated provider' : 'Suspended provider', target: p.name });
    } else {
      p.businessName = data.businessName;
      p.experience = Number(data.experience);
      p.experienceLabel = p.experience + ' Years';
      p.startingPrice = Number(data.startingPrice);
      p.location = data.location;
      p.description = data.description;
    }
    saveDemoDb(db);
    return enrichProviderForUi(p);
  }

  match = endpoint.match(/^\/providers\/(\d+)\/verification$/);
  if (match && method === 'PATCH') {
    const p = db.providers.find(item => item.id === Number(match[1]));
    if (!p) throw new Error('Provider not found');
    p.verificationStatus = data.verificationStatus;
    db.logs.push({ timestamp: new Date().toISOString(), action: 'Updated verification to ' + p.verificationStatus, target: p.name });
    saveDemoDb(db);
    return enrichProviderForUi(p);
  }

  match = endpoint.match(/^\/providers\/(\d+)\/availability$/);
  if (match && method === 'PATCH') {
    const p = db.providers.find(item => item.id === Number(match[1]));
    if (!p) throw new Error('Provider not found');
    p.availableSlots = Array.isArray(data.slots) ? data.slots : [];
    saveDemoDb(db);
    return enrichProviderForUi(p);
  }

  match = endpoint.match(/^\/providers\/(\d+)\/services$/);
  if (match && method === 'GET') {
    return db.services.filter(s => s.providerId === Number(match[1]));
  }
  if (match && method === 'POST') {
    const pid = Number(match[1]);
    const cat = db.categories.find(c => c.id === Number(data.categoryId));
    const nextId = Math.max(0, ...db.services.map(s => s.id)) + 1;
    const svc = {
      id: nextId,
      providerId: pid,
      categoryId: Number(data.categoryId),
      categoryName: cat ? cat.name : 'General',
      serviceName: data.serviceName,
      price: Number(data.price),
      description: data.description || ''
    };
    db.services.push(svc);
    saveDemoDb(db);
    return svc;
  }

  match = endpoint.match(/^\/services\/(\d+)$/);
  if (match && method === 'PATCH') {
    const svc = db.services.find(s => s.id === Number(match[1]));
    if (!svc) throw new Error('Service not found');
    const cat = db.categories.find(c => c.id === Number(data.categoryId));
    svc.categoryId = Number(data.categoryId);
    svc.categoryName = cat ? cat.name : svc.categoryName;
    svc.serviceName = data.serviceName;
    svc.price = Number(data.price);
    svc.description = data.description || '';
    saveDemoDb(db);
    return svc;
  }
  if (match && method === 'DELETE') {
    db.services = db.services.filter(s => s.id !== Number(match[1]));
    saveDemoDb(db);
    return null;
  }

  match = endpoint.match(/^\/providers\/(\d+)\/reviews$/);
  if (match && method === 'GET') {
    return db.reviews.filter(r => r.providerId === Number(match[1]));
  }

  // CUSTOMERS & REQUESTS
  match = endpoint.match(/^\/customers\/(\d+)$/);
  if (match && method === 'PATCH') {
    const u = db.users.find(item => item.id === Number(match[1]));
    if (!u) throw new Error('Customer not found');
    if (data.newPassword && data.oldPassword !== u.password) {
      throw new Error('Current password is incorrect.');
    }
    u.name = data.name;
    u.email = data.email;
    u.phone = data.phone || '';
    if (data.newPassword) u.password = data.newPassword;
    saveDemoDb(db);
    return { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role };
  }

  match = endpoint.match(/^\/customers\/(\d+)\/requests$/);
  if (match && method === 'GET') {
    return db.requests.filter(r => r.customerId === Number(match[1]));
  }

  match = endpoint.match(/^\/providers\/(\d+)\/requests$/);
  if (match && method === 'GET') {
    return db.requests.filter(r => r.providerId === Number(match[1]));
  }

  if (endpoint === '/requests' && method === 'POST') {
    const prov = db.providers.find(p => p.id === Number(data.providerId));
    const nextId = Math.max(0, ...db.requests.map(r => r.id)) + 1;
    const req = {
      id: nextId,
      customerId: sessionUser ? sessionUser.id : 101,
      customerName: sessionUser ? sessionUser.name : 'Priya Sharma',
      providerId: Number(data.providerId),
      providerName: prov ? prov.name : 'Provider',
      serviceId: Number(data.serviceId),
      service: data.service,
      preferredDate: data.preferredDate,
      preferredTime: data.preferredTime,
      location: data.location,
      serviceMode: data.serviceMode,
      description: data.description,
      submittedOn: new Date().toISOString().slice(0, 10),
      status: 'pending',
      hasReview: false,
      rating: null
    };
    db.requests.unshift(req);
    saveDemoDb(db);
    return req;
  }

  match = endpoint.match(/^\/requests\/(\d+)$/);
  if (match && method === 'PATCH') {
    const req = db.requests.find(r => r.id === Number(match[1]));
    if (!req) throw new Error('Request not found');
    if (data.status === 'accepted') {
      const conflict = db.requests.some(r =>
        r.id !== req.id &&
        r.providerId === req.providerId &&
        r.status === 'accepted' &&
        r.preferredDate === req.preferredDate &&
        r.preferredTime === req.preferredTime
      );
      if (conflict) {
        throw new Error('Booking conflict (FR21): You already have an accepted request at this date and time slot.');
      }
    }
    req.status = data.status;
    saveDemoDb(db);
    return req;
  }

  // REVIEWS & REPORTS
  if (endpoint === '/reviews' && method === 'POST') {
    const req = db.requests.find(r => r.id === Number(data.requestId));
    if (!req) throw new Error('Request not found');
    if (req.status !== 'completed') throw new Error('Only completed requests can be reviewed.');
    if (req.hasReview) throw new Error('You have already reviewed this request.');

    req.hasReview = true;
    req.rating = Number(data.rating);
    const nextId = Math.max(0, ...db.reviews.map(r => r.id)) + 1;
    const rev = {
      id: nextId,
      providerId: req.providerId,
      requestId: req.id,
      customerName: req.customerName,
      rating: Number(data.rating),
      comment: data.comment
    };
    db.reviews.push(rev);

    const prov = db.providers.find(p => p.id === req.providerId);
    if (prov) {
      const provRevs = db.reviews.filter(r => r.providerId === prov.id);
      prov.totalReviews = provRevs.length;
      prov.rating = Number((provRevs.reduce((s, r) => s + r.rating, 0) / provRevs.length).toFixed(1));
    }
    saveDemoDb(db);
    return rev;
  }

  if (endpoint === '/reports' && method === 'POST') {
    const nextId = Math.max(0, ...db.reports.map(r => r.id)) + 1;
    const rep = {
      id: nextId,
      type: data.type,
      targetId: data.targetId,
      reason: data.reason,
      reporter: sessionUser ? sessionUser.name : 'User',
      reporterId: sessionUser ? sessionUser.id : null,
      status: 'pending'
    };
    db.reports.push(rep);
    saveDemoDb(db);
    return rep;
  }

  if (endpoint === '/reports' && method === 'GET') {
    return db.reports.filter(r => !r.status || r.status === 'pending');
  }

  match = endpoint.match(/^\/reports\/(\d+)$/);
  if (match && method === 'PATCH') {
    const rep = db.reports.find(r => r.id === Number(match[1]));
    if (!rep) throw new Error('Report not found');
    rep.status = data.action === 'removeContent' ? 'removed' : 'dismissed';
    db.logs.push({ timestamp: new Date().toISOString(), action: 'Resolved report (' + rep.status + ')', target: rep.type + ' #' + rep.targetId });
    saveDemoDb(db);
    return rep;
  }

  // ADMIN OVERVIEW
  if (endpoint === '/admin/providers' && method === 'GET') {
    return db.providers.map(enrichProviderForUi);
  }
  if (endpoint === '/admin/requests' && method === 'GET') {
    return db.requests;
  }
  if (endpoint === '/admin/activity-logs' && method === 'GET') {
    return db.logs;
  }

  throw new Error('Demo endpoint not implemented: ' + method + ' ' + endpoint);
}

/* ----------------------------------------------------------
  SECTION 2: SHARED HTTP REQUEST HELPER
   ---------------------------------------------------------- */
async function sendApiRequest(endpoint, method, data) {
  if (DEMO_MODE) {
    return await handleDemoApiRequest(endpoint, method, data);
  }

  const url = API_BASE_URL + endpoint;
  const user = typeof getSessionUser === 'function' ? getSessionUser() : null;
  const headers = { 'Accept': 'application/json' };

  if (data !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (user && user.token) {
    headers['Authorization'] = 'Bearer ' + user.token;
  }

  const options = { method, headers };
  if (data !== undefined) {
    options.body = JSON.stringify(data);
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch (networkErr) {
    throw new Error('Unable to reach the ServiceMatch server. Please ensure the backend is running on http://localhost:8080.');
  }

  const contentType = response.headers.get('content-type') || '';
  let body = null;
  if (response.status !== 204) {
    if (contentType.includes('application/json')) {
      body = await response.json().catch(() => null);
    } else {
      const text = await response.text().catch(() => '');
      if (text) {
        try {
          body = JSON.parse(text);
        } catch (_) {
          body = { message: text };
        }
      }
    }
  }

  if (response.status === 401 && endpoint !== '/login' && endpoint !== '/register') {
    localStorage.removeItem('sm_session');
    const msg = (body && body.message) ? body.message : 'Your session has expired. Please log in again.';
    if (window.location.pathname.includes('/pages/')) {
      alert(msg);
      window.location.href = '../index.html';
    }
    throw new Error(msg);
  }

  if (!response.ok) {
    const msg = (body && body.message)
      ? body.message
      : (response.statusText || (method + ' ' + endpoint + ' failed (' + response.status + ')'));
    throw new Error(msg);
  }

  return body;
}

function sendGetRequest(endpoint) {
  return sendApiRequest(endpoint, 'GET');
}

function sendPostRequest(endpoint, data) {
  return sendApiRequest(endpoint, 'POST', data);
}

function sendPatchRequest(endpoint, data) {
  return sendApiRequest(endpoint, 'PATCH', data);
}

function sendDeleteRequest(endpoint) {
  return sendApiRequest(endpoint, 'DELETE');
}

/* ----------------------------------------------------------
  SECTION 3: AUTH & ACCOUNT APIs
   ---------------------------------------------------------- */
async function loginUser(email, password, role) {
  return await sendPostRequest('/login', { email, password, role });
}

async function registerUser(data) {
  return await sendPostRequest('/register', data);
}

async function getCurrentUser() {
  return await sendGetRequest('/me');
}

async function updateCustomerAccount(userId, updates) {
  return await sendPatchRequest(`/customers/${userId}`, updates);
}

/* ----------------------------------------------------------
  SECTION 4: PROVIDER SEARCH, PROFILE, SERVICES & AVAILABILITY
   ---------------------------------------------------------- */
async function getVerifiedProviders() {
  return await sendGetRequest('/providers/verified');
}

async function searchProviders(filters) {
  return await sendPostRequest('/providers/search', filters);
}

async function getProviderById(providerId) {
  return await sendGetRequest(`/providers/${providerId}`);
}

async function getProviderServices(providerId) {
  return await sendGetRequest(`/providers/${providerId}/services`);
}

async function addProviderService(providerId, serviceData) {
  return await sendPostRequest(`/providers/${providerId}/services`, serviceData);
}

async function updateProviderService(serviceId, serviceData) {
  return await sendPatchRequest(`/services/${serviceId}`, serviceData);
}

async function deleteProviderService(serviceId) {
  return await sendDeleteRequest(`/services/${serviceId}`);
}

async function getProviderReviews(providerId) {
  return await sendGetRequest(`/providers/${providerId}/reviews`);
}

async function updateProviderProfile(providerId, updates) {
  const experience = Number(updates.experience);
  const startingPrice = Number(updates.startingPrice);
  if (!Number.isFinite(experience) || experience < 0) {
    throw new Error('Experience must be 0 or greater.');
  }
  if (!Number.isFinite(startingPrice) || startingPrice < 0) {
    throw new Error('Starting price cannot be negative (FR27).');
  }

  return await sendPatchRequest(`/providers/${providerId}`, {
    businessName: updates.businessName,
    experience,
    startingPrice,
    location: updates.location,
    description: updates.description
  });
}

async function updateProviderAvailability(providerId, slots) {
  const normalizedSlots = Array.isArray(slots)
    ? slots
        .map(s => ({ date: String(s.date || '').trim(), time: String(s.time || '').trim() }))
        .filter(s => s.date && s.time)
    : [];

  return await sendPatchRequest(`/providers/${providerId}/availability`, {
    slots: normalizedSlots
  });
}

/* ----------------------------------------------------------
  SECTION 5: SERVICE REQUESTS, REVIEWS & REPORTS
   ---------------------------------------------------------- */
async function getCustomerRequests(customerId) {
  return await sendGetRequest(`/customers/${customerId}/requests`);
}

async function getProviderRequests(providerId) {
  return await sendGetRequest(`/providers/${providerId}/requests`);
}

async function submitServiceRequest(requestData) {
  return await sendPostRequest('/requests', requestData);
}

async function updateRequestStatus(requestId, status) {
  return await sendPatchRequest(`/requests/${requestId}`, { status });
}

async function submitReview({ requestId, rating, comment }) {
  return await sendPostRequest('/reviews', {
    requestId,
    rating,
    comment
  });
}

async function submitReport(report) {
  return await sendPostRequest('/reports', {
    type: report.type,
    targetId: report.targetId,
    reason: report.reason
  });
}

/* ----------------------------------------------------------
  SECTION 6: CATEGORY & ADMIN MANAGEMENT APIs
   ---------------------------------------------------------- */
async function getActiveCategories() {
  return await sendGetRequest('/categories');
}

async function getAllCategoriesForAdmin() {
  return await sendGetRequest('/admin/categories');
}

async function addCategory(categoryData) {
  const name = (categoryData.name || '').trim();
  const description = (categoryData.description || '').trim();
  if (!name) {
    throw new Error('Category name is required');
  }
  return await sendPostRequest('/admin/categories', { name, description });
}

async function updateCategory(categoryId, updates) {
  const name = (updates.name || '').trim();
  const description = (updates.description || '').trim();
  if (!name) {
    throw new Error('Category name is required');
  }
  return await sendPatchRequest(`/admin/categories/${categoryId}`, { name, description });
}

async function updateCategoryStatus(categoryId, isActive) {
  return await sendPatchRequest(`/admin/categories/${categoryId}/status`, { isActive });
}

async function getAllProvidersForAdmin() {
  return await sendGetRequest('/admin/providers');
}

async function getAllRequestsForAdmin() {
  return await sendGetRequest('/admin/requests');
}

async function getReports() {
  return await sendGetRequest('/reports');
}

async function getActivityLogs() {
  return await sendGetRequest('/admin/activity-logs');
}

async function updateProviderStatus(providerId, isActive) {
  return await sendPatchRequest(`/providers/${providerId}`, { isActive });
}

async function updateProviderVerification(providerId, verificationStatus) {
  if (verificationStatus !== 'verified' && verificationStatus !== 'rejected') {
    throw new Error('Invalid verification status');
  }
  return await sendPatchRequest(`/providers/${providerId}/verification`, { verificationStatus });
}

async function resolveReport(reportId, action) {
  return await sendPatchRequest(`/reports/${reportId}`, { action });
}

// Expose globals needed by inline/page scripts
window.registerUser = registerUser;
window.submitReview = submitReview;
