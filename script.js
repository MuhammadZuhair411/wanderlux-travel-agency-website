/* ==========================================================================
   WanderLux Travel — script.js
   Sections:
   1. DOM Elements & Utilities   2. Application Data      3. Toast Notifications
   4. Theme Management           5. Navigation            6. Scroll Effects & Animations
   7. Hero Rotating Text         8. Destinations & Favorites
   9. Tour Packages (render/filter/sort)   10. Tour Details Modal
   11. Booking System & Price Calculator   12. Trip Budget Calculator
   13. Services & Why Us         14. Gallery & Lightbox   15. Testimonials Slider
   16. Blog & Blog Modal         17. FAQ Accordion        18. Newsletter
   19. Contact Form              20. Search Form          21. Cookie Consent
   22. WhatsApp / Back To Top / Ripple      23. Init
   ========================================================================== */

"use strict";

/* ============================================================
   1. DOM ELEMENTS & UTILITIES
   ============================================================ */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
const starsOf = (r) => "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r));

/** Debounce helper for scroll/resize handlers */
function debounce(fn, wait = 100) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

/** Safe localStorage wrappers */
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
  }
};

/** Simple email check */
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/* ============================================================
   2. APPLICATION DATA
   ============================================================ */
const IMG = (id, w = 800) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

const destinations = [
  { id: 1, name: "Maldives", country: "Maldives", categories: ["beach", "luxury"], tours: 14, price: 1899, rating: 4.9, img: IMG("photo-1514282401047-d79a71a590e8") },
  { id: 2, name: "Dubai", country: "United Arab Emirates", categories: ["luxury", "cultural"], tours: 18, price: 999, rating: 4.8, img: IMG("photo-1512453979798-5ea266f8880c") },
  { id: 3, name: "Switzerland", country: "Switzerland", categories: ["nature", "adventure", "luxury"], tours: 12, price: 2299, rating: 4.9, img: IMG("photo-1527668752968-14dc70a27c95") },
  { id: 4, name: "Bali", country: "Indonesia", categories: ["beach", "cultural", "nature"], tours: 16, price: 1099, rating: 4.8, img: IMG("photo-1537996194471-e657df975ab4") },
  { id: 5, name: "Turkey", country: "Türkiye", categories: ["cultural", "adventure"], tours: 15, price: 899, rating: 4.7, img: IMG("photo-1541432901042-2d8bd64b4a9b") },
  { id: 6, name: "Paris", country: "France", categories: ["cultural", "luxury"], tours: 11, price: 1499, rating: 4.8, img: IMG("photo-1502602898657-3e91760cbb34") },
  { id: 7, name: "Thailand", country: "Thailand", categories: ["beach", "cultural", "nature"], tours: 17, price: 849, rating: 4.7, img: IMG("photo-1552465011-b4e21bf6e79a") },
  { id: 8, name: "Skardu", country: "Pakistan", categories: ["adventure", "nature"], tours: 10, price: 449, rating: 4.9, img: IMG("photo-1506905925346-21bda4d32df4") }
];

