/**
 * Mountain Concierge — simulated AI assistant.
 *
 * The UI only calls `sendConciergeMessage(history, context)`, which delegates to
 * the active provider. Today that is a rule-based engine using the site's own
 * data. To use a real LLM later, add a provider whose `reply()` POSTs the
 * history to your backend (e.g. FastAPI → Claude) and returns the same shape:
 *
 *   { text: string, rooms?: Room[], actions?: Action[], suggestions?: string[] }
 *   Action = { label, to } (navigate) | { label, message } (send as user)
 */
import { addDays, formatDateShort, today, parseISODate, toISODate } from '@/utils/dates'
import { formatPKR } from '@/utils/format'
import { searchToQuery } from '@/utils/bookingParams'
import { BRAND, EXPERIENCES, FAQS } from '@/data/siteContent'
import { AMENITIES } from '@/data/mockRooms'
import { latency, read } from './db'
import { getRoomsSync, unitsAvailable } from './roomService'
import { getPackagesSync } from './packageService'

export const CONCIERGE = {
  name: 'Mountain Concierge',
  welcome:
    'Assalam-o-Alaikum and welcome to Murree Hills! 🌲 I’m your Mountain Concierge. I can check availability, recommend rooms and packages, share local tips, or help you book in a few taps. How can I help?',
  suggestions: [
    'What rooms are available?',
    'What are your prices?',
    'I want to book a room.',
    'What facilities do you offer?',
    'What can I explore in Murree?',
    'Do you have family packages?',
  ],
}

const has = (text, ...patterns) => patterns.some((p) => (p instanceof RegExp ? p.test(text) : text.includes(p)))

const NUMBER_WORDS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 }

