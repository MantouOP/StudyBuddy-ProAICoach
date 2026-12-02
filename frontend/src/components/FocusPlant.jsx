import './focus-garden.css';

export default function FocusPlant({ progress = 1, variety = 0 }) {
    return (
        <div className={`focus-plant focus-plant--${variety}`} aria-hidden="true">
            <span className="focus-plant-soil" />
            <span className="focus-plant-shoot" style={{ '--growth-scale': 0.24 + progress * 0.76 }}>
                <span className="focus-plant-stem" />
                <span className="focus-plant-leaf focus-plant-leaf--lower" />
                <span className="focus-plant-leaf focus-plant-leaf--middle" />
                <span className="focus-plant-leaf focus-plant-leaf--upper" />
                <span className="focus-plant-leaf focus-plant-leaf--crown" />
            </span>
        </div>
    );
}
