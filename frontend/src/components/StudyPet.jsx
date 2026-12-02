import './study-pet.css';

// Every species shares one frame (viewBox 0 0 120 120): head at (60, 50), body at (60, 92),
// eyes at (49, 51) and (71, 51), so stage extras and moods line up for all of them.
const LOOKS = {
    cat: { word: 'cat', paw: '#FBE3CC', scarf: '#C8553D', scarfDark: '#A9432F', glass: '#1E3A2C' },
    dog: { word: 'dog', paw: '#F7E7CF', scarf: '#5B8DB8', scarfDark: '#3F6E95', glass: '#1E3A2C' },
    bunny: { word: 'bunny', paw: '#FFFFFF', scarf: '#D9738F', scarfDark: '#B5566F', glass: '#1E3A2C' },
    hamster: { word: 'hamster', paw: '#FFF1DE', scarf: '#4E8B4A', scarfDark: '#3F7A45', glass: '#1E3A2C' },
    fox: { word: 'fox', paw: '#FFF6EC', scarf: '#2F7C80', scarfDark: '#235F62', glass: '#1E3A2C' },
    panda: { word: 'panda', paw: '#2B2B2B', scarf: '#C8553D', scarfDark: '#A9432F', glass: '#C99A2E' },
    penguin: { word: 'penguin', paw: '#3B4A63', scarf: '#C8553D', scarfDark: '#A9432F', glass: '#F2A541' },
    duck: { word: 'duck', paw: '#F7D154', scarf: '#5B8DB8', scarfDark: '#3F6E95', glass: '#1E3A2C' },
};

const STAGE_WORDS = ['baby', 'young', 'grown', 'wise'];

const CatArt = () => (
    <>
        <path d="M86 98 C104 96 108 80 100 70" fill="none" stroke="#E3935A" strokeWidth="8" strokeLinecap="round" />
        <ellipse cx="60" cy="92" rx="28" ry="22" fill="#F4B47C" />
        <ellipse cx="60" cy="96" rx="15" ry="13" fill="#FBE3CC" />
        <ellipse cx="49" cy="111" rx="8" ry="5" fill="#FBE3CC" />
        <ellipse cx="71" cy="111" rx="8" ry="5" fill="#FBE3CC" />
        <path d="M34 42 L38 14 L58 30 Z" fill="#F4B47C" />
        <path d="M86 42 L82 14 L62 30 Z" fill="#F4B47C" />
        <path d="M39 36 L41 21 L52 30 Z" fill="#F6C9BF" />
        <path d="M81 36 L79 21 L68 30 Z" fill="#F6C9BF" />
        <circle cx="60" cy="50" r="28" fill="#F4B47C" />
        <path d="M54 25 L55 31 M60 23 L60 30 M66 25 L65 31" stroke="#E3935A" strokeWidth="3" strokeLinecap="round" />
        <ellipse cx="43" cy="61" rx="6" ry="4" fill="#F29C8F" opacity="0.7" />
        <ellipse cx="77" cy="61" rx="6" ry="4" fill="#F29C8F" opacity="0.7" />
        <path d="M57 58 L63 58 L60 61 Z" fill="#E07A6E" />
        <path d="M55 63 Q57.5 66 60 63 Q62.5 66 65 63" fill="none" stroke="#2A2522" strokeWidth="1.8" strokeLinecap="round" />
    </>
);

const DogArt = () => (
    <>
        <path d="M87 94 Q104 88 101 74" fill="none" stroke="#C99560" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx="60" cy="92" rx="28" ry="22" fill="#E9C99A" />
        <ellipse cx="60" cy="97" rx="15" ry="12" fill="#F7E7CF" />
        <ellipse cx="49" cy="111" rx="8" ry="5" fill="#F7E7CF" />
        <ellipse cx="71" cy="111" rx="8" ry="5" fill="#F7E7CF" />
        <circle cx="60" cy="50" r="28" fill="#E9C99A" />
        <ellipse cx="72" cy="49" rx="10" ry="9" fill="#D4A673" />
        <ellipse cx="35" cy="50" rx="9" ry="18" fill="#B9824F" transform="rotate(15 35 50)" />
        <ellipse cx="85" cy="50" rx="9" ry="18" fill="#B9824F" transform="rotate(-15 85 50)" />
        <ellipse cx="60" cy="66" rx="13" ry="9" fill="#F7E7CF" />
        <ellipse cx="45" cy="63" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="75" cy="63" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="60" cy="61" rx="5" ry="3.5" fill="#2A2522" />
        <path d="M55 67 Q60 71 65 67" fill="none" stroke="#2A2522" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M58 69 Q60 75 62 69 Z" fill="#E07A6E" />
    </>
);

