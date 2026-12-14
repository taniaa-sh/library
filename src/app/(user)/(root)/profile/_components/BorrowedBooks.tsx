
"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import imagesAddresses from "@/utils/imageAddresses";

export type BorrowStatus =
    | "PENDING"
    | "APPROVED"
    | "REJECTED"
    | "BORROWED"
    | "RETURNED"
    | "CANCELLED";

interface BorrowBook {
    id: number;
    title: string;
    author: string;
    bookImage?: string;
    genre?: string | string[];
}

export interface BorrowRequest {
    _id: string;
    id: number;
    book: BorrowBook;
    quantity: number;
    status: BorrowStatus;
    requestedAt?: string;
    approvedAt?: string | null;
    borrowedAt?: string | null;
    dueDate?: string | null;
    returnedAt?: string | null;
    rejectedReason?: string | null;
    createdAt: string;
    updatedAt: string;
}

interface Props {
    requests: BorrowRequest[];
    error?: string;
}

const filters: {
    value: "ALL" | BorrowStatus;
    label: string;
}[] = [
        { value: "ALL", label: "All requests" },
        { value: "PENDING", label: "Pending" },
        { value: "APPROVED", label: "Approved" },
        { value: "REJECTED", label: "Rejected" },
        { value: "BORROWED", label: "Borrowed" },
        { value: "RETURNED", label: "Returned" },
        { value: "CANCELLED", label: "Cancelled" },
    ];

const statusConfig: Record<
    BorrowStatus,
    { label: string; className: string; dot: string }
> = {
    PENDING: {
        label: "Pending",
        className:
            "text-amber-500 bg-amber-500/10 border-amber-500/20",
        dot: "bg-amber-500",
    },
    APPROVED: {
        label: "Approved",
        className:
            "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
        dot: "bg-emerald-500",
    },
    REJECTED: {
        label: "Rejected",
        className:
            "text-red-500 bg-red-500/10 border-red-500/20",
        dot: "bg-red-500",
    },
    BORROWED: {
        label: "Borrowed",
        className:
            "text-blue-500 bg-blue-500/10 border-blue-500/20",
        dot: "bg-blue-500",
    },
    RETURNED: {
        label: "Returned",
        className:
            "text-green-500 bg-green-500/10 border-green-500/20",
        dot: "bg-green-500",
    },
    CANCELLED: {
        label: "Cancelled",
        className:
            "text-gray-500 bg-gray-500/10 border-gray-500/20",
        dot: "bg-gray-500",
    },
};

