import axios from 'axios';

const API = axios.create({
    baseURL: 'https://smart-interviews-assignment-task.onrender.com/api',
});

// Automatically attach the token to every request
API.interceptors.request.use((req) => {
    const token = localStorage.getItem('token');
    if (token) {
        req.headers.Authorization = `Bearer ${token}`;
    }
    return req;
});

export default API;