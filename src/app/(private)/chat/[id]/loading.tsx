import React from "react";

export default function Loading() {
    return (
        <div className="h-full flex flex-col gap-12 items-center justify-center">
            <p className="text-2xl">Carregando</p>

            <span className="loading loading-spinner loading-md"></span>
        </div>
    );
}
