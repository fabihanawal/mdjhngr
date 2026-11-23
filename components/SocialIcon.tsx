import React from 'react';
import { Globe, Send } from 'lucide-react';
import { SocialPlatform } from '../types';

export const SOCIAL_PLATFORM_META: Record<
  SocialPlatform,
  {
    nameBn: string;
    defaultLabel: string;
    placeholderUrl: string;
    badgeClass: string;
    footerHoverClass: string;
  }
> = {
  Facebook: {
    nameBn: 'ফেসবুক (Facebook)',
    defaultLabel: 'ফেসবুক পেজ',
    placeholderUrl: 'https://facebook.com/yourpage',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
    footerHoverClass: 'hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white'
  },
  YouTube: {
    nameBn: 'ইউটিউব (YouTube)',
    defaultLabel: 'ইউটিউব চ্যানেল',
    placeholderUrl: 'https://youtube.com/@yourchannel',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
    footerHoverClass: 'hover:bg-[#FF0000] hover:border-[#FF0000] hover:text-white'
  },
  WhatsApp: {
    nameBn: 'হোয়াটসঅ্যাপ (WhatsApp)',
    defaultLabel: 'হোয়াটসঅ্যাপ চ্যানেল',
    placeholderUrl: 'https://wa.me/8801700000000',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    footerHoverClass: 'hover:bg-[#25D366] hover:border-[#25D366] hover:text-white'
  },
  Instagram: {
    nameBn: 'ইনস্টাগ্রাম (Instagram)',
    defaultLabel: 'ইনস্টাগ্রাম',
    placeholderUrl: 'https://instagram.com/yourprofile',
    badgeClass: 'bg-pink-50 text-pink-700 border-pink-200',
    footerHoverClass: 'hover:bg-[#E4405F] hover:border-[#E4405F] hover:text-white'
  },
  TikTok: {
    nameBn: 'টিকটক (TikTok)',
    defaultLabel: 'টিকটক',
    placeholderUrl: 'https://tiktok.com/@yourhandle',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    footerHoverClass: 'hover:bg-slate-950 hover:border-slate-500 hover:text-white'
  },
  X: {
    nameBn: 'এক্স / টুইটার (X)',
    defaultLabel: 'এক্স (টুইটার)',
    placeholderUrl: 'https://x.com/yourhandle',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    footerHoverClass: 'hover:bg-black hover:border-slate-500 hover:text-white'
  },
  LinkedIn: {
    nameBn: 'লিংকডইন (LinkedIn)',
    defaultLabel: 'লিংকডইন',
    placeholderUrl: 'https://linkedin.com/in/yourprofile',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    footerHoverClass: 'hover:bg-[#0A66C2] hover:border-[#0A66C2] hover:text-white'
  },
  Telegram: {
    nameBn: 'টেলিগ্রাম (Telegram)',
    defaultLabel: 'টেলিগ্রাম চ্যানেল',
    placeholderUrl: 'https://t.me/yourchannel',
    badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-200',
    footerHoverClass: 'hover:bg-[#26A5E4] hover:border-[#26A5E4] hover:text-white'
  },
  Website: {
    nameBn: 'ওয়েবসাইট / পোর্টাল',
    defaultLabel: 'অফিসিয়াল ওয়েবসাইট',
    placeholderUrl: 'https://example.com',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    footerHoverClass: 'hover:bg-emerald-600 hover:border-emerald-500 hover:text-white'
  }
};

export const SocialPlatformIcon: React.FC<{ platform: SocialPlatform; className?: string }> = ({
  platform,
  className = 'w-4 h-4'
}) => {
  switch (platform) {
    case 'Facebook':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M22.675 0H1.325C.593 0 0 .593 0 1.325v21.351C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.593 1.323-1.325V1.325C24 .593 23.407 0 22.675 0Z" />
        </svg>
      );
    case 'YouTube':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
        </svg>
      );
    case 'WhatsApp':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.11.55 4.17 1.6 5.98L0 24l6.23-1.63a11.93 11.93 0 0 0 5.83 1.49h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.19-1.24-6.19-3.51-8.42ZM12.07 21.84h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.22-3.7.97.99-3.61-.24-.37a9.9 9.9 0 0 1-1.52-5.27c0-5.47 4.45-9.92 9.93-9.92 2.65 0 5.14 1.03 7.01 2.91a9.86 9.86 0 0 1 2.9 7.01c0 5.47-4.45 9.92-9.96 9.92Zm5.44-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.19 5.06 4.47.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
        </svg>
      );
    case 'Instagram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
        </svg>
      );
    case 'TikTok':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
        </svg>
      );
    case 'X':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117Z" />
        </svg>
      );
    case 'LinkedIn':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065Zm1.782 13.019H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
        </svg>
      );
    case 'Telegram':
      return <Send className={className} />;
    default:
      return <Globe className={className} />;
  }
};