const packages = [
  {
    id: 1, dest: "Maldives", title: "Maldives Overwater Escape", badge: "Best Seller", type: "honeymoon",
    days: 5, group: "2-8", hotel: 5, meals: "Breakfast & Dinner", rating: 4.9, reviews: 312,
    oldPrice: 2399, price: 1899, img: IMG("photo-1514282401047-d79a71a590e8"),
    desc: "Wake up over a turquoise lagoon in a private water villa, snorkel coral gardens and end each day with a sunset dhoni cruise.",
    highlights: ["Overwater villa stay", "Sunset dolphin cruise", "Snorkeling safari", "Couple spa session", "Private beach dinner"],
    itinerary: [
      "Arrival in Malé, speedboat transfer to resort & welcome cocktail",
      "Snorkeling safari over the house reef with marine biologist",
      "Island hopping, local village visit & sandbank picnic",
      "Free day — spa, water sports or sunset dolphin cruise",
      "Leisurely breakfast, checkout & transfer to Malé airport"
    ],
    included: ["4 nights overwater villa", "Daily breakfast & dinner", "Speedboat transfers", "Snorkeling gear", "Sunset cruise", "Travel insurance"],
    excluded: ["International flights", "Lunch & beverages", "Motorized water sports", "Personal expenses"],
    hotelInfo: "Coral Bloom Resort & Spa — 5★ overwater villas with glass floors, infinity pool and award-winning spa.",
    dates: ["Aug 10, 2026", "Sep 5, 2026", "Oct 12, 2026", "Nov 20, 2026"]
  },
  {
    id: 2, dest: "Dubai", title: "Dubai City Lights & Desert", badge: "Hot Deal", type: "family",
    days: 5, group: "2-20", hotel: 4, meals: "Breakfast", rating: 4.8, reviews: 486,
    oldPrice: 1299, price: 999, img: IMG("photo-1512453979798-5ea266f8880c"),
    desc: "Skyline views from Burj Khalifa, gold souk wanders, a thrilling desert safari and a dhow dinner cruise on the Marina.",
    highlights: ["Burj Khalifa 124th floor", "Desert safari with BBQ", "Dhow dinner cruise", "Dubai Mall & fountain show", "Abu Dhabi day trip"],
    itinerary: [
      "Arrival, hotel check-in & Dubai Marina dhow dinner cruise",
      "City tour — Burj Khalifa, Dubai Mall & fountain show",
      "Desert safari with dune bashing, camel ride & BBQ dinner",
      "Abu Dhabi day trip — Sheikh Zayed Mosque & Corniche",
      "Souk shopping morning & departure transfer"
    ],
    included: ["4 nights 4★ hotel", "Daily breakfast", "All transfers", "Burj Khalifa ticket", "Desert safari", "Abu Dhabi tour"],
    excluded: ["International flights", "UAE visa fee", "Lunches & dinners (except listed)", "Theme park tickets"],
    hotelInfo: "Rove Downtown — modern 4★ hotel, 5 minutes from Dubai Mall with rooftop pool.",
    dates: ["Jul 25, 2026", "Aug 15, 2026", "Sep 10, 2026", "Dec 18, 2026"]
  },
  {
    id: 3, dest: "Switzerland", title: "Swiss Alps Grand Tour", badge: "Luxury", type: "luxury",
    days: 8, group: "2-12", hotel: 5, meals: "Breakfast & Dinner", rating: 4.9, reviews: 204,
    oldPrice: 2899, price: 2299, img: IMG("photo-1527668752968-14dc70a27c95"),
    desc: "Glacier Express panoramas, Jungfraujoch — the Top of Europe, lakeside Lucerne and chocolate-box villages in one seamless rail journey.",
    highlights: ["Glacier Express first class", "Jungfraujoch excursion", "Lake Lucerne cruise", "Zermatt & Matterhorn views", "Swiss chocolate workshop"],
    itinerary: [
      "Arrive Zurich, panoramic city tour & fondue welcome dinner",
      "Lucerne — Chapel Bridge, lake cruise & Mount Pilatus",
      "Interlaken free day — paragliding or spa",
      "Jungfraujoch 'Top of Europe' full-day excursion",
      "Glacier Express scenic rail to Zermatt",
      "Zermatt — Gornergrat railway & Matterhorn viewpoints",
      "Montreux & Chillon Castle, chocolate workshop",
      "Geneva departure"
    ],
    included: ["7 nights 5★ hotels", "Breakfast & dinner daily", "Swiss Travel Pass", "Glacier Express seats", "Jungfraujoch ticket", "English-speaking guide"],
    excluded: ["International flights", "Schengen visa fee", "Lunches", "Optional activities"],
    hotelInfo: "Handpicked 5★ alpine hotels including Grand Hotel National Lucerne and Mont Cervin Palace Zermatt.",
    dates: ["Aug 2, 2026", "Sep 6, 2026", "Sep 27, 2026"]
  },
  {
    id: 4, dest: "Bali", title: "Bali Temples & Beaches", badge: "Popular", type: "beach",
    days: 7, group: "2-16", hotel: 4, meals: "Breakfast", rating: 4.8, reviews: 389,
    oldPrice: 1399, price: 1099, img: IMG("photo-1537996194471-e657df975ab4"),
    desc: "Ubud's emerald rice terraces, sacred water temples, Nusa Penida's cliffs and long golden evenings on Seminyak beach.",
    highlights: ["Tegallalang rice terraces", "Uluwatu sunset & Kecak dance", "Nusa Penida boat trip", "Ubud jungle swing", "Balinese cooking class"],
    itinerary: [
      "Arrival in Denpasar, transfer to Ubud & welcome dinner",
      "Ubud — rice terraces, monkey forest & jungle swing",
      "Water temples tour — Tirta Empul & Ulun Danu",
      "Nusa Penida day trip — Kelingking & Crystal Bay",
      "Transfer to Seminyak, beach afternoon",
      "Uluwatu temple sunset & Kecak fire dance",
      "Free morning, spa & departure"
    ],
    included: ["6 nights 4★ hotels", "Daily breakfast", "Private AC transport", "Nusa Penida boat & guide", "All entrance fees", "Cooking class"],
    excluded: ["International flights", "Lunches & dinners", "Spa treatments", "Personal expenses"],
    hotelInfo: "Alaya Resort Ubud & The Haven Seminyak — boutique 4★ stays with pools and daily yoga.",
    dates: ["Jul 20, 2026", "Aug 24, 2026", "Sep 14, 2026", "Oct 19, 2026"]
  },
  {
    id: 5, dest: "Turkey", title: "Turkey Cappadocia & Istanbul", badge: "Editor's Pick", type: "cultural",
    days: 7, group: "2-18", hotel: 4, meals: "Breakfast", rating: 4.7, reviews: 341,
    oldPrice: 1199, price: 899, img: IMG("photo-1541432901042-2d8bd64b4a9b"),
    desc: "Sunrise hot-air balloons over fairy chimneys, cave hotels, the Blue Mosque and a Bosphorus cruise between two continents.",
    highlights: ["Hot-air balloon ride", "Cave hotel stay", "Blue Mosque & Hagia Sophia", "Bosphorus cruise", "Grand Bazaar shopping"],
    itinerary: [
      "Arrive Istanbul — old city walking tour",
      "Hagia Sophia, Blue Mosque, Topkapi Palace & Grand Bazaar",
      "Fly to Cappadocia, Göreme open-air museum",
      "Sunrise balloon flight & underground city tour",
      "Pigeon Valley hike & pottery workshop in Avanos",
      "Return to Istanbul, Bosphorus dinner cruise",
      "Spice Bazaar morning & departure"
    ],
    included: ["6 nights hotels (incl. cave hotel)", "Daily breakfast", "Domestic flights", "Balloon ride", "All guided tours", "Bosphorus cruise"],
    excluded: ["International flights", "Turkey e-visa", "Lunches & dinners", "Gratuities"],
    hotelInfo: "Sultanahmet boutique hotel in Istanbul + authentic carved cave suites in Göreme.",
    dates: ["Aug 8, 2026", "Sep 12, 2026", "Oct 3, 2026", "Oct 24, 2026"]
  },
  {
    id: 6, dest: "Paris", title: "Paris Romance Getaway", badge: "Honeymoon", type: "honeymoon",
    days: 5, group: "2", hotel: 5, meals: "Breakfast", rating: 4.8, reviews: 178,
    oldPrice: 1899, price: 1499, img: IMG("photo-1502602898657-3e91760cbb34"),
    desc: "Champagne at the Eiffel Tower, a private Seine cruise, Montmartre at dusk and a day among the fountains of Versailles.",
    highlights: ["Eiffel Tower summit", "Seine dinner cruise", "Louvre guided tour", "Versailles day trip", "Montmartre photo walk"],
    itinerary: [
      "Arrival, check-in & evening Seine dinner cruise",
      "Louvre guided tour & Tuileries picnic",
      "Versailles palace and gardens day trip",
      "Montmartre, Sacré-Cœur & couple photoshoot",
      "Eiffel Tower summit with champagne & departure"
    ],
    included: ["4 nights 5★ boutique hotel", "Daily breakfast", "Seine dinner cruise", "Skip-the-line Louvre & Eiffel", "Versailles tickets", "Airport transfers"],
    excluded: ["International flights", "Schengen visa fee", "Lunches & dinners", "Shopping"],
    hotelInfo: "Le Marais boutique 5★ hotel — rooftop views, walking distance to Notre-Dame.",
    dates: ["Aug 14, 2026", "Sep 18, 2026", "Oct 9, 2026"]
  },
  {
    id: 7, dest: "Thailand", title: "Thailand Island Hopper", badge: "Great Value", type: "beach",
    days: 8, group: "2-16", hotel: 4, meals: "Breakfast", rating: 4.7, reviews: 425,
    oldPrice: 1099, price: 849, img: IMG("photo-1552465011-b4e21bf6e79a"),
    desc: "Bangkok's glittering temples, Phi Phi longtail adventures, Railay's limestone cliffs and beach bonfires in Krabi.",
    highlights: ["Grand Palace Bangkok", "Phi Phi islands cruise", "Railay Beach kayaking", "Thai street-food tour", "James Bond Island"],
    itinerary: [
      "Arrive Bangkok, street-food night tour",
      "Grand Palace, Wat Pho & Chao Phraya boat ride",
      "Fly to Phuket, beach evening",
      "Phi Phi & Maya Bay full-day speedboat cruise",
      "James Bond Island & sea-cave canoeing",
      "Transfer to Krabi, Railay Beach kayaking",
      "Free island day — diving or spa",
      "Departure via Krabi airport"
    ],
    included: ["7 nights 4★ hotels", "Daily breakfast", "Domestic flight", "All island cruises", "National park fees", "English-speaking guide"],
    excluded: ["International flights", "Lunches & dinners", "Diving courses", "Personal expenses"],
    hotelInfo: "Riverside Bangkok hotel + beachfront resorts in Phuket and Ao Nang.",
    dates: ["Jul 18, 2026", "Aug 22, 2026", "Sep 19, 2026", "Nov 7, 2026"]
  },
  {
    id: 8, dest: "Skardu", title: "Skardu & Hunza Expedition", badge: "Adventure", type: "adventure",
    days: 10, group: "4-14", hotel: 3, meals: "All Meals", rating: 4.9, reviews: 267,
    oldPrice: 649, price: 449, img: IMG("photo-1506905925346-21bda4d32df4"),
    desc: "Karakoram Highway thrills, the cold desert of Sarfaranga, Deosai's roof-of-the-world plains and apricot orchards of Hunza.",
    highlights: ["Deosai National Park", "Sarfaranga Cold Desert", "Upper Kachura Lake", "Khaplu Palace", "Hunza Attabad Lake"],
    itinerary: [
      "Islamabad meetup & drive to Naran",
      "Babusar Top crossing to Chilas",
      "Arrive Skardu via Karakoram Highway",
      "Upper & Lower Kachura Lakes, Shangrila Resort",
      "Deosai Plains safari & Sheosar Lake",
      "Sarfaranga Cold Desert jeep rally & Katpana dunes",
      "Khaplu Valley & 700-year-old Khaplu Palace",
      "Drive to Hunza via Gilgit, Rakaposhi viewpoint",
      "Attabad Lake boating, Passu Cones & Eagle's Nest sunset",
      "Return drive to Islamabad"
    ],
    included: ["9 nights hotels & lodges", "All meals", "4x4 jeeps & luxury coaster", "All entry tickets", "Experienced mountain guide", "Bonfire nights"],
    excluded: ["Domestic flights (optional)", "Personal gear", "Porter services", "Tips"],
    hotelInfo: "Legend Hotel Skardu, Khaplu Serena outposts & Hunza Darbar Hotel — clean 3★ mountain comfort.",
    dates: ["Jul 15, 2026", "Aug 5, 2026", "Aug 26, 2026", "Sep 16, 2026"]
  },
  {
    id: 9, dest: "Maldives", title: "Maldives Family Lagoon Fun", badge: "Family", type: "family",
    days: 6, group: "3-10", hotel: 4, meals: "All Inclusive", rating: 4.6, reviews: 143,
    oldPrice: 2599, price: 2099, img: IMG("photo-1573843981267-be1999ff37cd"),
    desc: "An all-inclusive beach-villa escape with kids' club, banana-boat rides, turtle snorkeling and family movie nights under the stars.",
    highlights: ["All-inclusive dining", "Kids' club & water park", "Turtle snorkeling trip", "Banana boat & kayaks", "Outdoor family cinema"],
    itinerary: [
      "Malé arrival & seaplane transfer, beach villa check-in",
      "House-reef snorkeling & kids' club welcome party",
      "Turtle point boat trip & sandbank picnic",
      "Water-sports day — banana boat, kayaks, paddleboards",
      "Free family day & outdoor cinema night",
      "Checkout & seaplane transfer to Malé"
    ],
    included: ["5 nights beach villa", "All-inclusive meals & drinks", "Seaplane transfers", "Kids' club access", "Turtle snorkeling trip", "Non-motorized water sports"],
    excluded: ["International flights", "Motorized water sports", "Spa treatments", "Babysitting service"],
    hotelInfo: "Sun Siyam Lagoon Resort — 4★ family resort with splash park, kids' club and shallow lagoon.",
    dates: ["Jul 28, 2026", "Aug 18, 2026", "Dec 20, 2026"]
  }
];

