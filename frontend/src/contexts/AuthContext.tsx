
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import axios from '../lib/axios';

// 1. Define the authenticated user's structure.
export interface User {
    id: number;
    name: string;
    email: string;
    employee_number: string | null;
    is_active: boolean;
    role: 'Admin' | 'Department Officer' | 'Staff';
    department: string | null;
} //User interface: Defines the information returned by Laravel for an authenticated user.


// 2. Define the authentication context structure.
interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

// 3. Create the context.
const AuthContext = createContext<AuthContextType | undefined>(undefined);
//Context: Establishes a shared authentication state.

// 4. Create the provider.
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
//Provider: Makes that state available to the entire React application.

    // Restore the user's session when the application loads.
    const refreshUser = async () => {
        try {
            const response = await axios.get('/api/user');
            setUser(response.data.user);
        } catch {
            setUser(null);
        }
    };

    useEffect(() => {
        refreshUser().finally(() => {
            setLoading(false);
        });
    }, []);

    // Authenticate the user.
    const login = async (email: string, password: string) => {
        await axios.get('/sanctum/csrf-cookie');

        const response = await axios.post('/api/login', {
            email,
            password,
        });

        setUser(response.data.user);
    };
    //Authentication methods: Handles login, logout and session restoration.

    // End the authenticated session.
    const logout = async () => {
        try {
            await axios.post('/api/logout');
        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                login,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// 5. Custom hook for accessing authentication.
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }

    return context;
}
//Custom hook: Allows components to access authentication using useAuth().
