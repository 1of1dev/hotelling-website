import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/context/AuthContext'
import { UIProvider } from '@/context/UIContext'
import { RequireRole } from '@/components/common/RequireRole'
import { PageLoader } from '@/components/common/PageLoader'
import PublicLayout from '@/layouts/PublicLayout'
import HomePage from '@/pages/public/HomePage'
import RoomsPage from '@/pages/public/RoomsPage'
import RoomDetailPage from '@/pages/public/RoomDetailPage'
import PackagesPage from '@/pages/public/PackagesPage'
import GalleryPage from '@/pages/public/GalleryPage'
import AboutPage from '@/pages/public/AboutPage'
import ContactPage from '@/pages/public/ContactPage'
import BookingPage from '@/pages/public/BookingPage'
import ConfirmationPage from '@/pages/public/ConfirmationPage'
import NotFoundPage from '@/pages/public/NotFoundPage'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import UnauthorizedPage from '@/pages/auth/UnauthorizedPage'

// Customer, reception and admin areas are code-split to keep the public site fast.
const AccountLayout = lazy(() => import('@/pages/customer/AccountLayout'))
const ProfilePage = lazy(() => import('@/pages/customer/ProfilePage'))
const MyBookingsPage = lazy(() => import('@/pages/customer/MyBookingsPage'))
const BookingDetailPage = lazy(() => import('@/pages/customer/BookingDetailPage'))
const DashboardLayout = lazy(() => import('@/layouts/DashboardLayout'))
const AdminOverview = lazy(() => import('@/pages/admin/AdminOverview'))
const BookingsManager = lazy(() => import('@/pages/admin/BookingsManager'))
const RoomsManager = lazy(() => import('@/pages/admin/RoomsManager'))
const PackagesManager = lazy(() => import('@/pages/admin/PackagesManager'))
const CustomersPage = lazy(() => import('@/pages/admin/CustomersPage'))
const PaymentsPage = lazy(() => import('@/pages/admin/PaymentsPage'))
const AnalyticsPage = lazy(() => import('@/pages/admin/AnalyticsPage'))
const SettingsPage = lazy(() => import('@/pages/admin/SettingsPage'))
const NotificationsPage = lazy(() => import('@/pages/admin/NotificationsPage'))
const ReceptionToday = lazy(() => import('@/pages/receptionist/ReceptionToday'))
const AvailabilityPage = lazy(() => import('@/pages/receptionist/AvailabilityPage'))
const NewReservationPage = lazy(() => import('@/pages/receptionist/NewReservationPage'))

export default function App() {
  return (
    <AuthProvider>
      <UIProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="rooms" element={<RoomsPage />} />
              <Route path="rooms/:slug" element={<RoomDetailPage />} />
              <Route path="packages" element={<PackagesPage />} />
              <Route path="experiences" element={<Navigate to="/packages" replace />} />
              <Route path="gallery" element={<GalleryPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="book" element={<BookingPage />} />
              <Route path="booking/confirmation/:reference" element={<ConfirmationPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="unauthorized" element={<UnauthorizedPage />} />

              <Route path="account" element={<RequireRole roles={['customer']}><AccountLayout /></RequireRole>}>
                <Route index element={<Navigate to="bookings" replace />} />
                <Route path="bookings" element={<MyBookingsPage />} />
                <Route path="bookings/:reference" element={<BookingDetailPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route path="admin" element={<RequireRole roles={['admin']}><DashboardLayout area="admin" /></RequireRole>}>
              <Route index element={<AdminOverview />} />
              <Route path="bookings" element={<BookingsManager />} />
              <Route path="rooms" element={<RoomsManager />} />
              <Route path="packages" element={<PackagesManager />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="new-booking" element={<NewReservationPage />} />
            </Route>

            <Route path="reception" element={<RequireRole roles={['receptionist', 'admin']}><DashboardLayout area="reception" /></RequireRole>}>
              <Route index element={<ReceptionToday />} />
              <Route path="bookings" element={<BookingsManager />} />
              <Route path="availability" element={<AvailabilityPage />} />
              <Route path="new-booking" element={<NewReservationPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>
          </Routes>
        </Suspense>
        <Toaster position="top-right" richColors closeButton toastOptions={{ style: { fontFamily: 'Manrope, sans-serif' } }} />
      </UIProvider>
    </AuthProvider>
  )
}