const BunnyArt = () => (
    <>
        <ellipse cx="48" cy="22" rx="8" ry="18" fill="#F5F1EC" stroke="#D3C8BB" strokeWidth="2" />
        <ellipse cx="72" cy="22" rx="8" ry="18" fill="#F5F1EC" stroke="#D3C8BB" strokeWidth="2" />
        <ellipse cx="48" cy="24" rx="3.5" ry="12" fill="#F6C9BF" />
        <ellipse cx="72" cy="24" rx="3.5" ry="12" fill="#F6C9BF" />
        <circle cx="88" cy="100" r="7" fill="#FFFFFF" stroke="#D3C8BB" strokeWidth="2" />
        <ellipse cx="60" cy="93" rx="26" ry="21" fill="#F5F1EC" stroke="#D3C8BB" strokeWidth="2" />
        <ellipse cx="49" cy="111" rx="8" ry="5" fill="#FFFFFF" stroke="#D3C8BB" strokeWidth="2" />
        <ellipse cx="71" cy="111" rx="8" ry="5" fill="#FFFFFF" stroke="#D3C8BB" strokeWidth="2" />
        <circle cx="60" cy="50" r="27" fill="#F5F1EC" stroke="#D3C8BB" strokeWidth="2" />
        <ellipse cx="44" cy="61" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="76" cy="61" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="60" cy="58" rx="3" ry="2.2" fill="#E07A6E" />
        <path d="M56 62 Q58 64 60 62 Q62 64 64 62" fill="none" stroke="#2A2522" strokeWidth="1.6" strokeLinecap="round" />
    </>
);

const HamsterArt = () => (
    <>
        <circle cx="37" cy="29" r="9" fill="#E3AE7A" />
        <circle cx="83" cy="29" r="9" fill="#E3AE7A" />
        <circle cx="37" cy="29" r="5" fill="#F6C9BF" />
        <circle cx="83" cy="29" r="5" fill="#F6C9BF" />
        <ellipse cx="60" cy="92" rx="30" ry="23" fill="#E3AE7A" />
        <ellipse cx="60" cy="97" rx="18" ry="15" fill="#FFF1DE" />
        <ellipse cx="49" cy="112" rx="7" ry="4" fill="#F6C9BF" />
        <ellipse cx="71" cy="112" rx="7" ry="4" fill="#F6C9BF" />
        <circle cx="60" cy="52" r="29" fill="#E3AE7A" />
        <ellipse cx="60" cy="67" rx="23" ry="13" fill="#FFF1DE" />
        <ellipse cx="39" cy="64" rx="10" ry="9" fill="#FFF1DE" />
        <ellipse cx="81" cy="64" rx="10" ry="9" fill="#FFF1DE" />
        <ellipse cx="41" cy="64" rx="5" ry="3.5" fill="#F29C8F" opacity="0.7" />
        <ellipse cx="79" cy="64" rx="5" ry="3.5" fill="#F29C8F" opacity="0.7" />
        <circle cx="60" cy="60" r="2.4" fill="#E07A6E" />
        <path d="M57 64 Q60 66.5 63 64" fill="none" stroke="#2A2522" strokeWidth="1.6" strokeLinecap="round" />
    </>
);

const FoxArt = () => (
    <>
        <path d="M84 100 C112 104 118 76 104 62 C102 78 94 88 84 92 Z" fill="#E8833A" />
        <path d="M104 62 C112 68 112 78 109 84 C105 78 102 70 104 62 Z" fill="#FFF6EC" />
        <ellipse cx="60" cy="92" rx="26" ry="22" fill="#E8833A" />
        <ellipse cx="60" cy="95" rx="13" ry="14" fill="#FFF6EC" />
        <ellipse cx="49" cy="112" rx="7" ry="4.5" fill="#3B2A22" />
        <ellipse cx="71" cy="112" rx="7" ry="4.5" fill="#3B2A22" />
        <path d="M34 42 L35 8 L57 28 Z" fill="#E8833A" />
        <path d="M86 42 L85 8 L63 28 Z" fill="#E8833A" />
        <path d="M35 17 L35 8 L43 15 Z" fill="#3B2A22" />
        <path d="M85 17 L85 8 L77 15 Z" fill="#3B2A22" />
        <path d="M40 35 L40 20 L51 29 Z" fill="#FFF6EC" />
        <path d="M80 35 L80 20 L69 29 Z" fill="#FFF6EC" />
        <circle cx="60" cy="50" r="28" fill="#E8833A" />
        <path d="M32 55 Q46 52 60 60 Q74 52 88 55 Q84 76 60 79 Q36 76 32 55 Z" fill="#FFF6EC" />
        <ellipse cx="44" cy="64" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="76" cy="64" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="60" cy="63" rx="4" ry="3" fill="#3B2A22" />
        <path d="M56 68 Q60 71 64 68" fill="none" stroke="#3B2A22" strokeWidth="1.6" strokeLinecap="round" />
    </>
);

