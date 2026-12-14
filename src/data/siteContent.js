import { photo } from './images'

export const BRAND = {
  name: 'Murree Hills Resort',
  short: 'Murree Hills',
  tagline: 'Luxury mountain retreat',
  phone: '+92 51 000 0000',
  phoneHref: 'tel:+92510000000',
  whatsapp: '+92 300 000 0000',
  whatsappHref: 'https://wa.me/923000000000?text=Hello%20Murree%20Hills%20Resort%2C%20I%27d%20like%20to%20ask%20about%20a%20stay.',
  email: 'stay@murreehills.demo',
  address: 'Upper Topa Road, near Kashmir Point, Murree, Punjab 47150, Pakistan',
  mapEmbed: 'https://www.google.com/maps?q=Kashmir+Point+Murree&output=embed',
  mapLink: 'https://maps.google.com/?q=Kashmir+Point+Murree',
  checkInTime: '2:00 pm',
  checkOutTime: '12:00 noon',
}

export const WHY_US = [
  { icon: 'Mountain', title: 'Panoramic ridge views', text: 'Every room faces the pines, the valley or the Kashmir Point ridge.' },
  { icon: 'Sparkles', title: 'Book in 3 simple steps', text: 'Live availability, instant confirmation and no back-and-forth calls.' },
  { icon: 'Flame', title: 'Warm all winter', text: 'Central heating, fireplaces and backup power through every snowfall.' },
  { icon: 'UtensilsCrossed', title: 'Pine & Ember kitchen', text: 'Desi breakfasts, Kashmiri chai and wood-fired dinners on the terrace.' },
  { icon: 'ShieldCheck', title: 'Family-friendly & secure', text: 'Gated grounds, 24/7 front desk, kids corner and on-site parking.' },
  { icon: 'MapPin', title: 'Minutes from Mall Road', text: 'Quiet hillside setting just 8 minutes from GPO Chowk and Mall Road.' },
]

export const EXPERIENCES = [
  { title: 'Patriata Chairlift', distance: '25 min drive', text: 'Glide over pine forests on the cable car and chairlift to the top of New Murree.', image: photo('greenHills', 900) },
  { title: 'Kashmir Point', distance: '5 min walk', text: 'Sunset walks to the viewpoint for sweeping views towards the Pir Panjal range.', image: photo('heroMountains', 900) },
  { title: 'Mall Road', distance: '8 min drive', text: 'Colonial-era promenade with cafés, shawl shops, and the famous Murree chips.', image: photo('snowPines', 900) },
  { title: 'Pipeline Track', distance: '45 min drive', text: 'A gentle 4 km forest trail from Dunga Gali to Ayubia — monkeys included.', image: photo('forestLight', 900) },
  { title: 'Nathia Gali', distance: '1 hr drive', text: 'Higher, cooler and greener — St. Matthew’s Church and Mushkpuri trailhead.', image: photo('ridgeMist', 900) },
  { title: 'Stargazing nights', distance: 'On property', text: 'Clear winter skies, telescopes on the terrace and hot chocolate by the fire.', image: photo('starryPeaks', 900) },
]

export const GALLERY = [
  { src: photo('chaletPool', 1400), category: 'Property', title: 'The main lodge at dusk' },
  { src: photo('heroMountains', 1400), category: 'Mountain Views', title: 'Sea of clouds over the Galiyat' },
  { src: photo('roomDeluxe', 1400), category: 'Rooms', title: 'Deluxe Mountain View Room' },
  { src: photo('dining', 1400), category: 'Dining', title: 'Pine & Ember dining room' },
  { src: photo('hikers', 1400), category: 'Experiences', title: 'Guided ridge hikes' },
  { src: photo('cabinSnow', 1400), category: 'Property', title: 'Cottages after the first snowfall' },
  { src: photo('roomSuite', 1400), category: 'Rooms', title: 'Executive Suite lounge' },
  { src: photo('ridgeMist', 1400), category: 'Mountain Views', title: 'Morning mist over the pines' },
  { src: photo('breakfast', 1400), category: 'Dining', title: 'Mountain breakfast' },
  { src: photo('campfire', 1400), category: 'Experiences', title: 'Bonfire evenings' },
  { src: photo('lobby', 1400), category: 'Property', title: 'Terrace lounge with a view' },
  { src: photo('roomFamily', 1400), category: 'Rooms', title: 'Family Suite' },
  { src: photo('starryPeaks', 1400), category: 'Mountain Views', title: 'Winter night sky' },
  { src: photo('restaurantWarm', 1400), category: 'Dining', title: 'Evening at the café' },
  { src: photo('spa', 1400), category: 'Experiences', title: 'Cedar spa rituals' },
  { src: photo('cabinPines', 1400), category: 'Property', title: 'Premium Cottage in the pines' },
  { src: photo('logChalet', 1400), category: 'Rooms', title: 'Luxury Mountain Villa' },
  { src: photo('greenHills', 1400), category: 'Mountain Views', title: 'Monsoon green hills' },
  { src: photo('tea', 1400), category: 'Dining', title: 'Kashmiri chai service' },
  { src: photo('friends', 1400), category: 'Experiences', title: 'Sunset at Kashmir Point' },
]

