import { Crown, Medal, Star, Trophy } from 'lucide-react';

const ICONS = { medal: Medal, trophy: Trophy, star: Star, crown: Crown };

const RankIcon = ({ rank, size = 28 }) => {
    const Icon = ICONS[rank.icon] ?? Medal;
    return <Icon color={rank.ink} size={size} aria-hidden="true" />;
};

export default RankIcon;