const PandaArt = () => (
    <>
        <circle cx="37" cy="27" r="10" fill="#2B2B2B" />
        <circle cx="83" cy="27" r="10" fill="#2B2B2B" />
        <ellipse cx="60" cy="92" rx="28" ry="22" fill="#FFFFFF" stroke="#D9D4CC" strokeWidth="2" />
        <ellipse cx="35" cy="92" rx="9" ry="14" fill="#2B2B2B" transform="rotate(20 35 92)" />
        <ellipse cx="85" cy="92" rx="9" ry="14" fill="#2B2B2B" transform="rotate(-20 85 92)" />
        <ellipse cx="49" cy="111" rx="9" ry="6" fill="#2B2B2B" />
        <ellipse cx="71" cy="111" rx="9" ry="6" fill="#2B2B2B" />
        <circle cx="60" cy="50" r="28" fill="#FFFFFF" stroke="#D9D4CC" strokeWidth="2" />
        <ellipse cx="48" cy="52" rx="8" ry="10" fill="#2B2B2B" transform="rotate(25 48 52)" />
        <ellipse cx="72" cy="52" rx="8" ry="10" fill="#2B2B2B" transform="rotate(-25 72 52)" />
        <ellipse cx="42" cy="65" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="78" cy="65" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="60" cy="62" rx="4" ry="3" fill="#2B2B2B" />
        <path d="M56 67 Q60 70 64 67" fill="none" stroke="#2B2B2B" strokeWidth="1.6" strokeLinecap="round" />
    </>
);

const PenguinArt = () => (
    <>
        <ellipse cx="60" cy="90" rx="28" ry="24" fill="#2E3A4F" />
        <ellipse cx="33" cy="90" rx="7" ry="17" fill="#3B4A63" transform="rotate(18 33 90)" />
        <ellipse cx="87" cy="90" rx="7" ry="17" fill="#3B4A63" transform="rotate(-18 87 90)" />
        <ellipse cx="60" cy="95" rx="18" ry="18" fill="#FFFFFF" />
        <ellipse cx="50" cy="113" rx="8" ry="4" fill="#F2A541" />
        <ellipse cx="70" cy="113" rx="8" ry="4" fill="#F2A541" />
        <circle cx="60" cy="50" r="28" fill="#2E3A4F" />
        <circle cx="50" cy="55" r="14" fill="#FFFFFF" />
        <circle cx="70" cy="55" r="14" fill="#FFFFFF" />
        <ellipse cx="60" cy="64" rx="19" ry="12" fill="#FFFFFF" />
        <ellipse cx="43" cy="64" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="77" cy="64" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <path d="M54 60 L66 60 L60 67 Z" fill="#F2A541" />
    </>
);

const DuckArt = () => (
    <>
        <path d="M86 88 L104 80 L98 96 Z" fill="#E8B731" />
        <ellipse cx="60" cy="92" rx="28" ry="22" fill="#F7D154" />
        <ellipse cx="72" cy="92" rx="13" ry="9" fill="#EBC13F" transform="rotate(-15 72 92)" />
        <ellipse cx="49" cy="112" rx="9" ry="4" fill="#F08A3C" />
        <ellipse cx="71" cy="112" rx="9" ry="4" fill="#F08A3C" />
        <circle cx="60" cy="50" r="28" fill="#F7D154" />
        <path d="M57 24 C55 14 62 10 66 14 C61 15 60 19 61 24 Z" fill="#EBC13F" />
        <ellipse cx="42" cy="61" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="78" cy="61" rx="5" ry="3.5" fill="#F29C8F" opacity="0.6" />
        <ellipse cx="60" cy="63" rx="12" ry="6" fill="#F08A3C" />
        <path d="M49 63 H71" stroke="#C9642A" strokeWidth="1.5" strokeLinecap="round" />
    </>
);

const ART = { cat: CatArt, dog: DogArt, bunny: BunnyArt, hamster: HamsterArt, fox: FoxArt, panda: PandaArt, penguin: PenguinArt, duck: DuckArt };

/**
 * A study pet drawn in SVG.
 * species: cat | dog | bunny | hamster | fox | panda | penguin | duck
 * stage: 1 baby (sprout), 2 young, 3 grown (scarf), 4 wise (scarf and glasses)
 * mood: awake | study (reads a book) | asleep (closed eyes and zz)
 * label: accessible name; pass '' when nearby text already names the pet.
 */
