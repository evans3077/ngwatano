import facebookIconUrl from '../assets/icons/facebook-color-svgrepo-com.svg';
import instagramIconUrl from '../assets/icons/instagram-1-svgrepo-com.svg';
import shareIconUrl from '../assets/icons/share-svgrepo-com.svg';
import tiktokIconUrl from '../assets/icons/tiktok-svgrepo-com.svg';
import whatsappIconUrl from '../assets/icons/whatsapp-svgrepo-com.svg';
import youtubeIconUrl from '../assets/icons/youtube-color-svgrepo-com.svg';

interface BrandIconProps {
  className?: string;
}

export function WhatsAppIcon({ className = 'w-4 h-4' }: BrandIconProps) {
  return (
    <img
      src={whatsappIconUrl}
      alt=""
      aria-hidden="true"
      decoding="async"
      className={`inline-block shrink-0 object-contain select-none ${className}`}
    />
  );
}

export function YouTubeIcon({ className = 'w-4 h-4' }: BrandIconProps) {
  return (
    <img
      src={youtubeIconUrl}
      alt=""
      aria-hidden="true"
      decoding="async"
      className={`inline-block shrink-0 object-contain select-none ${className}`}
    />
  );
}

export function FacebookIcon({ className = 'w-4 h-4' }: BrandIconProps) {
  return (
    <img
      src={facebookIconUrl}
      alt=""
      aria-hidden="true"
      decoding="async"
      className={`inline-block shrink-0 object-contain rounded-[3px] select-none ${className}`}
    />
  );
}

export function InstagramIcon({ className = 'w-4 h-4' }: BrandIconProps) {
  return (
    <img
      src={instagramIconUrl}
      alt=""
      aria-hidden="true"
      decoding="async"
      className={`inline-block shrink-0 object-contain rounded-[3px] select-none ${className}`}
    />
  );
}

export function TikTokIcon({ className = 'w-4 h-4' }: BrandIconProps) {
  return (
    <img
      src={tiktokIconUrl}
      alt=""
      aria-hidden="true"
      decoding="async"
      className={`inline-block shrink-0 object-contain rounded-[3px] select-none ${className}`}
    />
  );
}

export function ShareIcon({
  className = 'w-4 h-4',
  inverted = false,
}: BrandIconProps & { inverted?: boolean }) {
  return (
    <img
      src={shareIconUrl}
      alt=""
      aria-hidden="true"
      decoding="async"
      className={`inline-block shrink-0 object-contain select-none ${
        inverted ? 'brightness-0 invert' : ''
      } ${className}`}
    />
  );
}
