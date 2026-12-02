import { getPlantLayers, getPlantScale } from '../utils/focusGarden';
import './focus-garden.css';

export default function FocusPlant({ minutes, progress = 1, variety = 0, running }) {
    const { branches, canopy, blooms } = getPlantLayers(progress);

    return (
        <div className={`focus-plant focus-plant--${variety}`} data-running={running} aria-hidden="true">
            <span className="focus-plant-soil" />
            <span className="focus-plant-shoot" style={{ '--growth-scale': getPlantScale(minutes, progress) }}>
                <svg className="focus-plant-tree" viewBox="0 0 84 72" focusable="false">
                    <g className="focus-plant-bough">
                        <path className="focus-plant-trunk" d="M32 70c6-4 8-9 8-17 0-7-1-13-4-20l4-2c4 7 6 14 6 22 3-5 7-7 12-8l1 3c-8 3-13 8-12 15 0 3 2 5 5 7H32Z" />
                        <path className="focus-plant-trunk-light" d="M41 64c2-7 2-14 1-19" />
                        <path className="focus-plant-leaf" d="M41 43C28 44 20 36 16 24c12 0 24 6 25 19Z" />
                        <path className="focus-plant-leaf-light" d="M42 41c0-13 10-22 24-24-3 13-12 23-24 24ZM40 34c-8-5-10-13-6-22 7 5 9 13 6 22Z" />
                        <path className="focus-plant-vein" d="M38 40c-5-1-10-6-14-10m22 7c5-2 10-7 14-13" />
                        <g className="focus-plant-layer focus-plant-branches" style={{ '--unfold': branches }}>
                            <path className="focus-plant-trunk" d="M42 57c-5-7-12-11-20-12l1-4c9 2 15 6 20 12l-1 4Zm4-5c5-6 11-10 18-11l1 3c-7 2-13 6-18 12l-1-4Z" />
                            <path className="focus-plant-leaf" d="M28 51C18 55 7 50 6 43c-1-4 3-7 7-7 0-5 6-8 11-5 5-2 11 2 10 7 6 4 2 11-6 13Zm28 0c-6-1-9-6-6-11 2-4 6-5 10-4 1-5 9-6 13-3 5 0 8 3 7 7 4 5-1 10-7 10-4 5-13 4-17 1Z" />
                            <path className="focus-plant-leaf-light" d="M10 41c1-2 3-3 6-3 1-4 6-6 10-3 4-2 8 2 7 5-6 4-14 5-23 1Zm44 0c2-4 6-4 9-3 2-5 8-4 10-1 4-1 6 2 5 5-8 3-16 3-24-1Z" />
                        </g>
                        <g className="focus-plant-layer focus-plant-canopy" style={{ '--unfold': canopy }}>
                            <path className="focus-plant-leaf" d="M34 38c-10 0-16-5-15-10-6-5-2-13 6-13 0-6 7-10 13-8 4-5 13-5 18 1 6-2 13 2 13 8 8 2 10 9 4 14-2 6-10 9-18 7-6 5-16 5-21 1Z" />
                            <path className="focus-plant-leaf-light" d="M21 25c-2-4 3-8 8-7-1-6 7-9 13-7 4-5 11-3 14 2 6-2 11 2 11 7 5 1 7 4 4 7-5 2-12 0-16-1-5 4-13 4-18 0-4 2-12 3-16-1Z" />
                            <path className="focus-plant-vein" d="M29 23c5-2 9-2 12-1m8-5c4 0 8 1 11 3" />
                        </g>
                        <path className="focus-plant-layer focus-plant-blossoms" style={{ '--unfold': blooms }} d="M32 17v5m-2.5-2.5h5M55 12v6m-3-3h6m7 9v5m-2.5-2.5h5M20 38v4m-2-2h4m46 2v4m-2-2h4" />
                    </g>
                    {running !== undefined && (
                        <g className="focus-plant-drift">
                            <path d="M12 25c-4-1-5-4-4-7 4 0 6 3 4 7Z" />
                            <path d="M70 35c-1-4 1-6 5-7 1 3-1 6-5 7Z" />
                        </g>
                    )}
                </svg>
            </span>
        </div>
    );
}
