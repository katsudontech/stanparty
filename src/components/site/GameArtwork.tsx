import type { PlayableGameId } from '@/games/catalog';

interface GameArtworkProps {
  gameId: PlayableGameId;
  className?: string;
}

export function GameArtwork({ gameId, className = '' }: GameArtworkProps) {
  if (gameId === 'fake-artist') {
    return (
      <svg className={className} viewBox="0 0 240 180" role="img" aria-label="絵筆とキャンバスのイラスト">
        <path d="M33 145c42-25 79-7 109-35 19-18 23-46 51-62" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
        <path d="M39 54h111v79H39z" fill="#fffaf0" stroke="currentColor" strokeWidth="5" />
        <path d="m70 104 21-22 18 14 18-27" fill="none" stroke="#e85d3f" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="m164 123 37-73 13 7-37 73z" fill="#f3c85b" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        <path d="m163 124-5 24 19-16z" fill="#e85d3f" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
        <path d="M62 145h99" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }

  if (gameId === 'coyote') {
    return (
      <svg className={className} viewBox="0 0 240 180" role="img" aria-label="数字カードとコヨーテのイラスト">
        <path d="m68 44-24-20 3 41m125-21 24-20-3 41" fill="#d79a24" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" />
        <path d="M48 77c0-29 32-50 72-50s72 21 72 50v49c0 20-32 34-72 34s-72-14-72-34z" fill="#f2dfa8" stroke="currentColor" strokeWidth="5" />
        <path d="M81 96h1m76 0h1" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
        <path d="m105 119 15 11 15-11" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="85" y="8" width="70" height="75" rx="6" fill="#fffaf0" stroke="currentColor" strokeWidth="5" transform="rotate(3 120 45)" />
        <text x="120" y="61" textAnchor="middle" fontSize="37" fontWeight="900" fill="#d79a24">?</text>
      </svg>
    );
  }

  if (gameId === 'ai-barenai') {
    return (
      <svg className={className} viewBox="0 0 240 180" role="img" aria-label="AIと吹き出しのイラスト">
        <rect x="46" y="30" width="148" height="112" rx="18" fill="#e4d8fa" stroke="currentColor" strokeWidth="5" />
        <circle cx="91" cy="81" r="12" fill="#8b5cf6" /><circle cx="149" cy="81" r="12" fill="#8b5cf6" />
        <path d="M86 111c18 12 40 12 58 0" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M37 58H16v47h21l19 17V41z" fill="#fffaf0" stroke="currentColor" strokeWidth="5" />
        <text x="27" y="91" textAnchor="middle" fontSize="24" fontWeight="900" fill="#8b5cf6">?</text>
      </svg>
    );
  }

  if (gameId === 'ai-barenai-drawing') {
    return (
      <svg className={className} viewBox="0 0 240 180" role="img" aria-label="AIにバレるな！お絵かき版のイラスト">
        <rect x="45" y="25" width="125" height="125" fill="#fffaf0" stroke="currentColor" strokeWidth="5" />
        <path d="M65 117c25-32 37-8 53-36 12-21 21-18 38-37" fill="none" stroke="#ef6c4d" strokeWidth="7" strokeLinecap="round" />
        <path d="m174 131 35-77 12 6-35 77z" fill="#f3c85b" stroke="currentColor" strokeWidth="4" />
        <path d="m173 131-4 22 18-16z" fill="#ef6c4d" stroke="currentColor" strokeWidth="4" />
        <circle cx="190" cy="34" r="20" fill="#f8ded3" stroke="currentColor" strokeWidth="4" />
        <text x="190" y="42" textAnchor="middle" fontSize="22" fontWeight="900" fill="#ef6c4d">?</text>
      </svg>
    );
  }

  if (gameId === 'pinch-hint') {
    return (
      <svg className={className} viewBox="0 0 240 180" role="img" aria-label="ひらめきとアイテムカードのイラスト">
        <path d="M120 22c-25 0-45 19-45 43 0 17 9 27 20 38 5 5 7 12 7 20h36c0-8 2-15 7-20 11-11 20-21 20-38 0-24-20-43-45-43z" fill="#f3c85b" stroke="currentColor" strokeWidth="5" />
        <path d="M105 137h30m-26 12h22" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <rect x="25" y="87" width="53" height="70" rx="5" fill="#fffaf0" stroke="currentColor" strokeWidth="5" transform="rotate(-12 51 122)" />
        <text x="51" y="130" textAnchor="middle" fontSize="30" fontWeight="900" fill="#e85d3f">?</text>
        <rect x="162" y="87" width="53" height="70" rx="5" fill="#fffaf0" stroke="currentColor" strokeWidth="5" transform="rotate(12 189 122)" />
        <text x="189" y="130" textAnchor="middle" fontSize="28" fontWeight="900" fill="#e85d3f">!</text>
      </svg>
    );
  }

  if (gameId === 'carbonated-shake') {
    return (
      <svg className={className} viewBox="0 0 240 180" role="img" aria-label="泡がはじける炭酸ジュースの缶のイラスト">
        <path d="M120 36c-12-18-12-27-12-34m20 35c12-16 17-24 28-30m-47 31C96 25 88 19 77 16" fill="none" stroke="#70c4d8" strokeWidth="7" strokeLinecap="round" />
        <circle cx="69" cy="56" r="8" fill="#fffaf0" stroke="#70c4d8" strokeWidth="4" />
        <circle cx="180" cy="60" r="12" fill="#fffaf0" stroke="#70c4d8" strokeWidth="4" />
        <circle cx="190" cy="105" r="6" fill="#fffaf0" stroke="#70c4d8" strokeWidth="4" />
        <rect x="72" y="35" width="96" height="132" rx="23" fill="#f3c85b" stroke="currentColor" strokeWidth="5" />
        <path d="M80 58h80M80 145h80" fill="none" stroke="currentColor" strokeWidth="4" opacity=".35" />
        <ellipse cx="120" cy="38" rx="38" ry="9" fill="#e6eeee" stroke="currentColor" strokeWidth="4" />
        <path d="M109 37c8-7 19-7 25 0" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        <circle cx="103" cy="91" r="9" fill="#fffaf0" />
        <circle cx="137" cy="113" r="6" fill="#fffaf0" />
        <circle cx="112" cy="132" r="4" fill="#fffaf0" />
        <text x="121" y="101" textAnchor="middle" fontSize="17" fontWeight="900" fill="#e85d3f">FIZZ!</text>
      </svg>
    );
  }

  if (gameId === 'word-trio') {
    return <div className={className + ' flex aspect-[4/3] items-center justify-center gap-1'} role="img" aria-label="三色のことばの手紙">
      {['#a23e2c', '#315c92', '#276345'].map((color, i) => <span aria-hidden="true" key={color} className="text-5xl" style={{ color, transform: 'rotate(' + (i - 1) * 12 + 'deg)' }}>✉</span>)}
    </div>;
  }

  if (gameId === 'skull') {
    return (
      <div className={`${className} flex aspect-[4/3] items-center justify-center gap-1`} role="img" aria-label="花とドクロのディスク">
        <span className="grid aspect-square w-[36%] -translate-y-3 -rotate-12 place-items-center rounded-full border-[3px] border-[#793553] bg-[#f7c9cd] text-[2.4rem] font-black text-[#793553]" aria-hidden="true">✿</span>
        <span className="grid aspect-square w-[36%] translate-y-3 rotate-12 place-items-center rounded-full border-[3px] border-[#793553] bg-[#301c2d] text-[2.4rem] font-black text-[#fff6e9]" aria-hidden="true">☠</span>
      </div>
    );
  }

  if (gameId === 'shittakaburi-show') {
    return <svg className={className} viewBox="0 0 240 180" role="img" aria-label="知ったかぶりで説明する吹き出しとマイク"><path d="M28 28h150v80H85l-30 25v-25H28z" fill="#efdaed" stroke="currentColor" strokeWidth="5"/><text x="102" y="84" textAnchor="middle" fontSize="48" fontWeight="900" fill="#9b4b93">!?</text><rect x="169" y="85" width="32" height="58" rx="16" fill="#f3c85b" stroke="currentColor" strokeWidth="4"/><path d="M185 144v22m-19 0h38" stroke="currentColor" strokeWidth="5"/></svg>;
  }

  if (gameId === 'aiue-battle') {
    return <svg className={className} viewBox="0 0 240 180" role="img" aria-label="秘密の言葉を探る7つの文字マス">
      {['あ', '?', 'い', '?', '?', '?', '?'].map((letter, index) => <g key={index} transform={'translate(' + (16 + index % 4 * 55) + ' ' + (index < 4 ? 35 : 100) + ')'}><rect width="45" height="48" rx="8" fill={letter === '?' ? '#fffaf0' : '#d6eeea'} stroke="currentColor" strokeWidth="3" /><text x="22" y="34" textAnchor="middle" fontSize="29" fontWeight="900" fill="#148b89">{letter}</text></g>)}
    </svg>;
  }

  if (gameId === 'criminal-dances') {
    return (
      <svg className={className} viewBox="0 0 240 180" role="img" aria-label="犯人カードを追う探偵とカードのイラスト">
        <rect x="46" y="32" width="92" height="122" rx="8" fill="#fffaf0" stroke="currentColor" strokeWidth="5" transform="rotate(-9 92 93)" />
        <circle cx="91" cy="80" r="19" fill="#f0d6df" stroke="#8f3d57" strokeWidth="4" />
        <path d="M74 117c11-18 33-18 44 0" fill="none" stroke="#8f3d57" strokeWidth="6" strokeLinecap="round" />
        <rect x="122" y="42" width="74" height="104" rx="8" fill="#f0d6df" stroke="currentColor" strokeWidth="5" transform="rotate(12 159 94)" />
        <path d="M145 87c12-16 25-16 37 0M145 108c12 16 25 16 37 0" fill="none" stroke="#8f3d57" strokeWidth="5" strokeLinecap="round" />
        <path d="M32 30l15 4m-7-17 4 15m-17 6 15-1" stroke="#e85d3f" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg className={className} viewBox="0 0 240 180" role="img" aria-label="糸でつながった数字のイラスト">
      <path d="M25 115c20-70 56-70 73-18s42 50 56 6 36-56 61-12" fill="none" stroke="#3978a8" strokeWidth="7" strokeLinecap="round" />
      <circle cx="45" cy="77" r="25" fill="#fffaf0" stroke="currentColor" strokeWidth="5" />
      <circle cx="118" cy="124" r="28" fill="#fffaf0" stroke="currentColor" strokeWidth="5" />
      <circle cx="190" cy="63" r="30" fill="#fffaf0" stroke="currentColor" strokeWidth="5" />
      <text x="45" y="85" textAnchor="middle" fontSize="23" fontWeight="900" fill="currentColor">12</text>
      <text x="118" y="132" textAnchor="middle" fontSize="23" fontWeight="900" fill="currentColor">54</text>
      <text x="190" y="71" textAnchor="middle" fontSize="23" fontWeight="900" fill="currentColor">91</text>
    </svg>
  );
}