const services = [
  { icon: "🌍", title: "International Tours", desc: "Seamless multi-country journeys with visas, hotels and guides arranged end to end." },
  { icon: "🏔️", title: "Domestic Tours", desc: "Skardu, Hunza, Swat and beyond — Pakistan's north with expert local crews." },
  { icon: "💞", title: "Honeymoon Packages", desc: "Romantic escapes with private dinners, couple spas and surprise touches." },
  { icon: "👨‍👩‍👧‍👦", title: "Family Vacations", desc: "Kid-friendly hotels, flexible pacing and activities every generation loves." },
  { icon: "🪂", title: "Adventure Tours", desc: "Trekking, ballooning, diving and safaris led by certified adventure guides." },
  { icon: "🏨", title: "Hotel Booking", desc: "Handpicked 3★ to luxury-resort stays at negotiated partner rates." },
  { icon: "✈️", title: "Flight Assistance", desc: "Best-fare searches, multi-city routing and 24/7 rebooking support." },
  { icon: "🛂", title: "Visa Assistance", desc: "Document prep, appointments and application follow-up for 40+ countries." }
];

const whyUs = [
  { icon: "💰", title: "Best Price Guarantee", desc: "Found the same tour cheaper? We match it and add a $50 travel credit." },
  { icon: "🕐", title: "24/7 Travel Support", desc: "Real humans on WhatsApp around the clock — before, during and after your trip." },
  { icon: "🎖️", title: "Trusted Travel Experts", desc: "IATA-accredited team with 10+ years and 25,000+ travelers served." },
  { icon: "🔒", title: "Secure Booking", desc: "Encrypted payments, transparent invoices and licensed local partners only." },
  { icon: "🗺️", title: "Custom Travel Plans", desc: "Every itinerary can be tailored — dates, hotels, pace and experiences." },
  { icon: "📍", title: "Handpicked Destinations", desc: "We personally scout every hotel and route before it enters our catalog." }
];

const galleryImages = [
  { img: IMG("photo-1507525428034-b723cf961d3e", 700), cat: "beach", title: "Golden Hour, Maldives" },
  { img: IMG("photo-1464822759023-fed622ff2c3b", 700), cat: "mountains", title: "Alpine Silence, Switzerland" },
  { img: IMG("photo-1502602898657-3e91760cbb34", 700), cat: "cities", title: "Eiffel Evenings, Paris" },
  { img: IMG("photo-1533105079780-92b9be482077", 700), cat: "adventure", title: "Canyon Trails, Morocco" },
  { img: IMG("photo-1523906834658-6e24ef2386f9", 700), cat: "cities", title: "Canals of Venice, Italy" },
  { img: IMG("photo-1518684079-3c830dcef090", 700), cat: "cities", title: "Desert Rose, Dubai" },
  { img: IMG("photo-1512100356356-de1b84283e18", 700), cat: "beach", title: "Longtail Bay, Thailand" },
  { img: IMG("photo-1506905925346-21bda4d32df4", 700), cat: "mountains", title: "Karakoram Peaks, Pakistan" },
  { img: IMG("photo-1528181304800-259b08848526", 700), cat: "culture", title: "Lantern Temple, Thailand" },
  { img: IMG("photo-1537996194471-e657df975ab4", 700), cat: "beach", title: "Rice & Palms, Bali" },
  { img: IMG("photo-1516483638261-f4dbaf036963", 700), cat: "culture", title: "Hilltop Village, Italy" },
  { img: IMG("photo-1551632811-561732d1e306", 700), cat: "adventure", title: "Ridge Hikers, Nepal" }
];

const testimonials = [
  { name: "Ayesha Raza", country: "Pakistan", rating: 5, tour: "Skardu & Hunza Expedition", img: IMG("photo-1544005313-94ddf0286df2", 200),
    text: "Deosai took my breath away — and WanderLux handled every jeep, hotel and meal flawlessly. Our guide Karim felt like family by day three." },
  { name: "James Mitchell", country: "United Kingdom", rating: 5, tour: "Swiss Alps Grand Tour", img: IMG("photo-1507003211169-0a1dd7228f2d", 200),
    text: "The Glacier Express seats, the hotels, the little chocolate workshop — every detail was premium. Worth every penny and then some." },
  { name: "Fatima Al-Sayed", country: "United Arab Emirates", rating: 5, tour: "Maldives Overwater Escape", img: IMG("photo-1494790108377-be9c29b29330", 200),
    text: "Our honeymoon was pure magic. The private beach dinner they arranged as a surprise made my husband cry. 10/10 would book again." },
  { name: "Daniel Weber", country: "Germany", rating: 4, tour: "Turkey Cappadocia & Istanbul", img: IMG("photo-1500648767791-00dcc994a43e", 200),
    text: "Sunrise in a balloon over Cappadocia is now my favorite memory. Great guides, smooth logistics — only wish the trip was longer!" },
  { name: "Sarah Chen", country: "Singapore", rating: 5, tour: "Bali Temples & Beaches", img: IMG("photo-1438761681033-6461ffad8d80", 200),
    text: "Traveling solo, I felt completely looked after. The itinerary balanced culture and beach time perfectly, and the cooking class was a joy." },
  { name: "Omar Farooq", country: "Pakistan", rating: 5, tour: "Dubai City Lights & Desert", img: IMG("photo-1472099645785-5658abf4ff4e", 200),
    text: "Took the whole family — kids still talk about the desert safari. WanderLux's WhatsApp support answered us within minutes every time." }
];