export const FAQS = [
  { q: 'What are the check-in and check-out times?', a: 'Check-in is from 2:00 pm and check-out is until 12:00 noon. Early check-in and late check-out are subject to availability.' },
  { q: 'Is the road to the resort accessible in snowfall?', a: 'Yes. The road is cleared regularly, and our team can arrange a 4x4 pick-up from Mall Road during heavy snow. We recommend tyre chains in January and February.' },
  { q: 'Do you have backup power and heating?', a: 'All rooms have central heating and the property runs on full generator and solar backup, so you stay warm during load-shedding or storms.' },
  { q: 'Can I pay at the property?', a: 'Yes. You can choose “Pay at property” during booking. Online payment is shown as a demo only in this prototype.' },
  { q: 'Are children and families welcome?', a: 'Absolutely. Children under 5 stay free, cots are available on request, and our Family Suite includes a kids corner.' },
  { q: 'What is your cancellation policy?', a: 'Free cancellation up to 72 hours before check-in. Within 72 hours, the first night is charged. Requests can be made from My Bookings.' },
  { q: 'Is parking available?', a: 'Free secure parking is available on-site for all guests, with valet assistance at peak times.' },
]

export const STATS = [
  { value: '2,291 m', label: 'above sea level' },
  { value: '4.9/5', label: 'guest rating' },
  { value: '22', label: 'rooms, suites & villas' },
  { value: '8 min', label: 'to Mall Road' },
]

/** 12 months of historical sample performance for analytics charts (sample data). */
export const ANALYTICS_HISTORY = [
  { month: 'Jan', revenue: 3_850_000, bookings: 118, occupancy: 92, website: 61, ota: 32, phone: 17, walkin: 8 },
  { month: 'Feb', revenue: 3_420_000, bookings: 104, occupancy: 86, website: 55, ota: 29, phone: 13, walkin: 7 },
  { month: 'Mar', revenue: 2_380_000, bookings: 76, occupancy: 61, website: 41, ota: 20, phone: 10, walkin: 5 },
  { month: 'Apr', revenue: 2_560_000, bookings: 82, occupancy: 64, website: 46, ota: 21, phone: 10, walkin: 5 },
  { month: 'May', revenue: 3_120_000, bookings: 97, occupancy: 75, website: 55, ota: 25, phone: 11, walkin: 6 },
  { month: 'Jun', revenue: 4_260_000, bookings: 131, occupancy: 95, website: 76, ota: 33, phone: 14, walkin: 8 },
  { month: 'Jul', revenue: 4_480_000, bookings: 138, occupancy: 97, website: 81, ota: 34, phone: 15, walkin: 8 },
  { month: 'Aug', revenue: 4_120_000, bookings: 126, occupancy: 93, website: 74, ota: 31, phone: 14, walkin: 7 },
  { month: 'Sep', revenue: 2_940_000, bookings: 91, occupancy: 70, website: 54, ota: 22, phone: 10, walkin: 5 },
  { month: 'Oct', revenue: 2_710_000, bookings: 85, occupancy: 66, website: 52, ota: 20, phone: 9, walkin: 4 },
  { month: 'Nov', revenue: 2_890_000, bookings: 89, occupancy: 69, website: 55, ota: 21, phone: 9, walkin: 4 },
  { month: 'Dec', revenue: 4_050_000, bookings: 124, occupancy: 90, website: 78, ota: 29, phone: 11, walkin: 6 },
]
