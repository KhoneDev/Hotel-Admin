"use client";

import React from "react";

interface SearchFilterProps {
    searchValue: string;
    onSearchChange: (value: string) => void;
    searchPlaceholder?: string;
    filters?: {
        label: string;
        value: string;
        onChange: (value: string) => void;
        options: { label: string; value: string }[];
    }[];
    dateFilter?: {
        dateFrom: string;
        dateTo: string;
        onDateFromChange: (value: string) => void;
        onDateToChange: (value: string) => void;
    };
}

export default function SearchFilter({
    searchValue,
    onSearchChange,
    searchPlaceholder = "ຄົ້ນຫາ...",
    filters,
    dateFilter,
}: SearchFilterProps) {
    return (
        <div className="flex flex-wrap items-center gap-3">
            {/* Search input */}
            <div className="relative flex-1 min-w-[220px]">
                <svg
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                </svg>
                <input
                    type="text"
                    value={searchValue}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="input pl-10"
                />
            </div>

            {/* Dropdown filters */}
            {filters?.map((filter, i) => (
                <div key={i} className="relative">
                    <select
                        value={filter.value}
                        onChange={(e) => filter.onChange(e.target.value)}
                        className="select min-w-[150px] appearance-none"
                    >
                        <option value="">{filter.label}</option>
                        {filter.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                    </div>
                </div>
            ))}

            {/* Date filters */}
            {dateFilter && (
                <div className="flex items-center gap-2">
                    <input
                        type="date"
                        value={dateFilter.dateFrom}
                        onChange={(e) => dateFilter.onDateFromChange(e.target.value)}
                        className="input max-w-[160px]"
                        title="ວັນທີເລີ່ມຕົ້ນ"
                    />
                    <span className="text-gray-400 text-sm">ຫາ</span>
                    <input
                        type="date"
                        value={dateFilter.dateTo}
                        onChange={(e) => dateFilter.onDateToChange(e.target.value)}
                        className="input max-w-[160px]"
                        title="ວັນທີສິ້ນສຸດ"
                    />
                    {(dateFilter.dateFrom || dateFilter.dateTo) && (
                        <button
                            onClick={() => {
                                dateFilter.onDateFromChange("");
                                dateFilter.onDateToChange("");
                            }}
                            className="btn btn-ghost btn-sm text-red-400 hover:text-red-600"
                            title="ລ້າງຕົວໂກງ"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