function extractGuests(text) {
  const m = text.match(/(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\s*(people|persons?|guests?|adults?|pax|members|of us|ppl)/)
  if (m) return NUMBER_WORDS[m[1]] || Number(m[1])
  if (has(text, 'couple', 'honeymoon', 'my wife', 'my husband', 'two of us')) return 2
  if (has(text, 'solo', 'just me', 'alone', 'myself')) return 1
  return null
}

function upcomingWeekend() {
  const d = parseISODate(today())
  const day = d.getDay() // 0 Sun … 5 Fri
  const offset = (5 - day + 7) % 7 || 7
  const checkIn = addDays(toISODate(d), offset)
  return { checkIn, checkOut: addDays(checkIn, 2) }
}

function findRoomMention(text, rooms) {
  const keys = [
    ['villa', 'luxury-mountain-villa'],
    ['cottage', 'premium-cottage'],
    ['family suite', 'family-suite'],
    ['executive', 'executive-suite'],
    ['deluxe', 'deluxe-mountain-view-room'],
  ]
  const hit = keys.find(([k]) => text.includes(k))
  return hit ? rooms.find((r) => r.slug === hit[1]) : null
}

function bookLink(extra = {}) {
  return `/book?${searchToQuery(extra)}`
}

/** Rule-based provider: intent detection over the site's live data. */
const ruleBasedProvider = {
  id: 'rule-based-v1',
  async reply(history, ctx = {}) {
    const last = history.filter((m) => m.role === 'user').at(-1)?.text || ''
    const text = last.toLowerCase().trim()
    const rooms = getRoomsSync()
    const packages = getPackagesSync()
    const memory = ctx.memory || {}
    const guests = extractGuests(text) ?? memory.guests ?? null
    const fitting = guests ? rooms.filter((r) => r.capacity.maxGuests >= guests) : rooms
    const priceList = (list) => list.map((r) => `• ${r.name} — ${formatPKR(r.price)}/night`).join('\n')

    // Booking reference lookup
    const ref = last.toUpperCase().match(/MH-[A-Z0-9]{6}/)
    if (ref) {
      const b = read('bookings').find((x) => x.reference === ref[0])
      if (!b) return { text: `I couldn’t find booking ${ref[0]}. Please double-check the reference, or sign in to see all your bookings.`, actions: [{ label: 'My bookings', to: '/account/bookings' }] }
      return {
        text: `Booking ${b.reference} is **${b.status.replace('-', ' ')}** — ${b.roomName}, ${formatDateShort(b.checkIn)} to ${formatDateShort(b.checkOut)}. For changes, open it in My Bookings or call us on ${BRAND.phone}.`,
        actions: [{ label: 'Open My Bookings', to: `/account/bookings/${b.reference}` }],
      }
    }

    // Greetings & thanks
    if (/^(hi|hello|hey|salam|assalam|aoa|good (morning|evening|afternoon))\b/.test(text)) {
      return { text: 'Wa Alaikum Assalam! 😊 Are you planning a getaway to Murree? Tell me your dates or how many guests, and I’ll find the perfect room.', suggestions: CONCIERGE.suggestions.slice(0, 4) }
    }
    if (has(text, 'thank', 'shukriya', 'great', 'perfect', 'awesome') && text.length < 40) {
      return { text: 'My pleasure! If there’s anything else — directions, snowfall tips or a booking — I’m right here. 🌄' }
    }

    // Cancellation of an existing booking
    if (has(text, 'cancel')) {
      const policy = FAQS.find((f) => f.q.includes('cancellation'))
      return {
        text: `${policy.a} If you have an account, open the booking and tap “Request cancellation”.`,
        actions: [{ label: 'Go to My Bookings', to: '/account/bookings' }],
      }
    }

    // Book intent
    if (has(text, 'book', 'reserve', 'reservation')) {
      const q = guests ? { adults: Math.min(guests, 12), rooms: guests > 6 ? 2 : 1 } : {}
      return {
        text: `Wonderful! Booking takes just 3 quick steps: choose your dates, pick a room, and confirm. ${guests ? `I’ve set it up for ${guests} guest${guests > 1 ? 's' : ''}.` : ''} Shall we begin?`,
        actions: [
          { label: 'Start booking', to: bookLink(q) },
          { label: 'Check this weekend', to: bookLink({ ...upcomingWeekend(), ...q, step: 2 }) },
        ],
        memory: { guests },
      }
    }

    // Guest-count recommendations
    if (extractGuests(text) && !has(text, 'price', 'cost', 'rate')) {
      const picks = fitting.sort((a, b) => a.price - b.price).slice(0, 2)
      if (picks.length === 0) {
        return { text: `For a group of ${guests}, I’d suggest booking two rooms — for example our Luxury Mountain Villa (up to 8) plus a Family Suite. Would you like to check availability?`, actions: [{ label: 'Check availability', to: bookLink({ adults: Math.min(guests, 12), rooms: 2 }) }], memory: { guests } }
      }
      return {
        text: `Absolutely! For ${guests} guest${guests > 1 ? 's' : ''}, I’d recommend our ${picks.map((r) => r.name).join(' or ')}. Would you like to check availability?`,
        rooms: picks,
        actions: [{ label: 'Check availability', to: bookLink({ adults: Math.min(guests, 12) }) }, { label: 'What are the prices?', message: 'What is the price?' }],
        memory: { guests },
      }
    }

    // Specific room mention
    const mentioned = findRoomMention(text, rooms)
    if (mentioned && !has(text, 'price', 'cost', 'how much')) {
      return {
        text: `${mentioned.name}: ${mentioned.shortDescription} It sleeps up to ${mentioned.capacity.maxGuests} (${mentioned.bed}) and is ${formatPKR(mentioned.price)}/night including breakfast.`,
        rooms: [mentioned],
        actions: [{ label: 'View details', to: `/rooms/${mentioned.slug}` }, { label: 'Book this room', to: bookLink({ room: mentioned.slug }) }],
      }
    }

    // Prices
    if (has(text, 'price', 'cost', 'rate', 'how much', 'charges', 'tariff', 'expensive', 'cheap', 'budget')) {
      const list = (mentioned ? [mentioned] : fitting).sort((a, b) => a.price - b.price)
      return {
        text: `${guests ? `Here are our rates for rooms that fit ${guests} guest${guests > 1 ? 's' : ''}` : 'Here are our current nightly rates'} (breakfast included):\n${priceList(list)}\n\nA 5% service charge and 16% GST apply. Packages can save you more!`,
        actions: [{ label: 'Check availability', to: bookLink(guests ? { adults: Math.min(guests, 12) } : {}) }, { label: 'See packages', to: '/packages' }],
      }
    }

    // Availability
    if (has(text, 'available', 'availability', 'vacan', 'free room', 'rooms do you have', 'what rooms', 'room types')) {
      const w = upcomingWeekend()
      const lines = rooms.map((r) => {
        const n = unitsAvailable(r, w.checkIn, w.checkOut)
        return `• ${r.name} — ${n === 0 ? 'sold out' : `${n} available`}`
      })
      return {
        text: `Here’s live availability for this coming weekend (${formatDateShort(w.checkIn)}–${formatDateShort(w.checkOut)}):\n${lines.join('\n')}\n\nFor other dates, the booking page checks in real time.`,
        actions: [{ label: 'Book this weekend', to: bookLink({ ...w, step: 2 }) }, { label: 'Choose other dates', to: '/book' }],
      }
    }

    // Packages
    if (has(text, 'package', 'deal', 'offer', 'discount', 'honeymoon', 'romantic', 'family', 'weekend', 'adventure', 'long stay', 'extended')) {
      const pick = has(text, 'family', 'kids', 'children')
        ? packages.filter((p) => p.category === 'Family')
        : has(text, 'honeymoon', 'romantic', 'couple')
          ? packages.filter((p) => p.category === 'Couples')
          : has(text, 'adventure', 'hike', 'trek')
            ? packages.filter((p) => p.category === 'Adventure')
            : packages
      const list = pick.length ? pick : packages
      return {
        text: list.length === 1
          ? `Yes! Our ${list[0].name} is ${formatPKR(list[0].price)} for ${list[0].nights} nights (${list[0].guests}) and includes: ${list[0].includes.slice(0, 4).join(', ')}.`
          : `We have ${list.length} curated packages:\n${list.map((p) => `• ${p.name} — ${formatPKR(p.price)} · ${p.nights} nights`).join('\n')}`,
        actions: [{ label: 'View packages', to: '/packages' }],
      }
    }

    // Explore Murree
    if (has(text, 'explore', 'visit', 'places', 'things to do', 'sightseeing', 'attraction', 'tour', 'mall road', 'patriata', 'kashmir point', 'nathia', 'ayubia', 'pipeline', 'chairlift')) {
      return {
        text: `Murree is full of wonderful spots! Our favourites:\n${EXPERIENCES.map((e) => `• ${e.title} (${e.distance}) — ${e.text}`).join('\n')}\n\nOur front desk can arrange a car, driver or guide.`,
        actions: [{ label: 'Experiences & packages', to: '/packages' }, { label: 'See the gallery', to: '/gallery' }],
      }
    }

    // Facilities (specific first)
    if (has(text, 'wifi', 'wi-fi', 'internet')) return { text: 'Yes — free high-speed fibre Wi-Fi throughout the property, with backup power so you stay connected during load-shedding.' }
    if (has(text, 'parking', 'car')) return { text: 'Free, secure on-site parking is available for all guests, with valet help at busy times. In heavy snow we can arrange a 4x4 pick-up from Mall Road.' }
    if (has(text, 'heating', 'heater', 'cold', 'warm')) return { text: 'Every room has central heating, and our cottages and villa also have wood-burning fireplaces. Generator + solar backup keeps everything warm in winter storms.' }
    if (has(text, 'breakfast', 'food', 'restaurant', 'dinner', 'lunch', 'dining', 'eat')) return { text: 'Breakfast is included with every room. Our Pine & Ember kitchen serves desi favourites, continental dishes and wood-fired dinners on the terrace — plus Kashmiri chai at sunset. 24/7 room service is available too.' }
    if (has(text, 'facilit', 'amenit', 'spa', 'gym', 'services', 'offer')) {
      const all = [...new Set(rooms.flatMap((r) => r.amenities))].map((a) => AMENITIES[a].label)
      return {
        text: `Here’s what we offer across the resort:\n• ${all.slice(0, 10).join('\n• ')}\n\nPlus a cedar spa, bonfire evenings, a kids corner and a 24/7 front desk.`,
        actions: [{ label: 'Browse rooms', to: '/rooms' }],
      }
    }

    // FAQ keywords
    if (has(text, 'check-in', 'check in', 'checkin', 'check-out', 'check out', 'checkout', 'timing', 'time')) return { text: `Check-in is from ${BRAND.checkInTime} and check-out is by ${BRAND.checkOutTime}. Early check-in or late check-out can be arranged subject to availability.` }
    if (has(text, 'snow', 'weather', 'road', 'winter', 'chains')) return { text: FAQS.find((f) => f.q.includes('snowfall')).a }
    if (has(text, 'pay', 'payment', 'card', 'cash', 'jazzcash', 'easypaisa')) return { text: `${FAQS.find((f) => f.q.includes('pay')).a}` }
    if (has(text, 'child', 'kid', 'baby', 'infant')) return { text: FAQS.find((f) => f.q.includes('children')).a, actions: [{ label: 'Family Suite', to: '/rooms/family-suite' }] }
    if (has(text, 'where', 'location', 'address', 'direction', 'map', 'how to reach', 'distance')) {
      return { text: `We’re at ${BRAND.address} — about 1 hr 15 min from Islamabad and 8 minutes from Mall Road.`, actions: [{ label: 'Get directions', to: '/contact' }] }
    }
    if (has(text, 'contact', 'phone', 'call', 'whatsapp', 'email', 'number', 'human', 'staff', 'agent')) {
      return { text: `You can reach our team 24/7 at ${BRAND.phone}, WhatsApp ${BRAND.whatsapp}, or ${BRAND.email}. (Placeholder contact details for this demo.)`, actions: [{ label: 'Contact page', to: '/contact' }] }
    }
    if (has(text, 'room', 'stay', 'accommodation', 'suite')) {
      return { text: `We have ${rooms.length} room types, from ${formatPKR(Math.min(...rooms.map((r) => r.price)))} to ${formatPKR(Math.max(...rooms.map((r) => r.price)))} per night:\n${priceList(rooms)}`, actions: [{ label: 'Browse rooms', to: '/rooms' }, { label: 'Check availability', to: '/book' }] }
    }

    return {
      text: 'I’m not completely sure about that one, but I’m happy to help with rooms, prices, availability, packages, facilities or things to do in Murree. You can also reach our team on WhatsApp.',
      suggestions: CONCIERGE.suggestions.slice(0, 4),
      actions: [{ label: 'Contact the team', to: '/contact' }],
    }
  },
}

let activeProvider = ruleBasedProvider

/** Swap in an LLM-backed provider later without touching the UI. */
export function setConciergeProvider(provider) {
  activeProvider = provider
}

export async function sendConciergeMessage(history, context) {
  const lastText = history.at(-1)?.text || ''
  await latency(Math.min(1600, 600 + lastText.length * 8)) // natural "typing" delay
  return activeProvider.reply(history, context)
}
