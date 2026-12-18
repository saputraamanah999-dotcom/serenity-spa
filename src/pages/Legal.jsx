import React, { useEffect } from 'react';
import { applySeo } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { GlassCard, Reveal } from '../components/glass';
import { PageHero, Breadcrumb } from '../components/public';

const PRIVACY = [
  ['Data yang Kami Kumpulkan', 'Kami mengumpulkan data yang Bunda berikan saat booking: nama, nomor WhatsApp, email, catatan kesehatan (alergi/keluhan), serta riwayat kunjungan. Data ini hanya digunakan untuk keperluan reservasi dan peningkatan layanan.'],
  ['Penggunaan Data', 'Data digunakan untuk: konfirmasi & pengingat booking, pengiriman invoice, informasi promo (bila Bunda setuju), dan program loyalitas. Kami tidak menjual data ke pihak ketiga mana pun.'],
  ['Keamanan Data', 'Data disimpan terenkripsi di server database kami (Supabase/PostgreSQL) dengan akses terbatas hanya untuk staf yang berwenang. Bukti pembayaran disimpan di penyimpanan aman.'],
  ['Hak Bunda', 'Bunda berhak meminta salinan data, memperbaiki data yang keliru, atau meminta penghapusan data kapan saja dengan menghubungi kami via WhatsApp atau email.'],
  ['Cookie', 'Website ini menggunakan penyimpanan lokal (localStorage) untuk menyimpan draf booking dan preferensi tampilan — bukan untuk pelacakan iklan.'],
];

const TERMS = [
  ['Pemesanan', 'Booking berlaku setelah terkonfirmasi. Slot dikunci atas nama Bunda setelah booking dibuat. Harap datang 10 menit sebelum jadwal.'],
  ['Pembayaran', 'Pembayaran dapat dilakukan via QRIS, transfer bank, konfirmasi WhatsApp, atau tunai di tempat. Untuk metode bayar di tempat, slot diamankan dengan konfirmasi admin.'],
  ['Reschedule & Pembatalan', 'Reschedule dapat dilakukan maksimal 1 kali, paling lambat H-1 (24 jam sebelum jadwal). Pembatalan mendadak di hari-H atau no-show dapat dikenakan biaya 50% dari total treatment.'],
  ['Keterlambatan', 'Keterlambatan lebih dari 20 menit dapat mengurangi durasi treatment agar tidak mengganggu jadwal pelanggan berikutnya.'],
  ['Kondisi Kesehatan', 'Mohon informasikan kondisi khusus (kehamilan, alergi, riwayat cedera, tekanan darah) saat booking. Untuk ibu hamil, prenatal massage hanya dilakukan pada trimester 2–3 oleh terapis bersertifikat.'],
  ['Privasi & Kenyamanan', 'Demi kenyamanan bersama, seluruh terapis kami wanita dan ruangan bersifat privat. Kami berhak menolak layanan bila terdapat perilaku tidak pantas.'],
];

export default function Legal({ type }) {
  const { settings } = useSettings();
  const isPrivacy = type === 'privacy';
  const content = isPrivacy ? PRIVACY : TERMS;
  const title = isPrivacy ? 'Kebijakan Privasi' : 'Syarat & Ketentuan';

  useEffect(() => {
    applySeo({ title: `${title} — ${settings.business.name}`, description: `${title} ${settings.business.name}.` });
  }, [settings, title]);

  return (
    <div>
      <PageHero title={title} subtitle={`Terakhir diperbarui: Desember 2026 • ${settings.business.name}`} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
        <Breadcrumb items={[{ label: title }]} />
        <div className="space-y-4">
          {content.map(([h, p], i) => (
            <Reveal key={h} delay={i * 0.04}>
              <GlassCard className="p-6">
                <h2 className="font-display text-lg font-semibold text-plum">{i + 1}. {h}</h2>
                <p className="text-sm text-plum-soft leading-relaxed mt-2.5">{p}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
