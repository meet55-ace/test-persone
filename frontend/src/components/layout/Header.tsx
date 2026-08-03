"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
    Menu,
    X,
    UserRound,
    ChevronDown,
    LogOut,
    CircleUserRound,
    ChevronUp,
    Users,
    Bell,
} from "lucide-react";

import { logout } from "@/lib/auth";
import useAuth from "@/hooks/useAuth";
import { api } from "@/lib/api";


import "@/styles/header.css";

type NotificationItem = {
    unique_code: string;
    title: string;
    message: string;
    is_read: number;
    created_at: string;
};

export default function Header() {
    const { user, loading } = useAuth();

    const [mobileMenu, setMobileMenu] = useState(false);
    const [profileDropdown, setProfileDropdown] = useState(false);
    const [mobileEmployeeOpen, setMobileEmployeeOpen] = useState(false);

    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [showNotifications, setShowNotifications] = useState(false);

    useEffect(() => {
        if (!user) return;
        
        const fetchNotifications = async () => {
            try {
                const res = await api<NotificationItem[]>("/notifications");
                setNotifications(res);
                setUnreadCount(res.filter(n => !n.is_read).length);
            } catch (err) {
                console.error("Failed to load notifications:", err);
            }
        };

        fetchNotifications();
        const interval = setInterval(fetchNotifications, 10000);
        return () => clearInterval(interval);
    }, [user]);

    const markAsRead = async (code: string) => {
        try {
            await api(`/notifications/${code}/read`, { method: "PUT" });
            setNotifications(prev => prev.map(n => n.unique_code === code ? { ...n, is_read: 1 } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error(err);
        }
    };

    const markAllAsRead = async () => {
        try {
            await api("/notifications/read-all", { method: "PUT" });
            setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
            setUnreadCount(0);
        } catch (err) {
            console.error(err);
        }
    };

    if (loading) {
        return null;
    }

    return (
      <header className="header">
        <div className="header-container container-custom">
          <Link href="/dashboard" className="header-logo">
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
              <div className="nav-dropdown">
                <button className="nav-link">
                  <span>Employee</span>
                  <ChevronDown size={16} />
                </button>

                <div className="dropdown-menu">
                  <Link href="/employees">View Employees</Link>
                  <Link href="/employees/add">Add Employee</Link>
                  <Link href="/employees">Edit Employee</Link>
                  <Link href="/employees">Delete Employee</Link>
                </div>
              </div>
            )}
            {(user?.user_type === "admin" || user?.role === "client") && (
              <Link href="/projects" className="nav-link">
                <span>Projects</span>
              </Link>
            )}

            <Link href="/tasks" className="nav-link">
              <span>Tasks</span>
            </Link>
            {user?.role !== "client" && (
              <Link href="/daily-updates" className="nav-link">
                <span>Daily Updates</span>
              </Link>
            )}

            {user?.user_type === "admin" && (
              <Link href="/interviews" className="nav-link">
                <span>Interviews</span>
              </Link>
            )}

            {user?.role !== "client" && (
              <Link href="/hr-center" className="nav-link">
                <span>HR Center</span>
              </Link>
            )}
          </nav>
          <div className="header-right">
            {user && (
              <div className="notification-bell-container">
                <button
                  type="button"
                  className="notification-bell-btn"
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    setProfileDropdown(false);
                  }}
                  title="Notifications"
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="notification-bell-badge">{unreadCount}</span>
                  )}
                </button>

                {showNotifications && (
                  <div className="notification-dropdown">
                    <div className="notification-dropdown-header">
                      <h4>Notifications</h4>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          className="notification-mark-all-btn"
                          onClick={markAllAsRead}
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="notification-dropdown-list">
                      {notifications.length === 0 ? (
                        <div className="notification-empty">No notifications</div>
                      ) : (
                        notifications.map((notif: NotificationItem) => (
                          <div
                            key={notif.unique_code}
                            className={`notification-item ${!notif.is_read ? 'unread' : ''}`}
                            onClick={() => markAsRead(notif.unique_code)}
                          >
                            <span className="notification-item-title">{notif.title}</span>
                            <span className="notification-item-msg">{notif.message}</span>
                            <span className="notification-item-time">
                              {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div
              className="profile-wrapper"
              onClick={() => {
                setProfileDropdown(!profileDropdown);
                setShowNotifications(false);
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
              <>
                <button
                  type="button"
                  className="mobile-dropdown-btn"
                  onClick={() => setMobileEmployeeOpen(!mobileEmployeeOpen)}
                >
                  Employee
                  {mobileEmployeeOpen ? (
                    <ChevronUp size={18} />
                  ) : (
                    <ChevronDown size={18} />
                  )}
                </button>

                {mobileEmployeeOpen && (
                  <div className="mobile-submenu">
                    <Link href="/employees">View Employees</Link>
                    <Link href="/employees/add">Add Employee</Link>
                    <Link href="/employees/edit">Edit Employee</Link>
                    <Link href="/employees/delete">Delete Employee</Link>
                  </div>
                )}
              </>
            )}
            {(user?.user_type === "admin" || user?.role === "client") && (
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