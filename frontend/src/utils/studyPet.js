export const PET_SPECIES = [
    { id: 'cat', label: 'Cat', baby: 'Kitten', trait: 'Curious and cosy' },
    { id: 'dog', label: 'Dog', baby: 'Puppy', trait: 'Loyal and cheerful' },
    { id: 'bunny', label: 'Bunny', baby: 'Baby bunny', trait: 'Calm and gentle' },
    { id: 'hamster', label: 'Hamster', baby: 'Pup', trait: 'Tiny and busy' },
    { id: 'fox', label: 'Fox', baby: 'Kit', trait: 'Clever and quick' },
    { id: 'panda', label: 'Panda', baby: 'Cub', trait: 'Slow and steady' },
    { id: 'penguin', label: 'Penguin', baby: 'Chick', trait: 'Brave and bouncy' },
    { id: 'duck', label: 'Duck', baby: 'Duckling', trait: 'Sunny and chatty' },
];

// Growth follows total focus hours. A pet never shrinks or gets sick.
export const PET_STAGES = [
    { stage: 1, from: 0, word: 'Baby', note: 'First focus session' },
    { stage: 2, from: 10, word: 'Young', note: '10 hours of focus' },
    { stage: 3, from: 60, word: 'Grown', note: '60 hours · gets a scarf' },
    { stage: 4, from: 150, word: 'Wise', note: '150 hours · gets glasses' },
];

export const PET_NAME_MAX = 24;
export const DEFAULT_PET = Object.freeze({ species: 'cat', name: 'Mochi' });

export function getSpecies(id) {
    return PET_SPECIES.find(species => species.id === id) ?? PET_SPECIES[0];
}

export function cleanPetName(name) {
    if (typeof name !== 'string') return '';
    const tidy = name.replace(/\p{Cc}+/gu, ' ').replace(/\s+/g, ' ').trim();
    return Array.from(tidy).slice(0, PET_NAME_MAX).join('').trim();
}

// Returns null until the person has picked a pet.
export function cleanPet(raw) {
    if (!raw || typeof raw !== 'object') return null;
    if (!PET_SPECIES.some(species => species.id === raw.species)) return null;
    return { species: raw.species, name: cleanPetName(raw.name) || DEFAULT_PET.name };
}

export function getPetGrowth(totalHours) {
    const value = Number(totalHours);
    const hours = Number.isFinite(value) ? Math.max(0, value) : 0;
    let index = 0;
    PET_STAGES.forEach((item, position) => {
        if (hours >= item.from) index = position;
    });

    const current = PET_STAGES[index];
    const next = PET_STAGES[index + 1] ?? null;
    const progress = next ? (hours - current.from) / (next.from - current.from) : 1;

    return {
        stage: current.stage,
        hours,
        nextStage: next?.stage ?? null,
        nextAt: next?.from ?? null,
        hoursToNext: next ? next.from - hours : 0,
        progress: Math.min(1, Math.max(0, progress)),
    };
}

export function getStageName(speciesId, stage) {
    const species = getSpecies(speciesId);
    const item = PET_STAGES.find(entry => entry.stage === stage) ?? PET_STAGES[0];
    return item.stage === 1 ? species.baby : `${item.word} ${species.label.toLowerCase()}`;
}

export function formatPetHours(hours) {
    const value = Number.isFinite(hours) ? Math.max(0, hours) : 0;
    if (value < 1) {
        const minutes = Math.max(1, Math.ceil(value * 60 - 1e-9));
        return `${minutes} min`;
    }
    const rounded = Math.ceil(value * 10 - 1e-9) / 10;
    const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
    return `${text} ${rounded === 1 ? 'hour' : 'hours'}`;
}
