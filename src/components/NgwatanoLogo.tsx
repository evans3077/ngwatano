interface NgwatanoLogoProps {
  /**
   * 'full' renders the monochrome NGWATANO wordmark above the handshake emblem,
   * matching the official cap embroidery with zero gold/yellow accents.
   * 'mark' renders the standalone crisp handshake emblem for compact header/footer slots.
   */
  variant?: 'full' | 'mark';
  className?: string;
  label?: string;
}

export function NgwatanoLogo({
  variant = 'full',
  className = '',
  label = 'NGWATANO — The Kilifi Kamba Community',
}: NgwatanoLogoProps) {
  if (variant === 'mark') {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 200 132"
        role="img"
        aria-label={label}
        className={className}
      >
        <g transform="translate(0, -2)" fill="currentColor">
          {/* Left Cuff */}
          <polygon points="34,12 49,20 31,58 16,50" />
          {/* Right Cuff */}
          <polygon points="166,12 151,20 169,58 184,50" />

          {/* Right Hand Upper Arch & Thumb */}
          <path d="M 146,23 L 122,12 C 110,7 97,9 88,18 L 71,34 C 67,38 69,44 74,45 C 80,46 86,42 93,37 L 106,27 L 136,52 L 154,58 L 163,54 L 146,23 Z" />

          {/* Left Hand Palm & 4 Clasped Fingers */}
          <path d="M 54,23 L 76,12 C 83,9 90,9 96,12 L 85,22 C 77,29 66,35 66,44 C 66,50 74,53 82,50 L 95,40 L 105,34 L 144,67 C 147,70 147,75 144,78 C 141,81 136,81 133,78 L 114,62 C 113,61 111,63 112,64 L 135,83 C 138,86 138,91 135,94 C 132,97 127,97 124,94 L 104,77 C 103,76 101,78 102,79 L 123,97 C 126,100 126,105 123,108 C 120,111 115,111 112,108 L 94,92 C 93,91 91,93 92,94 L 107,107 C 110,110 110,115 107,118 C 104,121 99,121 96,118 L 44,73 C 39,68 37,62 39,55 L 54,23 Z" />

          {/* Lower-Left Curled Fingertips */}
          <rect x="44" y="69" width="10" height="16" rx="5" transform="rotate(42 49 77)" />
          <rect x="55" y="79" width="10" height="17" rx="5" transform="rotate(42 60 87.5)" />
          <rect x="66" y="89" width="10" height="17" rx="5" transform="rotate(42 71 97.5)" />
          <rect x="78" y="99" width="9.5" height="15" rx="4.75" transform="rotate(42 82.75 106.5)" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 280 200"
      role="img"
      aria-label={label}
      className={className}
    >
      <text
        x="140"
        y="56"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="'Outfit', 'Arial Narrow', 'Impact', system-ui, sans-serif"
        fontSize="40"
        fontWeight="900"
        letterSpacing="1.5"
      >
        NGWATANO
      </text>

      <g transform="translate(40, 68)" fill="currentColor">
        <polygon points="34,12 49,20 31,58 16,50" />
        <polygon points="166,12 151,20 169,58 184,50" />

        <path d="M 146,23 L 122,12 C 110,7 97,9 88,18 L 71,34 C 67,38 69,44 74,45 C 80,46 86,42 93,37 L 106,27 L 136,52 L 154,58 L 163,54 L 146,23 Z" />

        <path d="M 54,23 L 76,12 C 83,9 90,9 96,12 L 85,22 C 77,29 66,35 66,44 C 66,50 74,53 82,50 L 95,40 L 105,34 L 144,67 C 147,70 147,75 144,78 C 141,81 136,81 133,78 L 114,62 C 113,61 111,63 112,64 L 135,83 C 138,86 138,91 135,94 C 132,97 127,97 124,94 L 104,77 C 103,76 101,78 102,79 L 123,97 C 126,100 126,105 123,108 C 120,111 115,111 112,108 L 94,92 C 93,91 91,93 92,94 L 107,107 C 110,110 110,115 107,118 C 104,121 99,121 96,118 L 44,73 C 39,68 37,62 39,55 L 54,23 Z" />

        <rect x="44" y="69" width="10" height="16" rx="5" transform="rotate(42 49 77)" />
        <rect x="55" y="79" width="10" height="17" rx="5" transform="rotate(42 60 87.5)" />
        <rect x="66" y="89" width="10" height="17" rx="5" transform="rotate(42 71 97.5)" />
        <rect x="78" y="99" width="9.5" height="15" rx="4.75" transform="rotate(42 82.75 106.5)" />
      </g>
    </svg>
  );
}