const blogPosts = [
  {
    id: 1, cat: "Inspiration", date: "Jun 12, 2026", read: "8 min read", img: IMG("photo-1469854523086-cc02fe5d8800"),
    title: "Best Places to Visit in 2026",
    excerpt: "From Skardu's cold deserts to Georgia's wine valleys — the 10 destinations our travel designers are most excited about this year.",
    content: [
      ["", "Every January our travel designers argue for weeks over this list. For 2026, the winners share one theme: places that feel untouched, reached with new ease."],
      ["1. Skardu, Pakistan", "New flight connections have turned the gateway to the Karakoram into 2026's breakout star. Deosai's plains, Sarfaranga's dunes and Khaplu Palace deliver scenery that rivals Patagonia at a fraction of the cost."],
      ["2. Türkiye's Aegean Coast", "Beyond Cappadocia, the coast from Izmir to Bodrum blends ancient ruins, olive-grove hotels and calm turquoise bays — best in May and September."],
      ["3. Georgia & the Caucasus", "Tbilisi's café culture, Kazbegi's mountain monasteries and 8,000 years of winemaking. Visa-free for most travelers and remarkably affordable."],
      ["4. Northern Vietnam", "Ha Giang's loop road and Ninh Binh's karst rivers offer the Southeast Asia of twenty years ago — go before everyone else does."],
      ["The rest of the list", "Rounding out our ten: the Azores, Oman's fjords, Slovenia's Lake Bled, Zanzibar, Kyoto in autumn, and Morocco's Atlas foothills. Ask any WanderLux designer to build a custom route around them."]
    ]
  },
  {
    id: 2, cat: "Guides", date: "May 28, 2026", read: "12 min read", img: IMG("photo-1506905925346-21bda4d32df4"),
    title: "Ultimate Skardu Travel Guide",
    excerpt: "When to go, what to pack, where to stay and the five experiences you simply cannot miss in Pakistan's mountain kingdom.",
    content: [
      ["", "Skardu sits at 2,228 meters where the Indus carves through the Karakoram. It's the launchpad for K2 expeditions — but you don't need to be a mountaineer to fall in love with it."],
      ["When to visit", "Mid-June to mid-September is prime: Deosai is snow-free, lakes are ice-blue and days hit a pleasant 25°C. April–May brings apricot blossoms; winter is for the truly hardy."],
      ["Getting there", "Daily flights from Islamabad take 50 minutes with Himalaya views. By road, the Karakoram Highway plus Skardu Road takes 16–18 hours — spectacular but tiring; most travelers fly one way."],
      ["The five unmissables", "Deosai National Park's roof-of-the-world plains; Sarfaranga Cold Desert; Upper Kachura Lake; Khaplu Palace; and sunset from Kharpocho Fort above the Indus."],
      ["What to pack", "Layers above all — mornings at 5°C, afternoons at 25°C. Sunscreen, sunglasses, sturdy shoes, a power bank and cash (ATMs are unreliable). Respect local customs: modest dress is appreciated."],
      ["Where to stay", "Legend Hotel and Shangrila Resort lead the comfort tier; Khaplu Serena is worth the 2.5-hour drive for its palace setting alone."]
    ]
  },
  {
    id: 3, cat: "Tips", date: "May 10, 2026", read: "9 min read", img: IMG("photo-1488646953014-85cb44e25828"),
    title: "How to Plan a Budget International Trip",
    excerpt: "Seven field-tested tactics our team uses to cut trip costs by 40% without sacrificing the experiences that matter.",
    content: [
      ["", "A great international trip isn't about spending more — it's about spending deliberately. Here's the exact playbook our designers use for budget-conscious travelers."],
      ["1. Chase seasons, not places", "Shoulder season (May–June, September–October in most of the northern hemisphere) cuts hotel rates 30–50% while weather stays lovely."],
      ["2. Book flights 6–10 weeks out", "Our fare data shows the sweet spot for international economy sits 6–10 weeks before departure, on Tuesday or Wednesday departures."],
      ["3. Sleep smart", "One 5★ splurge night bookended by clean 3★ stays feels more luxurious than seven identical mid-range nights — and costs less."],
      ["4. Eat one local meal a day", "Street food and neighborhood lunch spots aren't just cheaper — they're usually the best meals of the trip."],
      ["5. Bundle, negotiate, repeat", "Packages that combine hotels, transfers and tours beat DIY pricing 80% of the time because agencies buy at trade rates."],
      ["6 & 7. Travel light, pay local", "Carry-on only saves baggage fees and taxi sizes; paying in local currency on a no-fee card beats airport exchange counters every time."]
    ]
  },
  {
    id: 4, cat: "Romance", date: "Apr 22, 2026", read: "7 min read", img: IMG("photo-1514282401047-d79a71a590e8"),
    title: "Top Honeymoon Destinations for Every Budget",
    excerpt: "Overwater villas, Alpine hideaways or Cappadocia sunrises — the perfect honeymoon exists at every price point.",
    content: [
      ["", "The best honeymoon isn't the most expensive one — it's the one that matches how you two actually like to travel. Here's our short list by budget."],
      ["Luxury: Maldives", "The classic for a reason. Overwater villas, private dinners on sandbanks and nothing to do but be together. Budget $1,900+ per person for 5 nights."],
      ["Premium: Paris & Santorini", "City romance or caldera sunsets — both deliver iconic moments around $1,400–1,600 per person with 4–5★ boutique stays."],
      ["Sweet spot: Bali & Turkey", "Private pool villas in Ubud or cave suites in Cappadocia with a balloon ride — extraordinary romance at $900–1,100 per person."],
      ["Smart value: Thailand & Skardu", "Beach-hopping Krabi or a Shangrila lakeside cottage in the Karakoram: unforgettable and well under $900 per person."],
      ["Our advice", "Whatever the budget, spend on one signature moment — a balloon, a private cruise, a surprise photoshoot. That's the memory that lasts."]
    ]
  },
  {
    id: 5, cat: "Tips", date: "Apr 3, 2026", read: "6 min read", img: IMG("photo-1553531384-cc64ac80f931"),
    title: "Essential Travel Packing Checklist",
    excerpt: "The 30-item master list our tour leaders swear by — plus the five things travelers always forget.",
    content: [
      ["", "After 500+ tours, our leaders know exactly what ends up missing from suitcases. Save this list and thank us at the airport."],
      ["Documents", "Passport (6+ months validity), visas, two photocopies stored separately, travel insurance certificate, booking confirmations offline, and passport photos for on-arrival visas."],
      ["Electronics", "Universal adapter, power bank (in carry-on!), cables, offline maps downloaded, and a cheap backup phone for adventure trips."],
      ["Health kit", "Personal medication in original packaging, painkillers, motion-sickness tablets, rehydration salts, plasters and sunscreen — SPF 50 for mountains and beaches alike."],
      ["Clothing rule of thumb", "Pack for one week regardless of trip length; laundry exists everywhere. One warm layer even for beach trips — airplanes and desert nights are cold."],
      ["The five things everyone forgets", "Sunglasses, a reusable water bottle, a pen for immigration forms, small-denomination dollars, and one spare day of medication. Every single tour, someone forgets the pen."]
    ]
  },
  {
    id: 6, cat: "Adventure", date: "Mar 18, 2026", read: "10 min read", img: IMG("photo-1551632811-561732d1e306"),
    title: "Best Adventure Destinations on Earth",
    excerpt: "Ranked by thrill, scenery and accessibility: eight places where adrenaline and beauty collide.",
    content: [
      ["", "We polled our guides, our most-traveled clients and our own scars to rank the world's great adventure playgrounds."],
      ["1. The Karakoram, Pakistan", "Home to four 8,000m peaks. Trek to Concordia for mountain theatre unmatched anywhere, or take the gentler Deosai–Hunza circuit our Skardu expedition covers."],
      ["2. Nepal's Annapurna Region", "Teahouse trekking perfected: village-to-village trails, hot meals every night, and dawn over Machapuchare."],
      ["3. Interlaken, Switzerland", "Paragliding, canyoning and via ferrata in one lake-framed valley — adventure with a luxury safety net."],
      ["4. Queenstown, New Zealand", "The original adrenaline capital: bungee, jet boats, and the Routeburn Track's alpine crossings."],
      ["5–8. The rest of the list", "Patagonia's wind-carved towers, Costa Rica's zip-line cloud forests, Jordan's Wadi Rum canyons and Iceland's ice caves complete the set. Which one is calling you?"]
    ]
  }
];

/* Booking price modifiers */
const HOTEL_UPGRADE = { "3star": 0, "4star": 90, "5star": 180, resort: 320 };   // per traveler
const TRANSPORT_COST = { shared: 0, private: 150, luxury: 380 };                 // per booking
const CHILD_RATE = 0.6;   // children pay 60% of adult price
const TAX_RATE = 0.08;

/* ============================================================
   3. TOAST NOTIFICATIONS
   ============================================================ */
const toastIcons = { success: "✓", error: "✕", warning: "!", info: "i" };

/**
 * Show a toast notification.
 * @param {string} message
 * @param {"success"|"error"|"warning"|"info"} type
 * @param {number} duration ms before auto-dismiss
 */
function showToast(message, type = "info", duration = 4200) {
  const container = $("#toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast ${type}`;
  toast.setAttribute("role", "status");
  toast.innerHTML = `
    <span class="toast-icon" aria-hidden="true">${toastIcons[type]}</span>
    <span class="toast-msg">${message}</span>
    <button class="toast-close" aria-label="Dismiss notification">&times;</button>
    <span class="toast-progress" style="animation: toastProgress ${duration}ms linear forwards"></span>`;

  const dismiss = () => {
    toast.classList.add("closing");
    toast.addEventListener("animationend", () => toast.remove(), { once: true });
  };
  toast.querySelector(".toast-close").addEventListener("click", dismiss);
  const timer = setTimeout(dismiss, duration);
  toast.addEventListener("mouseenter", () => clearTimeout(timer), { once: true });

  container.appendChild(toast);
}

/* ============================================================
   4. THEME MANAGEMENT
   ============================================================ */
function initTheme() {
  const saved = store.get("wl-theme", null);
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(saved || (systemDark ? "dark" : "light"), false);

  $("#themeToggle").addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(next, true);
  });

  // Follow system changes only if user hasn't chosen manually
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    if (!store.get("wl-theme", null)) applyTheme(e.matches ? "dark" : "light", false);
  });
}

function applyTheme(theme, save) {
  document.documentElement.dataset.theme = theme;
  if (save) {
    store.set("wl-theme", theme);
    showToast(`${theme === "dark" ? "Dark" : "Light"} mode enabled`, "info", 2500);
  }
}

/* ============================================================
   5. NAVIGATION
   ============================================================ */
function initNavigation() {
  const navbar = $("#navbar");
  const hamburger = $("#hamburger");
  const navMenu = $("#navMenu");
  const overlay = $("#navOverlay");
  const dropdown = $(".nav-dropdown");
  const dropdownBtn = $("#destDropdownBtn");

  const closeMenu = () => {
    hamburger.classList.remove("active");
    navMenu.classList.remove("active");
    overlay.classList.remove("active");
    hamburger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  };

  hamburger.addEventListener("click", () => {
    const open = navMenu.classList.toggle("active");
    hamburger.classList.toggle("active", open);
    overlay.classList.toggle("active", open);
    hamburger.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
  });
  overlay.addEventListener("click", closeMenu);

  // Dropdown: click/keyboard toggle (hover handled in CSS)
  dropdownBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const open = dropdown.classList.toggle("open");
    dropdownBtn.setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", (e) => {
    if (!dropdown.contains(e.target)) {
      dropdown.classList.remove("open");
      dropdownBtn.setAttribute("aria-expanded", "false");
    }
  });

  // Dropdown destination links prefill the search box
  $$(".dropdown-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (link.dataset.dest) $("#searchDestination").value = link.dataset.dest;
      closeMenu();
    });
  });

  // Close mobile menu when a nav link is clicked
  $$(".nav-link").forEach((link) => {
    if (!link.classList.contains("dropdown-toggle")) link.addEventListener("click", closeMenu);
  });

  // Escape closes mobile menu
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navMenu.classList.contains("active")) closeMenu();
  });

  // Navbar background + active link on scroll
  const sections = $$("main section[id]");
  const onScroll = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 60);

    let current = "home";
    sections.forEach((sec) => {
      if (window.scrollY >= sec.offsetTop - 140) current = sec.id;
    });
    $$(".nav-link").forEach((l) => {
      l.classList.toggle("active", l.getAttribute("href") === `#${current}`);
    });
  };
  window.addEventListener("scroll", debounce(onScroll, 40), { passive: true });
  onScroll();
}

