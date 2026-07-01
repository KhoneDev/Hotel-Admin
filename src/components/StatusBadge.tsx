import React from "react";

type BadgeVariant =
    | "pending"
    | "approved"
    | "cancelled"
    | "completed"
    | "available"
    | "occupied"
    | "maintenance"
    | "paid"
    | "unpaid";

interface StatusBadgeProps {
    status: string;
    variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
    pending:
        "bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/10",
    approved:
        "bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10",
    cancelled:
        "bg-red-50 text-red-700 border-red-200 ring-red-500/10",
    completed:
        "bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/10",
    available:
        "bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10",
    occupied:
        "bg-orange-50 text-orange-700 border-orange-200 ring-orange-500/10",
    maintenance:
        "bg-gray-100 text-gray-600 border-gray-200 ring-gray-500/10",
    paid:
        "bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10",
    unpaid:
        "bg-red-50 text-red-600 border-red-200 ring-red-500/10",
};

const thaiLabels: Record<string, string> = {
    PENDING: "ລໍຖ້າດຳເນີນການ",
    APPROVED: "ອະນຸມັດແລ້ວ",
    CANCELLED: "ຍົກເລີກ",
    COMPLETED: "ສຳເລັດ",
    AVAILABLE: "ຫວ່າງ",
    OCCUPIED: "ບໍ່ຫວ່າງ",
    MAINTENANCE: "ສ້ອມແປງ",
    PAID: "ຈ່າຍແລ້ວ",
    UNPAID: "ຍັງບໍ່ຈ່າຍ",
};

export default function StatusBadge({ status, variant }: StatusBadgeProps) {
    const v = variant || (status.toLowerCase() as BadgeVariant);
    const styles = variantStyles[v] || variantStyles.pending;
    const label = thaiLabels[status.toUpperCase()] || status;

    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ring-1 ${styles}`}
        >
            <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70" />
            {label}
        </span>
    );
}
