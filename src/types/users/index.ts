export type UserType = "VISITOR" | "STUDENT" | "STAFF" | "PROFESSOR";

export interface UserRegistration {
    userType: UserType;
    name: string;
    email: string;
    department: string;
    phoneNumber: string;
    studentNumber?: string;
}

// 사용자 (User)
export interface User {
    role: UserType;
    name: string;
    email: string;
    department?: string;
    phoneNumber?: string;
    studentNumber?: string;
    registrationCompleted: boolean;
}
