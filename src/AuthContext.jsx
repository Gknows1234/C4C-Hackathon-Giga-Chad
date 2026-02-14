import { createContext, useContext, useState, useEffect } from 'react';
import { api } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => localStorage.getItem('moodbridge_token'));
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (token) {
            api.get('/api/auth/me')
                .then(data => { setUser(data.user); setLoading(false); })
                .catch(() => { logout(); setLoading(false); });
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email, password) => {
        const data = await api.post('/api/auth/login', { email, password });
        localStorage.setItem('moodbridge_token', data.token);
        setToken(data.token);
        setUser(data.user);
        return data;
    };

    const register = async (name, email, password) => {
        const data = await api.post('/api/auth/register', { name, email, password });
        localStorage.setItem('moodbridge_token', data.token);
        setToken(data.token);
        setUser(data.user);
        return data;
    };

    const logout = () => {
        localStorage.removeItem('moodbridge_token');
        setToken(null);
        setUser(null);
    };

    const updateName = async (name) => {
        await api.put('/api/auth/name', { name });
        setUser(prev => ({ ...prev, name }));
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateName }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
