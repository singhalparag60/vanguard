import { useRef, useState } from 'react';
import { Heart, MessageCircle, Send, Plus, MapPin, Camera } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Modal, TapButton, timeAgo, useLiquidFlow, LiquidPill } from './ui';
import { FEED_VISUALS, CategoryImage } from '../visuals';
import type { SocialPost } from '../types';
import type { FormEvent } from 'react';

export function CampusFeed() {
  const { posts } = useApp();
  const [shareOpen, setShareOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Campus <span className="italic text-emerald-700">Insta</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1">Moments, events, clean drives and club news — double-tap what you love.</p>
        </div>
        <TapButton
          onClick={() => setShareOpen(true)}
          className="self-start sm:self-auto flex items-center gap-2 px-6 py-3 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-sm btn-glow"
        >
          <Plus size={18} /> Share Campus Moment
        </TapButton>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3 items-start">
        {posts.map((p, idx) => (
          <FeedCard key={p.id} post={p} idx={idx} />
        ))}
      </div>

      <ShareModal open={shareOpen} onClose={() => setShareOpen(false)} />
    </div>
  );
}

function FeedCard({ post, idx }: { post: SocialPost; idx: number }) {
  const { toggleLike, addComment, currentUser } = useApp();
  const [burst, setBurst] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const lastTap = useRef(0);

  const handleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 320) {
      if (!post.likedByMe) toggleLike(post.id);
      setBurst(true);
      setTimeout(() => setBurst(false), 1000);
    }
    lastTap.current = now;
  };

  const submitComment = (e: FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(post.id, currentUser?.name || 'Vanguard Member', commentText.trim());
    setCommentText('');
  };

  return (
    <article className="group glass rounded-3xl overflow-hidden rise-in" style={{ animationDelay: `${idx * 60}ms` }}>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className={`w-10 h-10 rounded-full ${post.avatarColor} flex items-center justify-center text-white font-extrabold text-sm ring-2 ring-white shadow-md`}>
          {post.author[0]}
        </div>
        <div className="min-w-0">
          <div className="font-bold text-sm text-slate-900 truncate">{post.author}</div>
          <div className="text-[11px] text-slate-500 flex items-center gap-1">
            <MapPin size={10} /> {post.campusTag} • {timeAgo(post.timestamp)}
          </div>
        </div>
      </div>

      <div className="relative cursor-pointer" onClick={handleTap}>
        <CategoryImage visual={FEED_VISUALS[post.kind] ?? FEED_VISUALS.moment} photoUrl={post.photoUrl} variant={post.id.charCodeAt(post.id.length - 1) % 2} className="aspect-[4/3]" />
        {burst && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <Heart size={96} className="heart-pop text-red-500 fill-red-500 drop-shadow-2xl" />
          </div>
        )}
      </div>

      <div className="px-4 py-3 space-y-2.5">
        <div className="flex items-center gap-4">
          <TapButton
            onClick={() => toggleLike(post.id)}
            className={`transition-all ${post.likedByMe ? 'text-red-500' : 'text-slate-500 hover:text-red-400'}`}
            aria-label="Like"
          >
            <Heart size={22} className={post.likedByMe ? 'fill-red-500' : ''} />
          </TapButton>
          <TapButton
            onClick={() => setShowComments(!showComments)}
            className="text-slate-500 hover:text-emerald-700"
            aria-label="Comments"
          >
            <MessageCircle size={21} />
          </TapButton>
          <span className="ml-auto text-xs font-bold text-slate-600">{post.likes.toLocaleString()} likes</span>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          <span className="font-bold text-slate-900">{post.author}</span> {post.caption}
        </p>

        {showComments && (
          <div className="space-y-2 pt-1 border-t border-slate-100 fade-in">
            {post.comments.map((c, i) => (
              <div key={i} className="text-xs">
                <span className="font-bold text-slate-900">{c.author}</span>{' '}
                <span className="text-slate-600">{c.text}</span>
              </div>
            ))}
            <form onSubmit={submitComment} className="flex items-center gap-2 pt-1">
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 px-3 py-2 rounded-full bg-white/90 border border-slate-200 focus:border-emerald-500 outline-none text-xs"
              />
              <TapButton type="submit" className="p-2 rounded-full bg-lime-400 text-slate-950" aria-label="Send">
                <Send size={13} />
              </TapButton>
            </form>
          </div>
        )}
      </div>
    </article>
  );
}

function ShareModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addPost, currentUser } = useApp();
  const [caption, setCaption] = useState('');
  const [tag, setTag] = useState('Library Lawn');
  const [photo, setPhoto] = useState<string | null>(null);
  const [hue] = useState(() => Math.floor(Math.random() * 360));
  const { containerRef, register, pill, flowing } = useLiquidFlow(tag);

  const submit = () => {
    addPost({
      author: currentUser?.name || 'Vanguard Member',
      caption: caption.trim() || 'Sharing a campus moment.',
      campusTag: tag,
      avatarColor: currentUser?.avatarColor || 'bg-amber-500',
      photoUrl: photo,
      photoHue: hue,
    });
    setCaption('');
    setPhoto(null);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={<span className="flex items-center gap-2"><Camera size={18} className="text-emerald-700" /> Share Campus Moment</span>}>
      <div className="space-y-4">
        <label className="block">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setPhoto(URL.createObjectURL(f));
            }}
          />
          <div className="cursor-pointer rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 transition-colors p-6 flex flex-col items-center gap-2 text-center">
            {photo ? (
              <img src={photo} alt="preview" className="w-full h-40 object-cover rounded-xl" />
            ) : (
              <>
                <Camera size={30} className="text-emerald-600" />
                <div className="font-bold text-slate-700 text-sm">Pick a photo</div>
                <div className="text-xs text-slate-500">Events, sunsets, club wins, clean drives</div>
              </>
            )}
          </div>
        </label>

        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Write a caption... #campuslife"
          rows={3}
          className="w-full px-4 py-3 rounded-xl bg-white/90 border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-lime-200 outline-none text-sm transition-all resize-none"
        />

        <div ref={containerRef} className="relative flex flex-wrap gap-2">
          <LiquidPill pill={pill} flowing={flowing} />
          {['Library Lawn', 'Cafeteria', 'Sports Complex', 'Auditorium', 'Main Gate', 'Hostel Block B'].map((t) => (
            <TapButton
              key={t}
              ref={register(t)}
              onClick={() => setTag(t)}
              className={`relative z-10 px-3 py-1.5 rounded-full text-xs font-bold transition-colors duration-200 ${
                tag === t ? 'text-white' : 'btn-glass text-slate-600'
              }`}
            >
              {t}
            </TapButton>
          ))}
        </div>

        <TapButton
          onClick={submit}
          className="w-full py-3 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-sm btn-glow"
        >
          Post to Campus Insta
        </TapButton>
      </div>
    </Modal>
  );
}
