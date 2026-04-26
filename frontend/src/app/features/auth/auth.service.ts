import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";

@Injectable({ providedIn: 'root' })
export class AuthService {
    private baseUrl = 'http://localhost:8080/api/auth';

    constructor(private http: HttpClient) { }

    login(email: string, password: string) {
        return this.http.post<any>(`${this.baseUrl}/login`, {
            email,
            password
        });
    }

    register(form: any) {

        console.log(form.role);
        if (form.role === 'BUYER') {
            console.log(form.role + "dsadsa");

            return this.http.post(`${this.baseUrl}/register/buyer`, {
                email: form.email,
                password: form.password,
                fullName: form.fullName,
                phone: form.phone || '',
                role: "BUYER"
            });
        }

        if (form.role === 'COOP') {
            return this.http.post(`${this.baseUrl}/register/coop`, {
                email: form.email,
                password: form.password,
                fullName: form.fullName,
                phone: form.phone || '',
                name: form.coopName,
                region: form.region,
                description: form.description,
                membersNumber: form.membersNumber,
                category: form.category,
                role: "COOP"

            });
        }

        throw new Error('Invalid role');
    }

    saveSession(res: any) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
    }

    getRole(): string | null {
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        return user?.role || null;
    }

    logout() {
        localStorage.clear();
    }
}