// DEMO ONLY: plain-text credentials for a frontend prototype. Never do this in production.
export const DEMO_PASSWORD = 'Demo123!'

export const mockUsers = [
  {
    id: 'usr-admin',
    name: 'Sana Malik',
    email: 'admin@murree.demo',
    password: DEMO_PASSWORD,
    role: 'admin',
    phone: '+92 300 1112233',
    title: 'General Manager',
  },
  {
    id: 'usr-reception',
    name: 'Bilal Ahmed',
    email: 'reception@murree.demo',
    password: DEMO_PASSWORD,
    role: 'receptionist',
    phone: '+92 301 4455667',
    title: 'Front Desk Lead',
  },
  {
    id: 'usr-customer',
    name: 'Ayesha Khan',
    email: 'customer@murree.demo',
    password: DEMO_PASSWORD,
    role: 'customer',
    phone: '+92 333 7788990',
    city: 'Lahore',
  },
]

export const ROLE_META = {
  admin: { label: 'Administrator', home: '/admin' },
  receptionist: { label: 'Receptionist', home: '/reception' },
  customer: { label: 'Customer', home: '/account' },
}
