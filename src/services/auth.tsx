import axios from "axios";

export default class AuthService{
    async login(email: string, password: string) {
        const response = await axios.post('http://localhost:3000/auth/login', { email, password });
        const data = response.data;
        if (data.token) {
            // localStorage.setItem('token', data.token);
        }
        return data;
    }
    async logout() {
        localStorage.removeItem('token');
        return true;
    }
}