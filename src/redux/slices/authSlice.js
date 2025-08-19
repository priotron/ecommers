import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    user: null,
    token: null,
    isAuth: false,
    isLoading: false,
    error: null,
    loginMethod: null, // 'telegram', 'email', 'phone'
    lastLoginAt: null
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        // Начало процесса логина
        loginStart: (state) => {
            state.isLoading = true;
            state.error = null;
        },
        
        // Успешный логин
        loginSuccess: (state, action) => {
            const { user, token, loginMethod = 'unknown' } = action.payload;
            
            state.user = user;
            state.token = token;
            state.isAuth = true;
            state.isLoading = false;
            state.error = null;
            state.loginMethod = loginMethod;
            state.lastLoginAt = new Date().toISOString();
        },
        
        // Ошибка логина
        loginFailure: (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
            state.isAuth = false;
            state.user = null;
            state.token = null;
        },
        
        // Обновление данных пользователя
        updateUser: (state, action) => {
            if (state.user) {
                state.user = { ...state.user, ...action.payload };
            }
        },
        
        // Очистка ошибок
        clearError: (state) => {
            state.error = null;
        },
        
        // Логаут
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuth = false;
            state.isLoading = false;
            state.error = null;
            state.loginMethod = null;
            state.lastLoginAt = null;
        },
        
        // Специальный экшн для Telegram логина
        telegramLoginSuccess: (state, action) => {
            const { user, token } = action.payload;
            
            state.user = {
                ...user,
                // Дополнительная обработка Telegram данных
                displayName: user.firstName + (user.lastName ? ` ${user.lastName}` : ''),
                avatarUrl: user.photoUrl || null,
                telegramUsername: user.username || null,
                telegramId: user.telegramId
            };
            state.token = token;
            state.isAuth = true;
            state.isLoading = false;
            state.error = null;
            state.loginMethod = 'telegram';
            state.lastLoginAt = new Date().toISOString();
        }
    }
});

export const { 
    loginStart,
    loginSuccess, 
    loginFailure,
    updateUser,
    clearError,
    logout,
    telegramLoginSuccess
} = authSlice.actions;

// Селекторы
export const selectAuth = (state) => state.auth;
export const selectUser = (state) => state.auth.user;
export const selectIsAuth = (state) => state.auth.isAuth;
export const selectIsLoading = (state) => state.auth.isLoading;
export const selectError = (state) => state.auth.error;
export const selectLoginMethod = (state) => state.auth.loginMethod;

export default authSlice.reducer;