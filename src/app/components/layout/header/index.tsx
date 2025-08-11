"use client";

import MainRow from "./MainRow";
import PromoRibbon from "./PromoRibbon";
import CategoryBar from "./CategoryBar";

export default function Header() {
    return (
        <header className="w-full">
            <PromoRibbon />
            <MainRow />
            <CategoryBar />
        </header>
    );
}
