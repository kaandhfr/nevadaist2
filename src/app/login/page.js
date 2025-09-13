"use client";

import { useState } from "react";
import { apiFetch } from "../../lib/api";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

export default function page() {
    const router = useRouter();
    const [mail, setMail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        
        // Form validasyonu
        if (!mail.trim()) {
            toast.error('E-mail adresi gerekli!');
            return;
        }
        
        if (!password.trim()) {
            toast.error('Şifre gerekli!');
            return;
        }
        
        if (password.length < 6) {
            toast.error('Şifre en az 6 karakter olmalı!');
            return;
        }

        setLoading(true);

        try {
            const data = await apiFetch('auth/login', {
                method: "POST",
                body: { email: mail, password },
            });

            const tokenPayload = JSON.parse(atob(data.token.split('.')[1]));
            const expirationDate = new Date(tokenPayload.exp * 1000);

            Cookies.set("token", data.token, {
                expires: expirationDate
            });

            // Kullanıcı bilgilerini çek ve localStorage'a kaydet
            try {
                const userData = await apiFetch('auth/me');
                localStorage.setItem('user', JSON.stringify(userData));
                
                // Header'ı güncellemek için custom event tetikle
                window.dispatchEvent(new Event('userLogin'));
                
                toast.success('Giriş başarılı! Yönlendiriliyorsunuz...');
                
                // Kısa bir gecikme ile yönlendir (toast görünsün diye)
                setTimeout(() => {
                    router.push('/');
                }, 1500);
                
            } catch (userError) {
                console.error('Kullanıcı bilgileri alınamadı:', userError);
                toast.error('Giriş başarılı fakat kullanıcı bilgileri alınamadı');
                router.push('/');
            }
        } catch (error) {
            console.log(error);
            
            // Hata mesajlarını kullanıcı dostu hale getir
            let errorMessage = 'Giriş yapılamadı. Lütfen bilgilerinizi kontrol edin.';
            
            if (error.message) {
                if (error.message.includes('401') || error.message.includes('Unauthorized')) {
                    errorMessage = 'E-mail veya şifre hatalı!';
                } else if (error.message.includes('400')) {
                    errorMessage = 'Geçersiz bilgi formatı!';
                } else if (error.message.includes('500')) {
                    errorMessage = 'Sunucu hatası. Lütfen daha sonra tekrar deneyin.';
                } else if (error.message.includes('Network')) {
                    errorMessage = 'İnternet bağlantısı hatası!';
                }
            }
            
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="min-h-screen flex items-center justify-center pb-96">
                <form onSubmit={handleLogin} className="bg-white p-6 rounded-lg shadow-md w-96">
                    <h1 className="text-2xl font-bold mb-4">Giriş Yap</h1>
                    
                    <label className="block mb-2">
                        E-Mail
                        <input
                            type="email"
                            value={mail}
                            onChange={(e) => setMail(e.target.value)}
                            className="border w-full p-2 rounded mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="E-posta adresi"
                            required
                        />
                    </label>
                    
                    <label className="block mb-4">
                        Şifre
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="border w-full p-2 rounded mt-1 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Şifre"
                            required
                        />
                    </label>
                    
                    <button 
                        type="submit" 
                        disabled={loading}
                        className={`w-full py-2 rounded font-medium transition-colors ${
                            loading 
                                ? 'bg-gray-400 cursor-not-allowed' 
                                : 'bg-blue-500 hover:bg-blue-600 text-white cursor-pointer'
                        }`}
                    >
                        {loading ? (
                            <div className="flex items-center justify-center">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Lütfen bekleyin...
                            </div>
                        ) : (
                            'Giriş Yap'
                        )}
                    </button>
                </form>
            </div>
        </>
    )
}
