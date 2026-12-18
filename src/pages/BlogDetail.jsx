import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, applySeo, formatDateLong } from '../lib/api';
import { useSettings } from '../context/SettingsContext';
import { GlassCard, Btn, LoadingScreen, Reveal } from '../components/glass';
import { Breadcrumb } from '../components/public';
import { CalendarHeart, User, ArrowRight } from 'lucide-react';

// Render konten blog: paragraf dipisah baris kosong, baris diawali "## " jadi heading, "- " jadi list.
function ArticleBody({ content }) {
  const blocks = String(content || '').split('\n');
  const out = [];
  let list = [];
  const flushList = (key) => {
    if (list.length) {
      out.push(
        <ul key={key} className="space-y-2 my-4">
          {list.map((li, i) => (
            <li key={i} className="flex gap-2.5 text-[15px] text-plum-soft leading-relaxed">
              <span className="w-1.5 h-1.5 rounded-full bg-gold mt-2.5 shrink-0" />{li}
            </li>
          ))}
        </ul>
      );
      list = [];
    }
  };
  blocks.forEach((line, i) => {
    const t = line.trim();
    if (t.startsWith('## ')) {
      flushList(`l${i}`);
      out.push(<h2 key={i} className="font-display text-2xl font-semibold text-plum mt-8 mb-3">{t.slice(3)}</h2>);
    } else if (t.startsWith('- ')) {
      list.push(t.slice(2));
    } else if (t) {
      flushList(`l${i}`);
      out.push(<p key={i} className="text-[15px] text-plum-soft leading-[1.9] my-4">{t}</p>);
    }
  });
  flushList('end');
  return <div>{out}</div>;
}

export default function BlogDetail() {
  const { slug } = useParams();
  const { settings } = useSettings();
  const [post, setPost] = useState(null);
  const [others, setOthers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.get(`/api/blog?slug=${slug}`), api.get('/api/blog')])
      .then(([p, all]) => {
        setPost(p);
        setOthers(all.filter((x) => x.slug !== slug).slice(0, 3));
        if (p) applySeo({ title: `${p.title} — ${settings.business.name}`, description: p.excerpt });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [slug, settings]);

  if (loading) return <LoadingScreen label="Memuat artikel..." />;
  if (!post) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-plum">Artikel tidak ditemukan</h1>
        <Link to="/blog"><Btn className="mt-6">Kembali ke Blog</Btn></Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-10">
      <Breadcrumb items={[{ label: 'Blog', to: '/blog' }, { label: post.title }]} />
      <motion.article initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <span className="inline-block glass-chip rounded-full px-4 py-1.5 text-xs font-bold text-gold-deep">{post.category}</span>
        <h1 className="font-display text-3xl md:text-[2.6rem] leading-tight font-semibold text-plum mt-4">{post.title}</h1>
        <div className="flex items-center gap-4 mt-4 text-xs text-plum-soft">
          <span className="flex items-center gap-1.5"><User size={13} className="text-gold" /> {post.author}</span>
          <span>{formatDateLong(post.created_at)}</span>
        </div>
        <GlassCard className="p-2.5 mt-6">
          <img src={post.image_url} alt={post.title} className="w-full h-72 md:h-96 object-cover rounded-[18px]" />
        </GlassCard>
        <GlassCard strong className="mt-6 p-6 md:p-9">
          <ArticleBody content={post.content} />
          <div className="mt-8 pt-6 border-t border-plum/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-plum-soft">Ingin merasakan manfaatnya langsung, Bunda?</p>
            <Link to="/booking"><Btn shine className="!px-6"><CalendarHeart size={16} /> Booking Treatment</Btn></Link>
          </div>
        </GlassCard>
      </motion.article>

      {others.length > 0 && (
        <div className="mt-14">
          <Reveal><h2 className="font-display text-2xl font-semibold text-plum mb-5">Artikel Lainnya</h2></Reveal>
          <div className="grid sm:grid-cols-3 gap-4">
            {others.map((o) => (
              <Link key={o.id} to={`/blog/${o.slug}`}>
                <GlassCard className="overflow-hidden group h-full hover:-translate-y-1 transition-all">
                  <img src={o.image_url} alt={o.title} loading="lazy" className="w-full h-32 object-cover" />
                  <div className="p-4">
                    <h3 className="font-display text-sm font-semibold text-plum line-clamp-2 group-hover:text-gold-deep">{o.title}</h3>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-deep mt-2">Baca <ArrowRight size={11} /></span>
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
