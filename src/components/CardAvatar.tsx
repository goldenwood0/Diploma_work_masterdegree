import type { CardProfile } from '../api/levelCard';
import { avatarStyle } from '../app/levelCardImage';

// Decorative: the name or the button next to it says whose picture this is. The size comes with className.
export default function CardAvatar({ profile, className }: { profile: Pick<CardProfile, 'avatar' | 'photo'>; className: string }) {
  const style = avatarStyle[profile.avatar];
  return <span aria-hidden="true" className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`} style={{ backgroundColor: style.color }}>
    {profile.photo ? <img src={profile.photo} alt="" className="size-full object-cover" /> : <span className="leading-none">{style.emoji}</span>}
  </span>;
}
