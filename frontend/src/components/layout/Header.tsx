"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
    Menu,
    X,
    UserRound,
    ChevronDown,
    LogOut,
    CircleUserRound,
    Users,
    // Bell,
} from "lucide-react";

import { logout } from "@/lib/auth";
import useAuth from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { setUser } from "@/lib/storage";
import { useEffect } from "react";
import type { User as UserType } from "@/types/user";


import "@/styles/header.css";

// type NotificationItem = {
//     unique_code: string;
//     title: string;
//     message: string;
//     is_read: number;
//     created_at: string;
// };

export default function Header() {
    const { user, loading } = useAuth();

    useEffect(() => {
        if (loading || !user) return;
        api<{ user: UserType }>("/auth/profile")
            .then((res) => {
                if (res.user) {
                    setUser(res.user);
                }
            })
            .catch((err) => {
                console.error("Failed to sync profile:", err);
            });
    }, [loading, user]);

    const [mobileMenu, setMobileMenu] = useState(false);
    const [profileDropdown, setProfileDropdown] = useState(false);

    // const [ setNotifications] = useState<NotificationItem[]>([]);
    // const [ setUnreadCount] = useState(0);
    // const [ setShowNotifications] = useState(false);



    // const markAsRead = async (code: string) => {
    //     try {
    //         await api(`/notifications/${code}/read`, { method: "PUT" });
    //         setNotifications(prev => prev.map(n => n.unique_code === code ? { ...n, is_read: 1 } : n));
    //         setUnreadCount(prev => Math.max(0, prev - 1));
    //     } catch (err) {
    //         console.error(err);
    //     }
    // };

    // const markAllAsRead = async () => {
    //     try {
    //         await api("/notifications/read-all", { method: "PUT" });
    //         setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    //         setUnreadCount(0);
    //     } catch (err) {
    //         console.error(err);
    //     }
    // };

    if (loading) {
        return null;
    }

    return (
      <header className="header">
        <div className="header-container container-custom">
          <Link href="/projects" className="header-logo">
            <Image
              src="/images/persone-logo.png"
              alt="Persone"
              width={180}
              height={65}
              priority
               className="header-logo-image"
            />
          </Link>

          <nav className="header-nav">
            {user?.user_type === "admin" && (
              <Link href="/employees" className="nav-link">
                <span>Employees</span>
              </Link>
            )}
            {(user?.user_type === "admin" || user?.role === "client" || user?.role === "pm" || user?.role === "employee" || user?.user_type === "user") && (
              <Link href="/projects" className="nav-link">
                <span>Projects</span>
              </Link>
            )}

            <Link href="/tasks" className="nav-link">
              <span>Tasks</span>
            </Link>
        
          </nav>
          <div className="header-right">
        

            <div
              className="profile-wrapper"
              onClick={() => {
                setProfileDropdown(!profileDropdown);
                // setShowNotifications(false);
              }}
            >
              <div className="profile-avatar">
                <CircleUserRound size={24} />
              </div>

              <div className="profile-info">
                <h5>{user?.user_name}</h5>
              </div>

              <ChevronDown size={16} />

              {profileDropdown && (
                <div className="profile-dropdown">
                  {user?.user_type === "admin" && (
                    <Link href="/clients">
                      <Users size={17} />
                      Clients
                    </Link>
                  )}
                  <Link href="/profile">
                    <UserRound size={17} />
                    My Profile
                  </Link>
                  <button type="button" onClick={logout}>
                    <LogOut size={17} />
                    Sign Out
                  </button>
                </div>
              )}
            </div>

            <button
              className="mobile-toggle"
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              {mobileMenu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        {mobileMenu && (
          <div className="mobile-menu">
            {user?.user_type === "admin" && (
              <Link href="/employees">Employees</Link>
            )}
            {(user?.user_type === "admin" || user?.role === "client" || user?.role === "pm" || user?.role === "employee" || user?.user_type === "user") && (
              <Link href="/projects">Projects</Link>
            )}

            <Link href="/tasks">Tasks</Link>

            {user?.role !== "client" && (
              <Link href="/daily-updates">Daily Updates</Link>
            )}

            {user?.user_type === "admin" && (
              <Link href="/interviews">Interviews</Link>
            )}

            {user?.role !== "client" && (
              <Link href="/hr-center">HR Center</Link>
            )}
            <hr />
            {user?.user_type === "admin" && (
              <Link href="/clients">Clients</Link>
            )}
            <Link href="/profile">My Profile</Link>

            <button type="button" onClick={logout}>
              Sign Out
            </button>
          </div>
        )}
      </header>
    );
}