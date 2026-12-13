import UserInfo from "./_components/UserInfo";
import BorrowedBooks, {
    BorrowRequest,
} from "./_components/BorrowedBooks";
import { cookies } from "next/headers";

interface User {
    _id: string;
    id: number;
    email: string;
    fullName: string;
    universityId: string;
    university?: string | null;
    profileImage?: string | null;
    role: "ADMIN" | "USER";
    createdAt: string;
    updatedAt: string;
}

interface ProfileResponse {
    success?: boolean;
    message?: string;
    data?: User;
}

interface BorrowResponse {
    success: boolean;
    message?: string;
    data: {
        data: BorrowRequest[];
        pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    };
}

const fetchUserDetails = async (): Promise<User> => {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
        throw new Error("Unauthorized: accessToken cookie not found");
    }
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

    if (!baseUrl) {
        throw new Error("NEXT_PUBLIC_BASE_URL is not configured");
    }
    const response = await fetch(
        `${baseUrl.replace(/\/+$/, "")}/api/auth/profile`,
        {
            method: "GET",
            headers: {
                Accept: "application/json",
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        }
    );

    const result: User | ProfileResponse = await response.json();

    if (!response.ok) {
        const message =
            "message" in result ? result.message : undefined;

        throw new Error(message || "Failed to fetch profile");
    }

    const user =
        "data" in result && result.data
            ? result.data
            : (result as User);

    if (!user?._id || !user?.email) {
        throw new Error("Invalid user profile response");
    }

    return user;
};

const fetchMyBorrows = async (
    token: string,
    baseUrl: string
): Promise<BorrowRequest[]> => {
    const apiUrl = `${baseUrl.replace(/\/+$/, "")}/api/reservation/my`;

    const fetchPage = async (page: number): Promise<BorrowResponse> => {
        const response = await fetch(
            `${apiUrl}?page=${page}&limit=100`,
            {
                method: "GET",
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
                cache: "no-store",
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result?.message || "Failed to fetch borrow requests"
            );
        }

        return result;
    };

    const firstPage = await fetchPage(1);

    if (!firstPage.success || !firstPage.data) {
        throw new Error("Invalid borrow requests response");
    }

    const { totalPages } = firstPage.data.pagination;

    if (totalPages <= 1) {
        return firstPage.data.data;
    }

    const remainingPages = await Promise.all(
        Array.from(
            { length: totalPages - 1 },
            (_, index) => fetchPage(index + 2)
        )
    );

    return [
        ...firstPage.data.data,
        ...remainingPages.flatMap((page) => page.data.data),
    ];
};

const Profile = async () => {
    const cookieStore = await cookies();
    const token = cookieStore.get("accessToken")?.value;

    if (!token) {
        throw new Error("Unauthorized: accessToken cookie not found");
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;

    if (!baseUrl) {
        throw new Error("NEXT_PUBLIC_BASE_URL is not configured");
    }

    const [user, borrowResult] = await Promise.all([
        fetchUserDetails(),
        fetchMyBorrows(token, baseUrl).then(
            (data) => ({ data, error: "" }),
            (error) => ({
                data: [] as BorrowRequest[],
                error:
                    error instanceof Error
                        ? error.message
                        : "Failed to fetch borrow requests",
            })
        ),
    ]);

    return (
        <div className="flex w-full flex-col gap-10 px-4 pt-30 pb-10 md:gap-20 md:px-10">
            <UserInfo data={user} />

            <BorrowedBooks
                requests={borrowResult.data}
                error={borrowResult.error}
            />
        </div>
    );
};

export default Profile;