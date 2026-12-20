import {useState} from 'react';
import {Package} from 'lucide-react';
import type {ProductMediaItem, StudioIllustrationKey} from '@/src/types/marketplace';

interface ProductImageProps {
  media: ProductMediaItem;
  className?: string;
  imgClassName?: string;
}

function StudioIllustration({kind}: {kind: StudioIllustrationKey}) {
  switch (kind) {
    case 'headphones':
      return (
        <svg viewBox="0 0 280 210" className="h-full w-full" aria-hidden="true">
          <ellipse cx="140" cy="176" rx="68" ry="11" fill="#111315" fillOpacity="0.08" />
          <path
            d="M84 114 C84 62, 196 62, 196 114"
            fill="none"
            stroke="#2a3136"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M90 108 C90 68, 190 68, 190 108"
            fill="none"
            stroke="#4c575e"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect x="68" y="106" width="28" height="52" rx="14" fill="#1f2529" />
          <rect x="88" y="112" width="12" height="40" rx="6" fill="#3a4349" />
          <rect x="184" y="106" width="28" height="52" rx="14" fill="#1f2529" />
          <rect x="180" y="112" width="12" height="40" rx="6" fill="#3a4349" />
          <circle cx="79" cy="132" r="4" fill="#4f5a61" />
          <circle cx="201" cy="132" r="4" fill="#4f5a61" />
        </svg>
      );
    case 'ssd':
      return (
        <svg viewBox="0 0 280 210" className="h-full w-full" aria-hidden="true">
          <ellipse cx="140" cy="170" rx="74" ry="11" fill="#111315" fillOpacity="0.08" />
          <path
            d="M190 112 C226 112, 232 152, 198 158 C176 162, 160 156, 150 156"
            fill="none"
            stroke="#363b40"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <rect x="86" y="64" width="108" height="86" rx="14" fill="#1f2326" />
          <rect x="94" y="72" width="92" height="70" rx="9" fill="#2d3338" />
          <rect x="108" y="88" width="42" height="6" rx="3" fill="#6f7a82" />
          <rect x="108" y="102" width="26" height="4" rx="2" fill="#4f5860" />
          <circle cx="170" cy="126" r="3" fill="#6ee7b7" />
          <rect x="190" y="104" width="10" height="16" rx="2" fill="#9ea6ad" />
        </svg>
      );
    case 'drafter':
      return (
        <svg viewBox="0 0 280 210" className="h-full w-full" aria-hidden="true">
          <ellipse cx="140" cy="176" rx="92" ry="10" fill="#111315" fillOpacity="0.07" />
          <rect x="46" y="42" width="150" height="114" rx="4" fill="#f9f8f5" stroke="#c8c3b8" strokeWidth="2" />
          <line x1="88" y1="42" x2="144" y2="122" stroke="#394046" strokeWidth="5" strokeLinecap="round" />
          <line x1="144" y1="122" x2="180" y2="86" stroke="#394046" strokeWidth="4" strokeLinecap="round" />
          <rect x="100" y="114" width="66" height="9" rx="2" fill="#164e3b" transform="rotate(-12 133 118)" />
          <rect x="128" y="76" width="9" height="62" rx="2" fill="#164e3b" transform="rotate(-12 133 107)" />
          <circle cx="133" cy="118" r="10" fill="#212529" />
          <circle cx="133" cy="118" r="4" fill="#d9d5cc" />
          <rect x="210" y="50" width="24" height="116" rx="6" fill="#23272b" />
          <rect x="208" y="48" width="28" height="14" rx="4" fill="#3a4046" />
        </svg>
      );
    case 'chair':
      return (
        <svg viewBox="0 0 280 210" className="h-full w-full" aria-hidden="true">
          <ellipse cx="140" cy="182" rx="54" ry="8" fill="#111315" fillOpacity="0.08" />
          <rect x="106" y="34" width="68" height="72" rx="18" fill="#26332e" />
          <rect x="114" y="42" width="52" height="56" rx="12" fill="#3c4c46" fillOpacity="0.65" />
          <rect x="94" y="112" width="92" height="16" rx="8" fill="#1b2220" />
          <rect x="86" y="84" width="12" height="32" rx="4" fill="#3b4146" />
          <rect x="182" y="84" width="12" height="32" rx="4" fill="#3b4146" />
          <rect x="135" y="128" width="10" height="36" fill="#3b4146" />
          <line x1="140" y1="164" x2="96" y2="178" stroke="#2c3135" strokeWidth="6" strokeLinecap="round" />
          <line x1="140" y1="164" x2="184" y2="178" stroke="#2c3135" strokeWidth="6" strokeLinecap="round" />
          <circle cx="96" cy="180" r="5" fill="#111315" />
          <circle cx="140" cy="180" r="5" fill="#111315" />
          <circle cx="184" cy="180" r="5" fill="#111315" />
        </svg>
      );
    case 'kettle':
      return (
        <svg viewBox="0 0 280 210" className="h-full w-full" aria-hidden="true">
          <ellipse cx="140" cy="176" rx="64" ry="10" fill="#111315" fillOpacity="0.08" />
          <rect x="92" y="156" width="96" height="14" rx="5" fill="#23272b" />
          <path
            d="M104 68 L176 68 L184 156 L96 156 Z"
            fill="#cfd3d4"
            stroke="#9da3a6"
            strokeWidth="2"
          />
          <path d="M104 68 L128 68 L124 156 L96 156 Z" fill="#e5e8e8" fillOpacity="0.7" />
          <path d="M96 76 L76 82 L94 114" fill="#cfd3d4" stroke="#9da3a6" strokeWidth="2" strokeLinejoin="round" />
          <path
            d="M178 82 C208 82, 208 136, 182 140"
            fill="none"
            stroke="#23272b"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <rect x="108" y="58" width="64" height="10" rx="5" fill="#23272b" />
          <rect x="132" y="50" width="16" height="10" rx="3" fill="#3c4248" />
        </svg>
      );
    case 'labcoat':
      return (
        <svg viewBox="0 0 280 210" className="h-full w-full" aria-hidden="true">
          <ellipse cx="136" cy="182" rx="66" ry="8" fill="#111315" fillOpacity="0.07" />
          <path
            d="M94 48 L120 34 L140 54 L160 34 L186 48 L206 106 L184 112 L176 84 L176 172 L104 172 L104 84 L96 112 L74 106 Z"
            fill="#fcfbf9"
            stroke="#d0cbc2"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <line x1="140" y1="54" x2="140" y2="172" stroke="#d0cbc2" strokeWidth="2" />
          <rect x="112" y="120" width="20" height="22" rx="2" fill="none" stroke="#c8c3b8" strokeWidth="2" />
          <rect x="148" y="120" width="20" height="22" rx="2" fill="none" stroke="#c8c3b8" strokeWidth="2" />
          <circle cx="140" cy="88" r="2.5" fill="#8b9298" />
          <circle cx="140" cy="106" r="2.5" fill="#8b9298" />
          <rect x="180" y="146" width="54" height="24" rx="10" fill="#dbe7e3" stroke="#164e3b" strokeWidth="2" />
          <line x1="207" y1="146" x2="207" y2="170" stroke="#164e3b" strokeWidth="2" />
        </svg>
      );
    case 'guitar':
      return (
        <svg viewBox="0 0 280 210" className="h-full w-full" aria-hidden="true">
          <ellipse cx="140" cy="182" rx="60" ry="8" fill="#111315" fillOpacity="0.08" />
          <g transform="rotate(-24 140 112)">
            <rect x="134" y="20" width="12" height="72" rx="2" fill="#3a2a1e" />
            <rect x="130" y="10" width="20" height="20" rx="3" fill="#2c1f16" />
            <circle cx="140" cy="144" r="34" fill="#c08e59" stroke="#8a5f36" strokeWidth="2" />
            <circle cx="140" cy="104" r="24" fill="#c89762" stroke="#8a5f36" strokeWidth="2" />
            <circle cx="140" cy="122" r="10" fill="#261b12" stroke="#e4cfa8" strokeWidth="2" />
            <rect x="124" y="150" width="32" height="6" rx="2" fill="#2c1f16" />
            <line x1="138" y1="24" x2="138" y2="150" stroke="#f0e6d2" strokeWidth="0.9" />
            <line x1="142" y1="24" x2="142" y2="150" stroke="#f0e6d2" strokeWidth="0.9" />
          </g>
        </svg>
      );
  }
}

export function ProductImage({
  media,
  className = '',
  imgClassName = '',
}: ProductImageProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (media.src && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={{backgroundColor: media.tone}}
      >
        <img
          src={media.src}
          alt={media.alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className={`h-full w-full object-cover ${imgClassName}`}
        />
      </div>
    );
  }

  if (media.illustration) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden p-4 ${className}`}
        style={{backgroundColor: media.tone}}
        role="img"
        aria-label={media.alt}
      >
        <StudioIllustration kind={media.illustration} />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center gap-2 overflow-hidden p-6 text-center text-[#525860] ${className}`}
      style={{backgroundColor: media.tone || '#efede7'}}
      role="img"
      aria-label={media.alt}
    >
      <Package className="h-7 w-7 opacity-60" aria-hidden="true" />
      <span className="text-xs font-medium">{media.label}</span>
    </div>
  );
}