export default function StudyPet({ species = 'cat', stage = 2, mood = 'awake', size = 120, label, className = '' }) {
    const id = LOOKS[species] ? species : 'cat';
    const look = LOOKS[id];
    const Art = ART[id];
    const level = Math.min(4, Math.max(1, Math.round(Number(stage)) || 1));
    const asleep = mood === 'asleep';
    const studying = mood === 'study';
    const eyeY = studying ? 54 : 51;
    const eyeR = level === 1 ? 4.8 : 4;
    const lid = id === 'panda' ? '#FFFFFF' : '#2A2522';
    const decorative = label === '';
    const name = label ?? `A ${STAGE_WORDS[level - 1]} ${look.word}${asleep ? ', napping' : studying ? ', reading a book' : ''}`;

    return (
        <svg
            className={`study-pet ${className}`.trim()}
            data-mood={asleep ? 'asleep' : studying ? 'study' : 'awake'}
            viewBox="0 0 120 120"
            width={size}
            height={size}
            role={decorative ? undefined : 'img'}
            aria-label={decorative ? undefined : name}
            aria-hidden={decorative ? 'true' : undefined}
            focusable="false"
        >
            <g className="study-pet-body">
                <Art />
                {level === 1 && (
                    <g>
                        <path d="M60 24 V12" stroke="#3F7A45" strokeWidth="2.5" strokeLinecap="round" />
                        <path d="M60 16 C54 16 50 12 50 8 C56 8 60 11 60 16 Z" fill="#5E9E52" />
                        <path d="M60 14 C66 14 70 10 70 6 C64 6 60 9 60 14 Z" fill="#7AB665" />
                    </g>
                )}
                {level >= 3 && (
                    <g>
                        <path d="M37 72 Q60 84 83 72 L84 79 Q60 91 36 79 Z" fill={look.scarf} />
                        <path d="M68 82 L75 98 L65 96 Z" fill={look.scarfDark} />
                    </g>
                )}
                {studying && (
                    <g>
                        <path d="M30 92 L60 86 L90 92 L90 112 L60 106 L30 112 Z" fill="#FFFFFF" stroke="#2F5D46" strokeWidth="2" strokeLinejoin="round" />
                        <path d="M60 86 V106" stroke="#2F5D46" strokeWidth="2" />
                        <path d="M37 96 H52 M37 101 H50 M68 96 H83 M70 101 H83" stroke="#B5C7B3" strokeWidth="1.5" strokeLinecap="round" />
                        <ellipse cx="34" cy="100" rx="7" ry="5" fill={look.paw} />
                        <ellipse cx="86" cy="100" rx="7" ry="5" fill={look.paw} />
                    </g>
                )}
                {asleep ? (
                    <g>
                        <path d="M44 51 Q49 56 54 51" fill="none" stroke={lid} strokeWidth="2.2" strokeLinecap="round" />
                        <path d="M66 51 Q71 56 76 51" fill="none" stroke={lid} strokeWidth="2.2" strokeLinecap="round" />
                    </g>
                ) : (
                    <g>
                        {id === 'panda' && (
                            <>
                                <circle cx="49" cy={eyeY} r="6" fill="#FFFFFF" />
                                <circle cx="71" cy={eyeY} r="6" fill="#FFFFFF" />
                            </>
                        )}
                        <circle cx="49" cy={eyeY} r={eyeR} fill="#2A2522" />
                        <circle cx="71" cy={eyeY} r={eyeR} fill="#2A2522" />
                        <circle cx="50.5" cy={eyeY - 1.5} r="1.4" fill="#FFFFFF" />
                        <circle cx="72.5" cy={eyeY - 1.5} r="1.4" fill="#FFFFFF" />
                    </g>
                )}
                {level >= 4 && (
                    <g>
                        <circle cx="49" cy="51" r="8.5" fill="none" stroke={look.glass} strokeWidth="2.4" />
                        <circle cx="71" cy="51" r="8.5" fill="none" stroke={look.glass} strokeWidth="2.4" />
                        <path d="M57.5 51 H62.5" stroke={look.glass} strokeWidth="2.4" />
                    </g>
                )}
            </g>
            {asleep && (
                <g className="study-pet-zz" fill="#3E6B4E" fontFamily="Outfit, sans-serif" fontWeight="700">
                    <text x="96" y="26" fontSize="18">z</text>
                    <text x="108" y="14" fontSize="13">z</text>
                </g>
            )}
        </svg>
    );
}