/* ============================================================
   6. SCROLL EFFECTS & ANIMATIONS
   ============================================================ */
function initScrollEffects() {
  const progress = $("#scrollProgress");
  const backToTop = $("#backToTop");
  const heroBg = $("#heroBg");

  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${(window.scrollY / max) * 100}%`;
    backToTop.classList.toggle("visible", window.scrollY > 500);
    // Subtle hero parallax (only while hero visible)
    if (window.scrollY < window.innerHeight) {
      heroBg.style.transform = `translateY(${window.scrollY * 0.35}px)`;
    }
  }, { passive: true });

  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Reveal-on-scroll via IntersectionObserver
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

  $$(".fade-up, .fade-left, .fade-right, .scale-in").forEach((el) => {
    if (!el.closest(".hero")) revealObserver.observe(el);
  });

  // Animated counters
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    });
  }, { threshold: 0.6 });
  $$(".counter").forEach((c) => counterObserver.observe(c));
}

/** Observe dynamically added cards for staggered entrance */
let cardObserver;
function observeCards(container) {
  cardObserver ??= new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        cardObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  $$(".fade-up", container).forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 90}ms`;
    cardObserver.observe(el);
  });
}

function animateCounter(el) {
  const target = Number(el.dataset.target);
  const suffix = el.dataset.suffix || "+";
  const duration = 1800;
  const start = performance.now();

  const tick = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
    el.textContent = Math.round(target * eased) + (p === 1 ? suffix : "");
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ============================================================
   7. HERO ROTATING TEXT
   ============================================================ */
function initRotatingText() {
  const el = $("#rotatingText");
  const phrases = ["Explore The World", "Discover New Places", "Create New Memories", "Start Your Adventure"];
  let index = 0;

  setInterval(() => {
    el.classList.add("out");
    setTimeout(() => {
      index = (index + 1) % phrases.length;
      el.textContent = phrases[index];
      el.classList.remove("out");
    }, 450);
  }, 3400);
}

/* ============================================================
   8. DESTINATIONS & FAVORITES
   ============================================================ */
let favorites = store.get("wl-favorites", []);

function renderDestinations(filter = "all") {
  const grid = $("#destGrid");
  const list = filter === "all" ? destinations : destinations.filter((d) => d.categories.includes(filter));

  grid.innerHTML = list.map((d) => `
    <article class="dest-card fade-up" data-id="${d.id}">
      <img src="${d.img}" alt="${d.name}, ${d.country} — travel destination" loading="lazy">
      <button class="fav-btn ${favorites.includes(d.id) ? "active" : ""}" data-fav="${d.id}"
        aria-label="${favorites.includes(d.id) ? "Remove" : "Add"} ${d.name} ${favorites.includes(d.id) ? "from" : "to"} favorites" aria-pressed="${favorites.includes(d.id)}">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="${favorites.includes(d.id) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
      </button>
      <div class="dest-overlay">
        <span class="dest-country">${d.country}</span>
        <h3 class="dest-name">${d.name}</h3>
        <div class="dest-meta">
          <span>${d.tours} tours</span>
          <span>From ${money(d.price)}</span>
          <span class="dest-rating">★ ${d.rating}</span>
        </div>
        <button class="dest-explore" data-explore="${d.name}">Explore →</button>
      </div>
    </article>`).join("");

  observeCards(grid);

  // Favorite buttons
  $$("[data-fav]", grid).forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.fav);
      const dest = destinations.find((d) => d.id === id);
      if (favorites.includes(id)) {
        favorites = favorites.filter((f) => f !== id);
        btn.classList.remove("active");
        btn.querySelector("svg").setAttribute("fill", "none");
        btn.setAttribute("aria-pressed", "false");
        showToast(`${dest.name} removed from favorites`, "info", 2800);
      } else {
        favorites.push(id);
        btn.classList.add("active");
        btn.querySelector("svg").setAttribute("fill", "currentColor");
        btn.setAttribute("aria-pressed", "true");
        showToast(`${dest.name} added to favorites ❤`, "success", 2800);
      }
      store.set("wl-favorites", favorites);
    });
  });

  // Explore → filter packages by destination and scroll there
  $$("[data-explore]", grid).forEach((btn) => {
    btn.addEventListener("click", () => {
      const dest = btn.dataset.explore;
      const opt = [...$("#pkgDest").options].find((o) => o.value === dest);
      $("#pkgDest").value = opt ? dest : "all";
      applyPackageFilters();
      $("#packages").scrollIntoView({ behavior: "smooth" });
      if (!opt) showToast(`No packaged tours for ${dest} yet — contact us for a custom plan!`, "info");
    });
  });
}

function initDestinationFilters() {
  $$("#destFilters .filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("#destFilters .filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderDestinations(btn.dataset.filter);
    });
  });
}

/* ============================================================
   9. TOUR PACKAGES — RENDER / FILTER / SORT
   ============================================================ */
function waLink(pkgTitle) {
  const msg = `Hello, I am interested in booking the "${pkgTitle}" travel package. Please provide more information.`;
  return `https://wa.me/923001234567?text=${encodeURIComponent(msg)}`;
}

function renderPackages(list) {
  const grid = $("#pkgGrid");
  const count = $("#pkgCount");

  if (!list.length) {
    grid.innerHTML = "";
    count.textContent = "No packages match your filters — try widening your search.";
    return;
  }
  count.textContent = `Showing ${list.length} of ${packages.length} packages`;

  grid.innerHTML = list.map((p) => `
    <article class="pkg-card card fade-up" data-id="${p.id}">
      <div class="pkg-media">
        <img src="${p.img}" alt="${p.title} — ${p.dest} tour" loading="lazy">
        <span class="pkg-badge">${p.badge}</span>
        <a class="pkg-wa" href="${waLink(p.title)}" target="_blank" rel="noopener" aria-label="Ask about ${p.title} on WhatsApp">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347M12.05 21.785h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884"/></svg>
        </a>
      </div>
      <div class="pkg-body">
        <span class="pkg-dest">${p.dest}</span>
        <h3 class="pkg-title">${p.title}</h3>
        <div class="pkg-meta">
          <span>🗓 ${p.days} Days</span>
          <span>👥 ${p.group} people</span>
          <span>🏨 ${p.hotel}★ Hotel</span>
          <span>🍽 ${p.meals}</span>
        </div>
        <p class="pkg-desc">${p.desc}</p>
        <div class="pkg-rating">
          <span class="stars" aria-hidden="true">${starsOf(p.rating)}</span>
          <span>${p.rating}</span>
          <span class="pkg-reviews">(${p.reviews} reviews)</span>
        </div>
        <div class="pkg-footer">
          <div class="pkg-price">
            <span class="old">${money(p.oldPrice)}</span>
            <span class="new">${money(p.price)}</span>
            <span class="per">/ person</span>
          </div>
          <div class="pkg-actions">
            <button class="btn btn-outline btn-sm" data-details="${p.id}">View Details</button>
            <button class="btn btn-primary btn-sm ripple" data-book="${p.id}">Book Now</button>
          </div>
        </div>
      </div>
    </article>`).join("");

  observeCards(grid);
  $$("[data-details]", grid).forEach((b) => b.addEventListener("click", () => openTourModal(Number(b.dataset.details))));
  $$("[data-book]", grid).forEach((b) => b.addEventListener("click", () => startBooking(Number(b.dataset.book))));
}

function applyPackageFilters() {
  const dest = $("#pkgDest").value;
  const price = $("#pkgPrice").value;
  const duration = $("#pkgDuration").value;
  const rating = $("#pkgRating").value;
  const sort = $("#pkgSort").value;

  let list = packages.filter((p) => {
    if (dest !== "all" && p.dest !== dest) return false;
    if (price !== "all") {
      const [min, max] = price.split("-").map(Number);
      if (p.price < min || p.price > max) return false;
    }
    if (duration !== "all") {
      const [min, max] = duration.split("-").map(Number);
      if (p.days < min || p.days > max) return false;
    }
    if (rating !== "all" && p.rating < Number(rating)) return false;
    return true;
  });

  const sorters = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
    duration: (a, b) => a.days - b.days,
    recommended: (a, b) => b.rating * Math.log(b.reviews + 1) - a.rating * Math.log(a.reviews + 1)
  };
  list = [...list].sort(sorters[sort]);

  renderPackages(list);
  return list;
}

function initPackageControls() {
  // Populate destination filter + booking/calculator selects + search datalist
  const destNames = [...new Set(packages.map((p) => p.dest))];
  $("#pkgDest").insertAdjacentHTML("beforeend", destNames.map((d) => `<option value="${d}">${d}</option>`).join(""));
  $("#bkDestination").insertAdjacentHTML("beforeend", destinations.map((d) => `<option value="${d.name}">${d.name}, ${d.country}</option>`).join(""));
  $("#calcDest").innerHTML = destinations.map((d) => `<option value="${d.name}">${d.name}</option>`).join("");
  $("#destList").innerHTML = destinations.map((d) => `<option value="${d.name}">`).join("");

  ["pkgDest", "pkgPrice", "pkgDuration", "pkgRating", "pkgSort"].forEach((id) => {
    $("#" + id).addEventListener("change", applyPackageFilters);
  });
}

