import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    createdAt: string;
}

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => { success: boolean; error?: string };
    register: (name: string, email: string, password: string) => { success: boolean; error?: string };
    logout: () => void;
    updateProfile: (updates: Partial<User>) => void;
    changePassword: (currentPassword: string, newPassword: string) => { success: boolean; error?: string };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'anex_hub_users';
const CURRENT_USER_KEY = 'anex_hub_current_user';

interface StoredUser {
    id: string;
    name: string;
    email: string;
    phone?: string;
    password: string;
    createdAt: string;
}

const getStoredUsers = (): StoredUser[] => {
    try {
        const data = localStorage.getItem(AUTH_STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
};

const saveStoredUsers = (users: StoredUser[]) => {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(users));
};

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);

    // Load current user on mount
    useEffect(() => {
        const savedUserId = localStorage.getItem(CURRENT_USER_KEY);
        if (savedUserId) {
            const users = getStoredUsers();
            const currentUser = users.find(u => u.id === savedUserId);
            if (currentUser) {
                const { password: _, ...userWithoutPassword } = currentUser;
                setUser(userWithoutPassword);
            }
        }
    }, []);

    const login = (email: string, password: string) => {
        const users = getStoredUsers();
        const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

        if (!foundUser) {
            return { success: false, error: 'User not found. Please register first.' };
        }

        if (foundUser.password !== password) {
            return { success: false, error: 'Incorrect password.' };
        }

        const { password: _, ...userWithoutPassword } = foundUser;
        setUser(userWithoutPassword);
        localStorage.setItem(CURRENT_USER_KEY, foundUser.id);
        return { success: true };
    };

    const register = (name: string, email: string, password: string) => {
        const users = getStoredUsers();

        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
            return { success: false, error: 'An account with this email already exists.' };
        }

        const newUser: StoredUser = {
            id: Date.now().toString(),
            name,
            email,
            password,
            createdAt: new Date().toISOString(),
        };

        users.push(newUser);
        saveStoredUsers(users);

        const { password: _, ...userWithoutPassword } = newUser;
        setUser(userWithoutPassword);
        localStorage.setItem(CURRENT_USER_KEY, newUser.id);
        return { success: true };
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem(CURRENT_USER_KEY);
    };

    const updateProfile = (updates: Partial<User>) => {
        if (!user) return;

        const users = getStoredUsers();
        const userIndex = users.findIndex(u => u.id === user.id);

        if (userIndex !== -1) {
            users[userIndex] = { ...users[userIndex], ...updates };
            saveStoredUsers(users);
            setUser(prev => prev ? { ...prev, ...updates } : null);
        }
    };

    const changePassword = (currentPassword: string, newPassword: string) => {
        if (!user) return { success: false, error: 'Not logged in.' };

        const users = getStoredUsers();
        const userIndex = users.findIndex(u => u.id === user.id);

        if (userIndex === -1) {
            return { success: false, error: 'User not found.' };
        }

        if (users[userIndex].password !== currentPassword) {
            return { success: false, error: 'Current password is incorrect.' };
        }

        users[userIndex].password = newPassword;
        saveStoredUsers(users);
        return { success: true };
    };

    return (
        <AuthContext.Provider value={{
            user,
            isAuthenticated: !!user,
            login,
            register,
            logout,
            updateProfile,
            changePassword,
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
