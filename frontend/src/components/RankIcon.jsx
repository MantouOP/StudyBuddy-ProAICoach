import { Crown, Medal, Star, Trophy } from 'lucide-react';
import { rankInk } from '../utils/ranks';

const ICONS = { medal: Medal, trophy: Trophy, star: Star, crown: Crown };

const RankIcon = ({ rank, size = 28 }) => {
    const Icon = ICONS[rank.icon] ?? Medal;
    return <Icon size={size} style={{ color: rankInk(rank) }} aria-hidden="true" />;
};

export default RankIcon;