/* ============================================================
   10. TOUR DETAILS MODAL
   ============================================================ */
const modalState = { lastFocus: null };

function openModal(modal) {
  modalState.lastFocus = document.activeElement;
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add("open"));
  document.body.style.overflow = "hidden";
  modal.querySelector(".modal-close")?.focus();
}

function closeModal(modal) {
  modal.classList.remove("open");
  document.body.style.overflow = "";
  setTimeout(() => { modal.hidden = true; }, 350);
  modalState.lastFocus?.focus();
}

function initModals() {
  $$(".modal").forEach((modal) => {
    // Click outside dialog closes
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(modal); });
    modal.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", () => closeModal(modal)));
  });
  // Escape closes any open modal / lightbox
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    $$(".modal.open").forEach(closeModal);
    if ($("#lightbox").classList.contains("open")) closeLightbox();
  });
}

function openTourModal(id) {
  const p = packages.find((x) => x.id === id);
  if (!p) return;

  $("#tourModalBody").innerHTML = `
    <div class="tm-hero"><img src="${p.img.replace("w=800", "w=1200")}" alt="${p.title}"></div>
    <span class="tm-dest">${p.dest} · ${p.badge}</span>
    <h2 class="tm-title" id="tourModalTitle">${p.title}</h2>
    <div class="tm-meta">
      <span>🗓 ${p.days} Days / ${p.days - 1} Nights</span>
      <span>👥 Group: ${p.group}</span>
      <span>🏨 ${p.hotel}★ Hotel</span>
      <span>🍽 ${p.meals}</span>
      <span class="stars">${starsOf(p.rating)} ${p.rating} (${p.reviews} reviews)</span>
    </div>
    <div class="tm-section"><p>${p.desc}</p></div>
    <div class="tm-section">
      <h4>✨ Tour Highlights</h4>
      <div class="tm-highlights">${p.highlights.map((h) => `<span>${h}</span>`).join("")}</div>
    </div>
    <div class="tm-section">
      <h4>🗺 Day-by-Day Itinerary</h4>
      <ul class="tm-itinerary">
        ${p.itinerary.map((d, i) => `<li><span class="tm-day">Day ${i + 1}</span><span>${d}</span></li>`).join("")}
      </ul>
    </div>
    <div class="tm-cols">
      <div class="tm-section">
        <h4>✅ Included</h4>
        <ul class="tm-list">${p.included.map((x) => `<li class="inc">${x}</li>`).join("")}</ul>
      </div>
      <div class="tm-section">
        <h4>❌ Not Included</h4>
        <ul class="tm-list">${p.excluded.map((x) => `<li class="exc">${x}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="tm-section"><h4>🏨 Hotel Information</h4><p>${p.hotelInfo}</p></div>
    <div class="tm-section">
      <h4>📅 Available Dates</h4>
      <div class="tm-dates">${p.dates.map((d) => `<span>${d}</span>`).join("")}</div>
    </div>
    <div class="tm-footer">
      <div class="tm-price"><strong>${money(p.price)}</strong><span>per traveler · was ${money(p.oldPrice)}</span></div>
      <button class="btn btn-primary btn-lg ripple" id="tmBookBtn">Book This Tour</button>
    </div>`;

  openModal($("#tourModal"));
  $("#tmBookBtn").addEventListener("click", () => {
    closeModal($("#tourModal"));
    startBooking(p.id);
  });
}

/* ============================================================
   11. BOOKING SYSTEM & DYNAMIC PRICE CALCULATOR
   ============================================================ */
function initBooking() {
  const pkgSelect = $("#bkPackage");
  pkgSelect.insertAdjacentHTML("beforeend",
    packages.map((p) => `<option value="${p.id}">${p.title} — ${money(p.price)}/person</option>`).join(""));

  // Min departure date = tomorrow
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  $("#bkDate").min = tomorrow;

  // Selecting a package auto-fills the destination
  pkgSelect.addEventListener("change", () => {
    const p = packages.find((x) => x.id === Number(pkgSelect.value));
    if (p) $("#bkDestination").value = p.dest;
    updateBookingPrice();
  });

  ["bkAdults", "bkChildren", "bkHotel", "bkTransport"].forEach((id) => {
    $("#" + id).addEventListener("input", updateBookingPrice);
  });

  $("#bookingForm").addEventListener("submit", handleBookingSubmit);
}

/** Jump to booking form with a package pre-selected */
function startBooking(pkgId) {
  const p = packages.find((x) => x.id === pkgId);
  $("#bkPackage").value = String(pkgId);
  $("#bkDestination").value = p.dest;
  updateBookingPrice();
  $("#booking").scrollIntoView({ behavior: "smooth" });
  showToast(`"${p.title}" selected — complete the form to book`, "info", 3200);
}

function calcBookingPrice() {
  const p = packages.find((x) => x.id === Number($("#bkPackage").value));
  if (!p) return null;

  const adults = Math.max(1, Number($("#bkAdults").value) || 1);
  const children = Math.max(0, Number($("#bkChildren").value) || 0);
  const hotel = $("#bkHotel").value;
  const transport = $("#bkTransport").value;

  const adultsCost = p.price * adults;
  const childrenCost = p.price * CHILD_RATE * children;
  const hotelCost = HOTEL_UPGRADE[hotel] * (adults + children);
  const transportCost = TRANSPORT_COST[transport];
  const subtotal = adultsCost + childrenCost + hotelCost + transportCost;
  const tax = subtotal * TAX_RATE;

  return { pkg: p, adults, children, adultsCost, childrenCost, hotelCost, transportCost, tax, total: subtotal + tax };
}

function updateBookingPrice() {
  const r = calcBookingPrice();
  if (!r) {
    $("#summaryPkgName").textContent = "Select a package to see pricing";
    ["sumBase", "sumAdults", "sumChildren", "sumHotel", "sumTransport", "sumTax", "sumTotal"]
      .forEach((id) => { $("#" + id).textContent = "$0"; });
    return;
  }
  $("#summaryPkgName").textContent = `${r.pkg.title} · ${r.pkg.days} days · ${money(r.pkg.price)}/adult`;
  $("#sumBase").textContent = money(r.pkg.price);
  $("#sumAdults").textContent = `${money(r.adultsCost)} (×${r.adults})`;
  $("#sumChildren").textContent = `${money(r.childrenCost)} (×${r.children})`;
  $("#sumHotel").textContent = money(r.hotelCost);
  $("#sumTransport").textContent = money(r.transportCost);
  $("#sumTax").textContent = money(r.tax);
  $("#sumTotal").textContent = money(r.total);
}

/** Generic inline-field validator. rules: [el, testFn, message] */
function validateFields(rules) {
  let firstBad = null;
  rules.forEach(([el, test, msg]) => {
    const group = el.closest(".form-group");
    const errEl = group?.querySelector(".error-msg");
    const ok = test(el.value);
    group?.classList.toggle("invalid", !ok);
    if (errEl) errEl.textContent = ok ? "" : msg;
    if (!ok && !firstBad) firstBad = el;
  });
  if (firstBad) firstBad.focus();
  return !firstBad;
}

function handleBookingSubmit(e) {
  e.preventDefault();

  const ok = validateFields([
    [$("#bkName"), (v) => v.trim().length >= 3, "Please enter your full name"],
    [$("#bkEmail"), isEmail, "Please enter a valid email address"],
    [$("#bkPhone"), (v) => /^[+\d][\d\s\-()]{6,}$/.test(v.trim()), "Please enter a valid phone number"],
    [$("#bkCountry"), (v) => v.trim().length >= 2, "Please enter your country"],
    [$("#bkDestination"), (v) => v !== "", "Please select a destination"],
    [$("#bkPackage"), (v) => v !== "", "Please select a tour package"],
    [$("#bkDate"), (v) => v !== "" && new Date(v) > new Date(), "Please pick a future departure date"],
    [$("#bkAdults"), (v) => Number(v) >= 1, "At least 1 adult is required"]
  ]);
  if (!ok) { showToast("Please fix the highlighted fields", "error"); return; }

  const r = calcBookingPrice();
  const ref = "WL-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  const booking = {
    ref,
    name: $("#bkName").value.trim(),
    email: $("#bkEmail").value.trim(),
    phone: $("#bkPhone").value.trim(),
    country: $("#bkCountry").value.trim(),
    destination: $("#bkDestination").value,
    package: r.pkg.title,
    date: $("#bkDate").value,
    adults: r.adults,
    children: r.children,
    hotel: $("#bkHotel").selectedOptions[0].textContent,
    transport: $("#bkTransport").selectedOptions[0].textContent,
    notes: $("#bkNotes").value.trim(),
    total: Math.round(r.total),
    createdAt: new Date().toISOString()
  };

  const all = store.get("wl-bookings", []);
  all.push(booking);
  store.set("wl-bookings", all);

  showBookingConfirmation(booking);
  e.target.reset();
  updateBookingPrice();
}

function showBookingConfirmation(b) {
  const travelDate = new Date(b.date).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  $("#confirmModalBody").innerHTML = `
    <div class="confirm-check">
      <svg viewBox="0 0 24 24" width="42" height="42" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
    </div>
    <h3 id="confirmTitle">Booking Request Received!</h3>
    <p>Thank you, <strong>${b.name}</strong>. Our travel team will contact you within 24 hours to confirm.</p>
    <ul class="confirm-details">
      <li class="ref"><span>Booking Reference</span><strong>${b.ref}</strong></li>
      <li><span>Tour</span><strong>${b.package}</strong></li>
      <li><span>Destination</span><strong>${b.destination}</strong></li>
      <li><span>Travel Date</span><strong>${travelDate}</strong></li>
      <li><span>Travelers</span><strong>${b.adults} Adult${b.adults > 1 ? "s" : ""}${b.children ? `, ${b.children} Child${b.children > 1 ? "ren" : ""}` : ""}</strong></li>
      <li><span>Hotel</span><strong>${b.hotel}</strong></li>
      <li><span>Transport</span><strong>${b.transport}</strong></li>
      <li class="total"><span>Total Price</span><strong>${money(b.total)}</strong></li>
    </ul>
    <div class="confirm-actions">
      <button class="btn btn-primary ripple" id="printBookingBtn">🖨 Print Booking</button>
      <button class="btn btn-outline" data-close-confirm>Done</button>
    </div>`;

  const modal = $("#confirmModal");
  openModal(modal);
  $("#printBookingBtn").addEventListener("click", () => window.print());
  $("[data-close-confirm]").addEventListener("click", () => closeModal(modal));
  showToast("Booking saved! Reference: " + b.ref, "success", 6000);
}

/* ============================================================
   12. TRIP BUDGET CALCULATOR
   ============================================================ */
function initTripCalculator() {
  const inputs = ["calcDest", "calcTravelers", "calcDays", "calcHotel", "calcFood", "calcTransport", "calcActivities"];
  inputs.forEach((id) => $("#" + id).addEventListener("input", updateTripCalculator));
  updateTripCalculator();
}

function updateTripCalculator() {
  const travelers = Math.max(1, Number($("#calcTravelers").value) || 1);
  const days = Math.max(1, Number($("#calcDays").value) || 1);
  const hotelRate = Number($("#calcHotel").value);
  const foodPerDay = Math.max(0, Number($("#calcFood").value) || 0);
  const transport = Math.max(0, Number($("#calcTransport").value) || 0);
  const activities = Math.max(0, Number($("#calcActivities").value) || 0);

  const rooms = Math.ceil(travelers / 2);                 // 2 travelers per room
  const hotelCost = hotelRate * (days - 1 || 1) * rooms;  // nights = days - 1
  const foodCost = foodPerDay * travelers * days;
  const subtotal = hotelCost + foodCost + transport + activities;
  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  $("#calcHotelCost").textContent = money(hotelCost);
  $("#calcFoodCost").textContent = money(foodCost);
  $("#calcTransportCost").textContent = money(transport);
  $("#calcActivitiesCost").textContent = money(activities);
  $("#calcTaxCost").textContent = money(tax);
  $("#calcTotal").textContent = money(total);
  $("#calcPerPerson").textContent = money(total / travelers);
}

/* ============================================================
   13. SERVICES & WHY US
   ============================================================ */
function renderServices() {
  $("#servicesGrid").innerHTML = services.map((s) => `
    <article class="service-card card fade-up">
      <div class="service-icon" aria-hidden="true">${s.icon}</div>
      <h3>${s.title}</h3>
      <p>${s.desc}</p>
    </article>`).join("");
  observeCards($("#servicesGrid"));

  $("#whyGrid").innerHTML = whyUs.map((w) => `
    <article class="why-card fade-up">
      <div class="why-icon" aria-hidden="true">${w.icon}</div>
      <div><h3>${w.title}</h3><p>${w.desc}</p></div>
    </article>`).join("");
  observeCards($("#whyGrid"));
}

/* ============================================================
   14. GALLERY & LIGHTBOX
   ============================================================ */
let lightboxList = [];
let lightboxIndex = 0;

function renderGallery(filter = "all") {
  const grid = $("#galleryGrid");
  lightboxList = filter === "all" ? galleryImages : galleryImages.filter((g) => g.cat === filter);

  grid.innerHTML = lightboxList.map((g, i) => `
    <figure class="gallery-item fade-up" data-index="${i}" tabindex="0" role="button" aria-label="Open ${g.title} in image viewer">
      <img src="${g.img}" alt="${g.title}" loading="lazy">
      <figcaption class="gallery-overlay"><span>${g.cat}</span><strong>${g.title}</strong></figcaption>
    </figure>`).join("");

  observeCards(grid);
  $$(".gallery-item", grid).forEach((item) => {
    const open = () => openLightbox(Number(item.dataset.index));
    item.addEventListener("click", open);
    item.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
  });
}

function initGalleryFilters() {
  $$("#galleryFilters .filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$("#galleryFilters .filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderGallery(btn.dataset.filter);
    });
  });
}

function openLightbox(index) {
  lightboxIndex = index;
  updateLightbox();
  const lb = $("#lightbox");
  lb.hidden = false;
  requestAnimationFrame(() => lb.classList.add("open"));
  document.body.style.overflow = "hidden";
  $("#lightboxClose").focus();
}

function closeLightbox() {
  const lb = $("#lightbox");
  lb.classList.remove("open");
  document.body.style.overflow = "";
  setTimeout(() => { lb.hidden = true; }, 350);
}

function stepLightbox(dir) {
  lightboxIndex = (lightboxIndex + dir + lightboxList.length) % lightboxList.length;
  updateLightbox();
}

function updateLightbox() {
  const g = lightboxList[lightboxIndex];
  const img = $("#lightboxImg");
  img.style.animation = "none";
  void img.offsetWidth;             // restart entrance animation
  img.style.animation = "";
  img.src = g.img.replace("w=700", "w=1400");
  img.alt = g.title;
  $("#lightboxCaption").textContent = g.title;
  $("#lightboxCounter").textContent = `${lightboxIndex + 1} / ${lightboxList.length}`;
}

function initLightbox() {
  $("#lightboxClose").addEventListener("click", closeLightbox);
  $("#lightboxPrev").addEventListener("click", () => stepLightbox(-1));
  $("#lightboxNext").addEventListener("click", () => stepLightbox(1));
  $("#lightbox").addEventListener("click", (e) => { if (e.target === $("#lightbox")) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (!$("#lightbox").classList.contains("open")) return;
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });
}

/* ============================================================
   15. TESTIMONIALS SLIDER
   ============================================================ */
const slider = { index: 0, timer: null };

function renderTestimonials() {
  const track = $("#sliderTrack");
  // Wrap track in an overflow window
  const windowEl = document.createElement("div");
  windowEl.className = "slider-track-window";
  track.parentNode.insertBefore(windowEl, track);
  windowEl.appendChild(track);

  track.innerHTML = testimonials.map((t) => `
    <article class="testimonial" aria-roledescription="slide">
      <img class="testimonial-avatar" src="${t.img}" alt="Photo of ${t.name}" loading="lazy">
      <span class="stars" aria-label="${t.rating} out of 5 stars">${starsOf(t.rating)}</span>
      <p class="testimonial-text">“${t.text}”</p>
      <p class="testimonial-name">${t.name}</p>
      <p class="testimonial-country">${t.country}</p>
      <span class="testimonial-tour">${t.tour}</span>
    </article>`).join("");

  $("#sliderDots").innerHTML = testimonials.map((_, i) =>
    `<button class="dot ${i === 0 ? "active" : ""}" data-slide="${i}" role="tab" aria-label="Go to testimonial ${i + 1}"></button>`).join("");
}

function goToSlide(i) {
  slider.index = (i + testimonials.length) % testimonials.length;
  $("#sliderTrack").style.transform = `translateX(-${slider.index * 100}%)`;
  $$("#sliderDots .dot").forEach((d, idx) => d.classList.toggle("active", idx === slider.index));
}

function startAutoSlide() {
  stopAutoSlide();
  slider.timer = setInterval(() => goToSlide(slider.index + 1), 5200);
}
function stopAutoSlide() { clearInterval(slider.timer); }

function initSlider() {
  renderTestimonials();
  $("#sliderPrev").addEventListener("click", () => { goToSlide(slider.index - 1); startAutoSlide(); });
  $("#sliderNext").addEventListener("click", () => { goToSlide(slider.index + 1); startAutoSlide(); });
  $$("#sliderDots .dot").forEach((d) =>
    d.addEventListener("click", () => { goToSlide(Number(d.dataset.slide)); startAutoSlide(); }));

  const sliderEl = $("#testimonialSlider");
  sliderEl.addEventListener("mouseenter", stopAutoSlide);
  sliderEl.addEventListener("mouseleave", startAutoSlide);

  // Touch swipe support
  let startX = 0;
  sliderEl.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; stopAutoSlide(); }, { passive: true });
  sliderEl.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 45) goToSlide(slider.index + (dx < 0 ? 1 : -1));
    startAutoSlide();
  }, { passive: true });

  startAutoSlide();
}

/* ============================================================
   16. BLOG & BLOG MODAL
   ============================================================ */
function renderBlog() {
  $("#blogGrid").innerHTML = blogPosts.map((b) => `
    <article class="blog-card card fade-up">
      <div class="blog-media">
        <img src="${b.img}" alt="${b.title}" loading="lazy">
        <span class="blog-cat">${b.cat}</span>
      </div>
      <div class="blog-body">
        <div class="blog-meta"><span>📅 ${b.date}</span><span>⏱ ${b.read}</span></div>
        <h3 class="blog-title">${b.title}</h3>
        <p class="blog-excerpt">${b.excerpt}</p>
        <button class="blog-read" data-blog="${b.id}">Read More <span aria-hidden="true">→</span></button>
      </div>
    </article>`).join("");

  observeCards($("#blogGrid"));
  $$("[data-blog]").forEach((btn) => btn.addEventListener("click", () => openBlogModal(Number(btn.dataset.blog))));
}

function openBlogModal(id) {
  const b = blogPosts.find((x) => x.id === id);
  if (!b) return;
  $("#blogModalBody").innerHTML = `
    <div class="article-hero"><img src="${b.img.replace("w=800", "w=1200")}" alt="${b.title}"></div>
    <div class="article-body">
      <span class="blog-cat" style="position:static">${b.cat}</span>
      <h2 id="blogModalTitle" style="margin-top:12px">${b.title}</h2>
      <div class="blog-meta"><span>📅 ${b.date}</span><span>⏱ ${b.read}</span><span>✍ WanderLux Editorial</span></div>
      ${b.content.map(([h, p]) => `${h ? `<h3>${h}</h3>` : ""}<p>${p}</p>`).join("")}
    </div>`;
  openModal($("#blogModal"));
}

/* ============================================================
   17. FAQ ACCORDION
   ============================================================ */
function initFAQ() {
  const items = $$(".faq-item");
  items.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      // Close all (only one open at a time)
      items.forEach((i) => {
        i.classList.remove("open");
        i.querySelector(".faq-question").setAttribute("aria-expanded", "false");
        i.querySelector(".faq-answer").style.maxHeight = null;
      });
      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });
}

/* ============================================================
   18. NEWSLETTER
   ============================================================ */
function handleNewsletter(inputEl) {
  const email = inputEl.value.trim();
  if (!isEmail(email)) {
    showToast("Please enter a valid email address", "error");
    inputEl.focus();
    return;
  }
  const subs = store.get("wl-newsletter", []);
  if (subs.includes(email.toLowerCase())) {
    showToast("You're already subscribed with this email 😊", "warning");
    return;
  }
  subs.push(email.toLowerCase());
  store.set("wl-newsletter", subs);
  inputEl.value = "";
  showToast("Welcome aboard! Travel deals are on their way ✈", "success");
}

function initNewsletter() {
  $("#newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    handleNewsletter($("#newsletterEmail"));
  });
  $("#footerNewsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    handleNewsletter($("#footerNewsletterEmail"));
  });
}

/* ============================================================
   19. CONTACT FORM
   ============================================================ */
function initContactForm() {
  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = validateFields([
      [$("#ctName"), (v) => v.trim().length >= 3, "Please enter your full name"],
      [$("#ctEmail"), isEmail, "Please enter a valid email address"],
      [$("#ctPhone"), (v) => /^[+\d][\d\s\-()]{6,}$/.test(v.trim()), "Please enter a valid phone number"],
      [$("#ctSubject"), (v) => v.trim().length >= 3, "Please enter a subject"],
      [$("#ctMessage"), (v) => v.trim().length >= 10, "Message must be at least 10 characters"]
    ]);
    if (!ok) { showToast("Please fix the highlighted fields", "error"); return; }

    const messages = store.get("wl-messages", []);
    messages.push({
      name: $("#ctName").value.trim(),
      email: $("#ctEmail").value.trim(),
      phone: $("#ctPhone").value.trim(),
      subject: $("#ctSubject").value.trim(),
      message: $("#ctMessage").value.trim(),
      sentAt: new Date().toISOString()
    });
    store.set("wl-messages", messages);

    e.target.reset();
    showToast("Message sent! We'll reply within one business day 💬", "success", 5000);
  });
}

/* ============================================================
   20. SEARCH FORM
   ============================================================ */
function initSearchForm() {
  const today = new Date().toISOString().split("T")[0];
  $("#searchCheckin").min = today;
  $("#searchCheckout").min = today;
  $("#searchCheckin").addEventListener("change", () => {
    $("#searchCheckout").min = $("#searchCheckin").value || today;
  });

  $("#searchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const dest = $("#searchDestination").value.trim();
    const checkin = $("#searchCheckin").value;
    const checkout = $("#searchCheckout").value;
    const travelers = Number($("#searchTravelers").value);
    const type = $("#searchType").value;

    // Validation
    if (!dest) { showToast("Please enter a destination", "warning"); $("#searchDestination").focus(); return; }
    if (!checkin || !checkout) { showToast("Please select check-in and check-out dates", "warning"); return; }
    if (new Date(checkout) <= new Date(checkin)) {
      showToast("Check-out date must be after the check-in date", "error");
      $("#searchCheckout").focus();
      return;
    }
    if (!travelers || travelers < 1) { showToast("Please enter at least 1 traveler", "warning"); return; }

    // Filter packages by destination text + travel type
    const q = dest.toLowerCase();
    const matches = packages.filter((p) => {
      const destMatch = p.dest.toLowerCase().includes(q) || p.title.toLowerCase().includes(q);
      const typeMatch = !type || p.type === type;
      return destMatch && typeMatch;
    });

    if (!matches.length) {
      showToast(`No trips found for "${dest}"${type ? ` (${type})` : ""} — try another destination or type`, "error", 5500);
      return;
    }

    // Reflect result in the package filters and scroll
    const exact = [...$("#pkgDest").options].find((o) => o.value.toLowerCase() === q);
    $("#pkgDest").value = exact ? exact.value : "all";
    ["pkgPrice", "pkgDuration", "pkgRating"].forEach((id) => { $("#" + id).value = "all"; });
    applyPackageFilters();
    if (!exact) renderPackages(matches); // partial-text matches
    $("#pkgCount").textContent = `Showing ${matches.length} matching trip${matches.length > 1 ? "s" : ""} for "${dest}"`;

    showToast(`${matches.length} matching trip${matches.length > 1 ? "s" : ""} found ✈`, "success");
    $("#packages").scrollIntoView({ behavior: "smooth" });
  });
}

/* ============================================================
   21. COOKIE CONSENT
   ============================================================ */
function initCookieConsent() {
  const banner = $("#cookieBanner");
  if (store.get("wl-cookie-choice", null)) return; // already answered

  setTimeout(() => { banner.hidden = false; }, 1600);

  const choose = (choice) => {
    store.set("wl-cookie-choice", choice);
    banner.hidden = true;
    showToast(choice === "accepted" ? "Cookies accepted — thanks!" : "Non-essential cookies declined", "info", 3000);
  };
  $("#cookieAccept").addEventListener("click", () => choose("accepted"));
  $("#cookieDecline").addEventListener("click", () => choose("declined"));
}

/* ============================================================
   22. RIPPLE EFFECT (event delegation)
   ============================================================ */
function initRipples() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".ripple");
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const circle = document.createElement("span");
    circle.className = "ripple-circle";
    circle.style.width = circle.style.height = size + "px";
    circle.style.left = e.clientX - rect.left - size / 2 + "px";
    circle.style.top = e.clientY - rect.top - size / 2 + "px";
    btn.appendChild(circle);
    circle.addEventListener("animationend", () => circle.remove(), { once: true });
  });
}

/* ============================================================
   23. INIT
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNavigation();
  initScrollEffects();
  initRotatingText();

  initPackageControls();
  renderDestinations();
  initDestinationFilters();
  applyPackageFilters();

  initModals();
  initBooking();
  updateBookingPrice();
  initTripCalculator();

  renderServices();
  renderGallery();
  initGalleryFilters();
  initLightbox();
  initSlider();
  renderBlog();

  initFAQ();
  initNewsletter();
  initContactForm();
  initSearchForm();
  initCookieConsent();
  initRipples();
});
