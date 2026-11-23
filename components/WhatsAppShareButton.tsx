import React from 'react';

interface WhatsAppShareButtonProps {
  message: string;
  label?: string;
  variant?: 'primary' | 'hero' | 'outline';
  className?: string;
}

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.11.55 4.17 1.6 5.98L0 24l6.23-1.63a11.93 11.93 0 0 0 5.83 1.49h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.19-1.24-6.19-3.51-8.42ZM12.07 21.84h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.22-3.7.97.99-3.61-.24-.37a9.9 9.9 0 0 1-1.52-5.27c0-5.47 4.45-9.92 9.93-9.92 2.65 0 5.14 1.03 7.01 2.91a9.86 9.86 0 0 1 2.9 7.01c0 5.47-4.45 9.92-9.96 9.92Zm5.44-7.43c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.06 2.87 1.21 3.07.15.2 2.09 3.19 5.06 4.47.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
  </svg>
);

const WhatsAppShareButton: React.FC<WhatsAppShareButtonProps> = ({
  message,
  label = 'WhatsApp-এ শেয়ার করুন',
  variant = 'primary',
  className = ''
}) => {
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

  const variantClasses: Record<NonNullable<WhatsAppShareButtonProps['variant']>, string> = {
    primary:
      'bg-[#16A34A] hover:bg-[#15803D] text-white font-bold shadow-lg shadow-emerald-600/20',
    hero:
      'bg-emerald-900/75 hover:bg-[#16A34A] text-white border border-emerald-400/35 backdrop-blur-md font-bold shadow-lg',
    outline:
      'bg-white hover:bg-emerald-50 text-[#15803D] border border-emerald-200 hover:border-emerald-400 font-bold shadow-sm'
  };

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-3.5 rounded-xl sm:rounded-2xl transition-all hover:-translate-y-0.5 active:scale-95 text-xs sm:text-sm whitespace-nowrap shrink-0 ${variantClasses[variant]} ${className}`}
    >
      <WhatsAppIcon className={`w-4 h-4 shrink-0 ${variant === 'hero' ? 'text-[#25D366]' : ''}`} />
      <span>{label}</span>
    </a>
  );
};

export default WhatsAppShareButton;
