"use client";
import React, { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { apiFetch } from '@/lib/api'
import Cookies from 'js-cookie'

export default function Header() {
    const [user, setUser] = useState(null)
    const [showDropdown, setShowDropdown] = useState(false)
    const [loading, setLoading] = useState(true)
    const dropdownRef = useRef(null)

    useEffect(() => {
        const fetchUser = async () => {
            try {
                // Önce localStorage'dan kullanıcı bilgilerini kontrol et
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    setUser(JSON.parse(storedUser));
                    setLoading(false);
                    return;
                }

                // localStorage'da yoksa API'den çek
                const token = Cookies.get("token")
                if (token) {
                    const userData = await apiFetch("auth/me")
                    setUser(userData)
                    // API'den gelen bilgileri localStorage'a kaydet
                    localStorage.setItem('user', JSON.stringify(userData));
                }
            } catch (err) {
                console.error("Kullanıcı bilgileri yüklenirken hata:", err)
            } finally {
                setLoading(false)
            }
        }

        fetchUser()

        // localStorage değişikliklerini dinle
        const handleStorageChange = (e) => {
            if (e.key === 'user') {
                if (e.newValue) {
                    setUser(JSON.parse(e.newValue));
                    setLoading(false);
                } else {
                    setUser(null);
                    setLoading(false);
                }
            }
        }

        // Custom event ile login sonrası güncelleme
        const handleUserLogin = () => {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
                setLoading(false);
            }
        }

        // Sayfa focus olduğunda kullanıcı bilgilerini kontrol et
        const handleFocus = () => {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
                setLoading(false);
            }
        }

        window.addEventListener('storage', handleStorageChange);
        window.addEventListener('userLogin', handleUserLogin);
        window.addEventListener('focus', handleFocus);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('userLogin', handleUserLogin);
            window.removeEventListener('focus', handleFocus);
        }
    }, []) // user dependency'sini kaldırdım

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [])

    const handleLogout = () => {
        Cookies.remove("token")
        localStorage.removeItem('user')
        window.location.href = "/login"
    }

    return (
        <header className='sticky top-12 z-50 my-12'>
            <div className='container mx-auto'>
                <div className='header-content flex justify-between items-center bg-white border border-[#dee2e6] rounded-2xl p-4'>
                    <div className='flex items-center -my-12'>
                        <Link href="/" className='block'>
                            <Image src="/logo.png" alt='logo' width={150} height={150} />
                        </Link>
                    </div>
                    <div className='flex items-center gap-4'>
                        <Link href="/" className='flex items-center gap-2 p-2 rounded-md hover:bg-gray-100 transition'>
                            <span>Yaklaşan Etkinlikler</span>
                        </Link>
                        <Link href="/members" className='flex items-center gap-2 p-2 rounded-md hover:bg-gray-100 transition'>
                            <span>Üye Listesi</span>
                        </Link>
                        <Link target='_blank' href="https://chat.whatsapp.com/Hf7i08M73Ws9NJtxuzN2BU" className='flex items-center gap-2 text-[#5faf2a] font-medium p-2 rounded-md hover:bg-[#5faf2a23] transition'>
                            <svg width="22" height="22" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M7.00033 0.879396C3.66533 0.880434 0.879026 3.67033 0.879041 7.00258C0.879047 8.20393 1.2366 9.39065 1.90395 10.3939L0.877136 13.1258L4.31554 12.504C5.15547 12.9145 6.07779 13.1202 7.00033 13.1208C10.3382 13.1231 13.1271 10.3369 13.1271 7.00258C13.1271 3.67208 10.3372 0.877426 7.00033 0.879396Z" stroke="#5faf2a" strokeLinecap="round" strokeLinejoin="round" />
                                <path d="M7.33732 9.69917C8.16569 10.231 9.02934 9.84363 9.63081 9.39504C10.0463 9.08518 10.0325 8.48754 9.67763 8.10978L8.97792 7.36488C8.7125 7.6303 8.19528 7.76167 7.83591 7.65229C7.06346 7.4172 6.73926 7.01469 6.47653 6.60542C6.17479 6.13536 6.51554 5.43333 6.78096 5.16792L6.00105 4.45591C5.67225 4.15575 5.17283 4.1051 4.88595 4.44555C4.31833 5.11913 3.96532 6.14177 4.38339 6.79292C5.13389 7.96184 6.16833 8.94878 7.33732 9.69917Z" stroke="#5faf2a" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <span>Davet Linki</span>
                        </Link>

                        {/* User Account Dropdown */}
                        <div className="relative" ref={dropdownRef}>
                            <button
                                onClick={() => setShowDropdown(!showDropdown)}
                                className='flex items-center gap-2 px-4 py-2 rounded-md hover:bg-gray-100 transition cursor-pointer'
                            >
                                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path fillRule="evenodd" clipRule="evenodd" d="M11.9439 9.49085C13.217 9.93013 14.3837 10.6558 15.364 11.636C17.0638 13.3359 18 15.596 18 18H16.5938C16.5938 13.8128 13.1872 10.4062 9 10.4062C4.81279 10.4062 1.40625 13.8128 1.40625 18H0C0 15.596 0.936176 13.3359 2.63605 11.636C3.61631 10.6558 4.78308 9.93013 6.05609 9.49085C4.69262 8.55179 3.79688 6.9802 3.79688 5.20312C3.79688 2.33413 6.131 0 9 0C11.869 0 14.2031 2.33413 14.2031 5.20312C14.2031 6.9802 13.3074 8.55179 11.9439 9.49085ZM5.20312 5.20312C5.20312 7.29675 6.90641 9 9 9C11.0936 9 12.7969 7.29675 12.7969 5.20312C12.7969 3.1095 11.0936 1.40625 9 1.40625C6.90641 1.40625 5.20312 3.1095 5.20312 5.20312Z" fill="black" />
                                </svg>
                                <span>
                                    {loading ? 'Yükleniyor...' : user ? user.name : 'Hesabım'}
                                </span>
                            </button>

                            {showDropdown && (
                                <div className="absolute right-0 mt-2 w-60 bg-white rounded-lg shadow-lg border border-gray-200 z-50 py-2 px-4">
                                    <div className="py-1">
                                        {user && (
                                            <div className="px-4 pb-3 text-sm text-gray-700 border-b border-gray-100 mb-1">
                                                <p className="font-medium">{user.name}</p>
                                                {user.email && (
                                                    <p className="text-gray-500 text-xs">{user.email}</p>
                                                )}
                                                {user.role && (
                                                    <p className="text-blue-600 text-xs mt-1">
                                                        {user.role === 'User' ? 'Üye' :
                                                            user.role === 'Admin' ? 'Yönetici' :
                                                                user.role === 'Moderator' ? 'Moderatör' : user.role}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                        <button
                                            onClick={handleLogout}
                                            className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors rounded-md cursor-pointer"
                                        >
                                            Çıkış Yap
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            className='p-2 rounded-md hover:bg-gray-100 transition cursor-pointer md:hidden'
                            aria-label='Menüyü Aç'
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </header>
    )
}