const formatDate = (date?: string | null) => {
    if (!date) return null;

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return null;

    return new Intl.DateTimeFormat("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(parsedDate);
};

const getDaysLeft = (dueDate?: string | null) => {
    if (!dueDate) return null;

    const due = new Date(dueDate);

    if (Number.isNaN(due.getTime())) return null;

    const today = new Date();

    today.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    return Math.ceil(
        (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );
};

const BorrowedBooks = ({ requests, error }: Props) => {
    const [activeFilter, setActiveFilter] = useState<
        "ALL" | BorrowStatus
    >("ALL");

    const shouldReduceMotion = useReducedMotion();

    const counts = useMemo(() => {
        const result: Record<"ALL" | BorrowStatus, number> = {
            ALL: requests.length,
            PENDING: 0,
            APPROVED: 0,
            REJECTED: 0,
            BORROWED: 0,
            RETURNED: 0,
            CANCELLED: 0,
        };

        requests.forEach((request) => {
            result[request.status]++;
        });

        return result;
    }, [requests]);

    const filteredRequests = useMemo(() => {
        if (activeFilter === "ALL") return requests;

        return requests.filter(
            (request) => request.status === activeFilter
        );
    }, [requests, activeFilter]);

    const renderRequestDates = (request: BorrowRequest) => {
        const requestedDate = formatDate(
            request.requestedAt || request.createdAt
        );

        const approvedDate = formatDate(request.approvedAt);
        const borrowedDate = formatDate(request.borrowedAt);
        const dueDate = formatDate(request.dueDate);
        const returnedDate = formatDate(request.returnedAt);

        const daysLeft = getDaysLeft(request.dueDate);

        return (
            <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-[#B8AA96] dark:text-[#75634E]">
                        Requested on
                    </span>
                    <span className="text-xs font-medium text-[#E7C9A5] dark:text-[#8B642D]">
                        {requestedDate || "—"}
                    </span>
                </div>

                {approvedDate && (
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-[#B8AA96] dark:text-[#75634E]">
                            Approved on
                        </span>
                        <span className="text-xs font-medium text-[#B8AA96] dark:text-[#75634E]">
                            {approvedDate}
                        </span>
                    </div>
                )}

                {borrowedDate && (
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-[#B8AA96] dark:text-[#75634E]">
                            Borrowed on
                        </span>
                        <span className="text-xs font-medium text-[#B8AA96] dark:text-[#75634E]">
                            {borrowedDate}
                        </span>
                    </div>
                )}

                {dueDate && (
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-[#B8AA96] dark:text-[#75634E]">
                            Due date
                        </span>
                        <span
                            className={`text-xs font-semibold ${daysLeft !== null && daysLeft < 0
                                    ? "text-red-500"
                                    : daysLeft !== null && daysLeft <= 3
                                        ? "text-amber-500"
                                        : "text-emerald-500"
                                }`}
                        >
                            {dueDate}
                        </span>
                    </div>
                )}

                {returnedDate && (
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-[#B8AA96] dark:text-[#75634E]">
                            Returned on
                        </span>
                        <span className="text-xs font-medium text-emerald-500">
                            {returnedDate}
                        </span>
                    </div>
                )}

                {request.status === "BORROWED" &&
                    daysLeft !== null && (
                        <div
                            className={`mt-1 rounded-lg px-3 py-2 text-xs font-medium ${daysLeft < 0
                                    ? "bg-red-500/10 text-red-500"
                                    : daysLeft <= 3
                                        ? "bg-amber-500/10 text-amber-500"
                                        : "bg-emerald-500/10 text-emerald-500"
                                }`}
                        >
                            {daysLeft < 0
                                ? `${Math.abs(daysLeft)} days overdue`
                                : daysLeft === 0
                                    ? "Due today"
                                    : `${daysLeft} days left to return`}
                        </div>
                    )}
            </div>
        );
    };

    return (
        <section className="w-full mt-8 flex flex-col gap-6 md:gap-8">
            {/* Heading */}
            <div className="flex flex-col gap-2">
                <span className="text-[#E7C9A5] dark:text-[#8B642D] text-[10px] sm:text-xs font-semibold tracking-[0.25em] uppercase">
                    YOUR ACTIVITY
                </span>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-[#F8F2E6] dark:text-[#17130F] font-semibold text-2xl md:text-3xl tracking-tight">
                        Borrowing requests
                    </h2>

                    <span className="text-sm text-[#B8AA96] dark:text-[#75634E]">
                        {requests.length} total requests
                    </span>
                </div>

                <p className="text-sm text-[#B8AA96] dark:text-[#75634E]">
                    Track all your borrowing requests and their current status.
                </p>
            </div>

            {/* Statistics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {(
                    [
                        "PENDING",
                        "APPROVED",
                        "REJECTED",
                        "BORROWED",
                        "RETURNED",
                        "CANCELLED",
                    ] as BorrowStatus[]
                ).map((status) => (
                    <button
                        key={status}
                        type="button"
                        onClick={() => setActiveFilter(status)}
                        className={`flex flex-col gap-2 p-3 sm:p-4 rounded-xl border text-left transition-all duration-200 ${activeFilter === status
                                ? "border-[#E7C9A5]/50 dark:border-[#A87938]/50 bg-[#E7C9A5]/10 dark:bg-[#A87938]/10"
                                : "border-white/[0.08] dark:border-[#A87938]/15 bg-[#171614] dark:bg-[#FBF7EF] hover:border-[#E7C9A5]/30 dark:hover:border-[#A87938]/30"
                            }`}
                    >
                        <span
                            className={`text-2xl font-semibold ${status === "PENDING"
                                    ? "text-amber-500"
                                    : status === "APPROVED" ||
                                        status === "RETURNED"
                                        ? "text-emerald-500"
                                        : status === "REJECTED"
                                            ? "text-red-500"
                                            : status === "BORROWED"
                                                ? "text-blue-500"
                                                : "text-gray-500"
                                }`}
                        >
                            {counts[status]}
                        </span>

                        <span className="text-xs text-[#B8AA96] dark:text-[#75634E]">
                            {statusConfig[status].label}
                        </span>
                    </button>
                ))}
            </div>

            {/* Filters */}
            <div className="flex flex-col gap-3">
                <h3 className="text-sm font-semibold text-[#F8F2E6] dark:text-[#17130F]">
                    Filter requests
                </h3>

                <div className="flex gap-2 overflow-x-auto custom-scrollbar pb-2 scrollbar-hide">
                    {filters.map((filter) => (
                        <button
                            key={filter.value}
                            type="button"
                            onClick={() =>
                                setActiveFilter(filter.value)
                            }
                            className={`shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-full border text-xs font-medium transition-all duration-200 ${activeFilter === filter.value
                                    ? "bg-[#E7C9A5] text-[#171614] border-[#E7C9A5] dark:bg-[#A87938] dark:border-[#A87938] dark:text-white"
                                    : "border-white/10 dark:border-[#A87938]/20 text-[#B8AA96] dark:text-[#75634E] hover:border-[#E7C9A5]/40 dark:hover:border-[#A87938]/40"
                                }`}
                        >
                            {filter.label}

                            <span
                                className={`min-w-5 h-5 px-1 rounded-full flex items-center justify-center text-[10px] ${activeFilter === filter.value
                                        ? "bg-black/10"
                                        : "bg-white/10 dark:bg-black/5"
                                    }`}
                            >
                                {counts[filter.value]}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500">
                    {error}
                </div>
            )}

            {/* Requests */}
            {!error && (
                <>
                    <div className="flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold text-[#F8F2E6] dark:text-[#17130F]">
                            {activeFilter === "ALL"
                                ? "All requests"
                                : `${statusConfig[activeFilter].label} requests`}
                        </h3>

                        <span className="text-xs text-[#B8AA96] dark:text-[#75634E]">
                            {filteredRequests.length} results
                        </span>
                    </div>

                    {filteredRequests.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                            <AnimatePresence mode="popLayout">
                                {filteredRequests.map(
                                    (request, index) => {
                                        const status =
                                            statusConfig[request.status];

                                        const book = request.book;

                                        return (
                                            <motion.article
                                                key={request._id}
                                                layout={!shouldReduceMotion}
                                                initial={
                                                    shouldReduceMotion
                                                        ? false
                                                        : {
                                                            opacity: 0,
                                                            y: 15,
                                                        }
                                                }
                                                animate={{
                                                    opacity: 1,
                                                    y: 0,
                                                }}
                                                exit={{
                                                    opacity: 0,
                                                    y: -10,
                                                }}
                                                transition={{
                                                    duration: shouldReduceMotion
                                                        ? 0
                                                        : 0.3,
                                                    delay: shouldReduceMotion
                                                        ? 0
                                                        : index * 0.04,
                                                }}
                                                className="group relative overflow-hidden flex flex-col gap-4 p-4 sm:p-5 rounded-2xl border border-white/[0.08] dark:border-[#A87938]/15 bg-[#171614] dark:bg-[#FBF7EF] shadow-[0_8px_30px_rgba(0,0,0,0.12)]"
                                            >
                                                <div className="absolute -top-16 -right-16 w-32 h-32 rounded-full bg-[#E7C9A5]/[0.06] dark:bg-[#A87938]/[0.06] blur-2xl pointer-events-none" />

                                                {/* Book information */}
                                                <div className="relative flex gap-4">
                                                    <div className="relative shrink-0 w-24 h-32 sm:w-28 sm:h-36 rounded-xl overflow-hidden bg-[#E7C9A5]/10 dark:bg-[#A87938]/10">
                                                        <Image
                                                            src={
                                                                book?.bookImage ||
                                                                imagesAddresses.images.book1
                                                            }
                                                            alt={
                                                                book?.title ||
                                                                "Book cover"
                                                            }
                                                            fill
                                                            sizes="112px"
                                                            className="object-contain p-2"
                                                        />
                                                    </div>

                                                    <div className="flex flex-1 min-w-0 flex-col gap-2">
                                                        <span className="text-[10px] text-[#B8AA96] dark:text-[#75634E] tracking-wider">
                                                            REQUEST #
                                                            {request.id}
                                                        </span>

                                                        <h4 className="text-[#F8F2E6] dark:text-[#17130F] font-semibold text-base sm:text-lg line-clamp-2">
                                                            {book?.title ||
                                                                "Unknown book"}
                                                        </h4>

                                                        <p className="text-xs sm:text-sm text-[#B8AA96] dark:text-[#75634E]">
                                                            By{" "}
                                                            {book?.author ||
                                                                "Unknown author"}
                                                        </p>

                                                        {book?.genre && (
                                                            <span className="text-[10px] text-[#E7C9A5] dark:text-[#8B642D]">
                                                                {Array.isArray(
                                                                    book.genre
                                                                )
                                                                    ? book.genre.join(
                                                                        " / "
                                                                    )
                                                                    : book.genre}
                                                            </span>
                                                        )}

                                                        <div className="mt-auto">
                                                            <span className="text-xs text-[#B8AA96] dark:text-[#75634E]">
                                                                Quantity:{" "}
                                                                <strong className="text-[#E7C9A5] dark:text-[#8B642D]">
                                                                    {
                                                                        request.quantity
                                                                    }
                                                                </strong>
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Status */}
                                                <div className="flex items-center justify-between gap-3 border-t border-white/10 dark:border-[#17130F]/10 pt-4">
                                                    <span className="text-xs text-[#B8AA96] dark:text-[#75634E]">
                                                        Current status
                                                    </span>

                                                    <span
                                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${status.className}`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full ${status.dot}`}
                                                        />
                                                        {status.label}
                                                    </span>
                                                </div>

                                                {/* Dates */}
                                                <div className="border-t border-white/10 dark:border-[#17130F]/10 pt-4">
                                                    {renderRequestDates(
                                                        request
                                                    )}
                                                </div>

                                                {/* Rejection reason */}
                                                {request.status ===
                                                    "REJECTED" &&
                                                    request.rejectedReason && (
                                                        <div className="rounded-xl flex justify-between border border-red-500/15 bg-red-500/[0.06] p-3">
                                                            <p className="text-xs font-semibold text-red-500 mb-1">
                                                                Rejection reason
                                                            </p>

                                                            <p className="text-xs leading-6 text-[#B8AA96] dark:text-[#75634E] break-words">
                                                                {
                                                                    request.rejectedReason
                                                                }
                                                            </p>
                                                        </div>
                                                    )}

                                                {request.status ===
                                                    "PENDING" && (
                                                        <div className="rounded-lg bg-amber-500/[0.07] p-3">
                                                            <p className="text-xs leading-5 text-amber-500">
                                                                Your request is
                                                                waiting for
                                                                administrator
                                                                approval.
                                                            </p>
                                                        </div>
                                                    )}

                                                {request.status ===
                                                    "APPROVED" && (
                                                        <div className="rounded-lg bg-emerald-500/[0.07] p-3">
                                                            <p className="text-xs leading-5 text-emerald-500">
                                                                Your request
                                                                has been
                                                                approved. You
                                                                can collect
                                                                your book from
                                                                the library.
                                                            </p>
                                                        </div>
                                                    )}
                                            </motion.article>
                                        );
                                    }
                                )}
                            </AnimatePresence>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-4 py-16 px-4 rounded-2xl border border-dashed border-white/10 dark:border-[#A87938]/20">
                            <Image
                                src={imagesAddresses.images.book1}
                                alt="No borrow requests"
                                width={75}
                                height={75}
                                className="opacity-40 grayscale"
                            />

                            <div className="text-center flex flex-col gap-2">
                                <h3 className="text-[#F8F2E6] dark:text-[#17130F] font-semibold">
                                    No requests found
                                </h3>

                                <p className="text-sm text-[#B8AA96] dark:text-[#75634E]">
                                    {activeFilter === "ALL"
                                        ? "You haven't submitted any borrowing requests yet."
                                        : `You don't have any ${statusConfig[activeFilter].label.toLowerCase()} requests.`}
                                </p>
                            </div>

                            {activeFilter !== "ALL" && (
                                <button
                                    type="button"
                                    onClick={() =>
                                        setActiveFilter("ALL")
                                    }
                                    className="text-sm text-[#E7C9A5] dark:text-[#8B642D] font-medium hover:underline"
                                >
                                    View all requests
                                </button>
                            )}
                        </div>
                    )}
                </>
            )}
        </section>
    );
};

export default BorrowedBooks;