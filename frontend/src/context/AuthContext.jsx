import React, { createContext, useState, useEffect, useContext } from 'react';
import api, { authApi, baseApi } from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Ping to get initial CSRF Cookie before evaluating session
        baseApi.get('/csrf').then(() => {
            const storedUser = localStorage.getItem('auranotes_user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
            setLoading(false);
        }).catch((err) => {
            console.error("Failed to load initial CSRF token", err);
            setLoading(false);
        });
    }, []);

    const login = async (email, password) => {
        try {
            const response = await authApi.post('/sign_in', { user: { email, password } });
            const userData = response.data.user;
            setUser(userData);
            localStorage.setItem('auranotes_user', JSON.stringify(userData));
            return { success: true };
        } catch (error) {
            return { success: false, message: error.response?.data?.message || 'Login failed' };
        }
    };

    const signup = async (email, password, password_confirmation) => {
        try {
            const response = await authApi.post('/', {
                user: { email, password, password_confirmation }
            });
            const userData = response.data.user;
            setUser(userData);
            localStorage.setItem('auranotes_user', JSON.stringify(userData));
            return { success: true };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Signup failed',
                errors: error.response?.data?.errors
            };
        }
    };

    const logout = async () => {
        try {
            await authApi.delete('/sign_out');
            setUser(null);
            localStorage.removeItem('auranotes_user');
        } catch (error) {
            console.error('Logout failed', error);
            // Still clear state locally
            setUser(null);
            localStorage.removeItem('auranotes_user');
        }
    };

    const value = {
        user,
        loading,
        login,
        signup,
        logout
    };

    return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};

export const useAuth = () => {
    return useContext(AuthContext);
};
