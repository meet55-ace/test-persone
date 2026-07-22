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
    ChevronUp,
} from "lucide-react";

import { logout } from "@/lib/auth";
import useAuth from "@/hooks/useAuth";


import "@/styles/header.css";

export default function Header() {
    const { user, loading } = useAuth();

    const [mobileMenu, setMobileMenu] = useState(false);
    const [profileDropdown, setProfileDropdown] = useState(false);
    const [mobileEmployeeOpen, setMobileEmployeeOpen] = useState(false);

    if (loading) {
        return null;
    }

    return (
        <header className="header">
            <div className="header-container container-custom">
                <Link
                    href="/dashboard"
                    className="header-logo"
                >
                    <Image
                        src="/images/persone-logo.png"
                        alt="Persone"
                        width={180}
                        height={65}
                        priority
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
                                <Link href="/employees/edit">Edit Employee</Link>
                                <Link href="/employees/delete">Delete Employee</Link>
                            </div>
                        </div>
                    )}
                    <Link
                        href="/tasks"
                        className="nav-link"
                    >
                        <span>Tasks</span>
                    </Link>
                    <Link
                        href="/daily-updates"
                        className="nav-link"
                    >
                        <span>Daily Updates</span>
                    </Link>

                    {user?.user_type === "admin" && (
                        <Link href="/interviews" className="nav-link">
                            <span>Interviews</span>
                        </Link>
                    )}

                    {user?.user_type === "admin" && (
                        <Link href="/checklist" className="nav-link">
                            <span>Checklist</span>
                        </Link>
                    )}

                    {user?.user_type === "admin" && (
                        <Link href="/training" className="nav-link">
                            <span>Training</span>
                        </Link>
                    )}

                    <Link
                        href="/hr-center"
                        className="nav-link"
                    >
                        <span>HR Center</span>
                    </Link>
                </nav>
                <div className="header-right">
                    <div
                        className="profile-wrapper"
                        onClick={() =>
                            setProfileDropdown(!profileDropdown)
                        }
                    >
                        <div className="profile-avatar">
                            <CircleUserRound size={24} />
                        </div>

                        <div className="profile-info">
                            <h5>
                                {user?.user_name}
                            </h5>
                        </div>

                        <ChevronDown size={16} />

                        {profileDropdown && (

                            <div className="profile-dropdown">

                                <Link href="/profile">
                                    <UserRound size={17} />
                                    My Profile
                                </Link>
                                <button
                                    type="button"
                                    onClick={logout}
                                >
                                    <LogOut size={17} />
                                    Sign Out
                                </button>
                            </div>
                        )}

                    </div>

                    <button
                        className="mobile-toggle"
                        onClick={() =>
                            setMobileMenu(!mobileMenu)
                        }
                    >
                        {mobileMenu ? (
                            <X />
                        ) : (
                            <Menu />
                        )}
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
                    <Link href="/tasks">Tasks</Link>

                    <Link href="/daily-updates">
                        Daily Updates
                    </Link>

                    {user?.user_type === "admin" && (
                        <Link href="/interviews">
                            Interviews
                        </Link>
                    )}

                    {user?.user_type === "admin" && (
                        <Link href="/checklist">
                            Checklist
                        </Link>
                    )}

                    {user?.user_type === "admin" && (
                        <Link href="/training">
                            Training
                        </Link>
                    )}

                    <Link href="/hr-center">
                        HR Center
                    </Link>
                    <hr />
                    <Link href="/profile">
                        My Profile
                    </Link>

                    <button
                        type="button"
                        onClick={logout}
                    >
                        Sign Out
                    </button>

                </div>

            )}

        </header>
    );
}