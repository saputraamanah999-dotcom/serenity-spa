import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './i18n';
import { ToastProvider, LoadingScreen } from './components/glass';
import {
  AnnouncementBar, Navbar, Footer, FloatingWA, BottomNav, BackToTop, ScrollProgress, Preloader,
} from './components/public';
import { AdminLayout } from './components/admin';

// Public pages
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Packages from './pages/Packages';
import PackageDetail from './pages/PackageDetail';
import Therapists from './pages/Therapists';
import Gallery from './pages/Gallery';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import Testimonials from './pages/Testimonials';
import Promo from './pages/Promo';
import Faq from './pages/Faq';
import Contact from './pages/Contact';
import Booking from './pages/Booking';
import BookingSuccess from './pages/BookingSuccess';
import BookingCheck from './pages/BookingCheck';
import Member from './pages/Member';
import Legal from './pages/Legal';
import NotFound from './pages/NotFound';

// Admin pages
import AdminLogin from './pages/admin/Login';
import Dashboard from './pages/admin/Dashboard';
import BookingsAdmin from './pages/admin/Bookings';
import CalendarPage from './pages/admin/CalendarPage';
import Customers from './pages/admin/Customers';
import { ServicesAdmin, PackagesAdmin, TherapistsAdmin, VouchersAdmin, PromosAdmin, GalleryAdmin, BlogAdmin, FaqsAdmin } from './pages/admin/CrudPages';
import ReviewsAdmin from './pages/admin/Reviews';
import MessagesAdmin from './pages/admin/Messages';
import Reports from './pages/admin/Reports';
import SettingsPage from './pages/admin/SettingsPage';
import NotificationsPage from './pages/admin/NotificationsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div className="mesh-bg min-h-screen relative public-shell">
      <a href="#konten-utama" className="skip-link">Lewati ke konten utama</a>
      <Preloader />
      <ScrollProgress />
      <AnnouncementBar />
      <Navbar />
      <main id="konten-utama">
        <Outlet />
      </main>
      <Footer />
      <FloatingWA />
      <BottomNav />
      <BackToTop />
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen label="Memeriksa sesi..." />;
  if (!user) return <Navigate to="/admin/login" replace />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SettingsProvider>
          <AuthProvider>
            <ToastProvider>
              <BrowserRouter>
                <ScrollToTop />
                <Routes>
              {/* ===== Publik ===== */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/tentang" element={<About />} />
                <Route path="/layanan" element={<Services />} />
                <Route path="/layanan/:slug" element={<ServiceDetail />} />
                <Route path="/paket" element={<Packages />} />
                <Route path="/paket/:slug" element={<PackageDetail />} />
                <Route path="/terapis" element={<Therapists />} />
                <Route path="/galeri" element={<Gallery />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/:slug" element={<BlogDetail />} />
                <Route path="/testimoni" element={<Testimonials />} />
                <Route path="/promo" element={<Promo />} />
                <Route path="/faq" element={<Faq />} />
                <Route path="/kontak" element={<Contact />} />
                <Route path="/booking" element={<Booking />} />
                <Route path="/booking/sukses" element={<BookingSuccess />} />
                <Route path="/booking/cek" element={<BookingCheck />} />
                <Route path="/member" element={<Member />} />
                <Route path="/kebijakan-privasi" element={<Legal type="privacy" />} />
                <Route path="/syarat-ketentuan" element={<Legal type="terms" />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* ===== Admin ===== */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="booking" element={<BookingsAdmin />} />
                <Route path="kalender" element={<CalendarPage />} />
                <Route path="pelanggan" element={<Customers />} />
                <Route path="layanan" element={<ServicesAdmin />} />
                <Route path="paket" element={<PackagesAdmin />} />
                <Route path="terapis" element={<TherapistsAdmin />} />
                <Route path="voucher" element={<VouchersAdmin />} />
                <Route path="promo" element={<PromosAdmin />} />
                <Route path="galeri" element={<GalleryAdmin />} />
                <Route path="blog" element={<BlogAdmin />} />
                <Route path="testimoni" element={<ReviewsAdmin />} />
                <Route path="faq" element={<FaqsAdmin />} />
                <Route path="pesan" element={<MessagesAdmin />} />
                <Route path="laporan" element={<Reports />} />
                <Route path="notifikasi" element={<NotificationsPage />} />
                <Route path="pengaturan" element={<SettingsPage />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </SettingsProvider>
    </LanguageProvider>
    </ThemeProvider>
  );
}
