import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flower2, Home } from 'lucide-react';
import { applySeo } from '../lib/api';
import { Btn } from '../components/glass';

export default function NotFound() {
  useEffect(() => { applySeo({ title: 'Halaman Tidak Ditemukan' }); }, []);
  return (
    <div className="min-h-[70vh] flex items-center justify-center relative overflow-hidden">
      <div className="blob w-96 h-96 bg-blush -top-20 -left-20" />
      <div className="blob w-80 h-80 bg-gold-soft bottom-0 right-0" style={{ animationDelay: '-5s' }} />
      <div className="relative text-center px-4">
        <Flower2 size={52} className="mx-auto text-gold animate-float-soft" />
        <h1 className="font-display text-7xl md:text-8xl font-bold text-plum mt-6">4<span className="text-gold">0</span>4</h1>
        <p className="font-display text-2xl text-plum mt-2">Halaman ini sedang beristirahat</p>
        <p className="text-plum-soft mt-3 max-w-sm mx-auto text-sm">
          Maaf Bunda, halaman yang dicari tidak ditemukan. Mari kembali ke tempat yang tenang.
        </p>
        <Link to="/"><Btn className="mt-7" shine><Home size={16} /> Kembali ke Beranda</Btn></Link>
      </div>
    </div>
  );
}
