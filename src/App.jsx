import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './i18n';
import { ToastProvider, LoadingScreen } from './components/glass';
import {
  AnnouncementBar, Navbar, Footer, FloatingWA, BottomNav, BackToTop, ScrollProgress, Preloader,
} from './components/public';
// ============================================================
// Code splitting: setiap halaman di-load on-demand (React.lazy) agar
// bundle awal tetap kecil. Home tetap eager untuk first paint tercepat.
// ============================================================

// Public pages — Home eager (LCP), sisanya lazy
import Home from './pages/Home';
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Packages = lazy(() => import('./pages/Packages'));
const PackageDetail = lazy(() => import('./pages/PackageDetail'));
const Therapists = lazy(() => import('./pages/Therapists'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Blog = lazy(() => import('./pages/Blog'));
const BlogDetail = lazy(() => import('./pages/BlogDetail'));
const Testimonials = lazy(() => import('./pages/Testimonials'));
const Promo = lazy(() => import('./pages/Promo'));
const Faq = lazy(() => import('./pages/Faq'));
const Contact = lazy(() => import('./pages/Contact'));
const Booking = lazy(() => import('./pages/Booking'));
const BookingSuccess = lazy(() => import('./pages/BookingSuccess'));
const BookingCheck = lazy(() => import('./pages/BookingCheck'));
const Member = lazy(() => import('./pages/Member'));
const Legal = lazy(() => import('./pages/Legal'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Admin pages — semua lazy (hanya di-load setelah login)
const AdminLogin = lazy(() => import('./pages/admin/Login'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const BookingsAdmin = lazy(() => import('./pages/admin/Bookings'));
const CalendarPage = lazy(() => import('./pages/admin/CalendarPage'));
const Customers = lazy(() => import('./pages/admin/Customers'));
// Delapan halaman CRUD berbagi satu file modul -> satu chunk bersama
const ServicesAdmin = lazy(() => import('./pages/admin/CrudPages').then((m) => ({ default: m.ServicesAdmin })));
const PackagesAdmin = lazy(() => import('./pages/admin/CrudPages').then((m) => ({ default: m.PackagesAdmin })));
const TherapistsAdmin = lazy(() => import('./pages/admin/CrudPages').then((m) => ({ default: m.TherapistsAdmin })));
const VouchersAdmin = lazy(() => import('./pages/admin/CrudPages').then((m) => ({ default: m.VouchersAdmin })));
const PromosAdmin = lazy(() => import('./pages/admin/CrudPages').then((m) => ({ default: m.PromosAdmin })));
const GalleryAdmin = lazy(() => import('./pages/admin/CrudPages').then((m) => ({ default: m.GalleryAdmin })));
const BlogAdmin = lazy(() => import('./pages/admin/CrudPages').then((m) => ({ default: m.BlogAdmin })));
const FaqsAdmin = lazy(() => import('./pages/admin/CrudPages').then((m) => ({ default: m.FaqsAdmin })));
const ReviewsAdmin = lazy(() => import('./pages/admin/Reviews'));
const MessagesAdmin = lazy(() => import('./pages/admin/Messages'));
const Reports = lazy(() => import('./pages/admin/Reports'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'));
const NotificationsPage = lazy(() => import('./pages/admin/NotificationsPage'));

// AdminLayout juga lazy + dibungkus Suspense tersendiri agar
// seluruh kode admin (sidebar, charts, tabel) tidak masuk bundle publik.
const AdminLayoutLazy = lazy(() =>
  import('./components/admin').then((m) => ({ default: m.AdminLayout }))
);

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
        {/* Suspense di dalam layout: navbar/footer tetap tampil saat chunk halaman di-load */}
        <Suspense fallback={<LoadingScreen label="Memuat halaman..." />}>
          <Outlet />
        </Suspense>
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

// Pembungkus halaman admin: chunk di-load on-demand, sidebar tetap tampil.
function Adm({ Comp }) {
  return (
    <Suspense fallback={<LoadingScreen label="Memuat halaman..." />}>
      <Comp />
    </Suspense>
  );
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
              <Route path="/admin/login" element={
                <Suspense fallback={<LoadingScreen label="Memuat..." />}><AdminLogin /></Suspense>
              } />
              <Route path="/admin" element={
                <ProtectedRoute>
                  <Suspense fallback={<LoadingScreen label="Memuat panel admin..." />}><AdminLayoutLazy /></Suspense>
                </ProtectedRoute>
              }>
                <Route index element={<Adm Comp={Dashboard} />} />
                <Route path="booking" element={<Adm Comp={BookingsAdmin} />} />
                <Route path="kalender" element={<Adm Comp={CalendarPage} />} />
                <Route path="pelanggan" element={<Adm Comp={Customers} />} />
                <Route path="layanan" element={<Adm Comp={ServicesAdmin} />} />
                <Route path="paket" element={<Adm Comp={PackagesAdmin} />} />
                <Route path="terapis" element={<Adm Comp={TherapistsAdmin} />} />
                <Route path="voucher" element={<Adm Comp={VouchersAdmin} />} />
                <Route path="promo" element={<Adm Comp={PromosAdmin} />} />
                <Route path="galeri" element={<Adm Comp={GalleryAdmin} />} />
                <Route path="blog" element={<Adm Comp={BlogAdmin} />} />
                <Route path="testimoni" element={<Adm Comp={ReviewsAdmin} />} />
                <Route path="faq" element={<Adm Comp={FaqsAdmin} />} />
                <Route path="pesan" element={<Adm Comp={MessagesAdmin} />} />
                <Route path="laporan" element={<Adm Comp={Reports} />} />
                <Route path="notifikasi" element={<Adm Comp={NotificationsPage} />} />
                <Route path="pengaturan" element={<Adm Comp={SettingsPage} />} />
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
