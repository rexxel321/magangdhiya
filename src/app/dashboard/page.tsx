'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import './dashboard.css';

export default function DashboardPage() {
  const router = useRouter();

  const handleLogout = () => {
    // Simulate logout
    console.log('Logging out...');
    router.push('/login');
  };

  return (
    <div className="dashboardContainer">
      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          Respons<span>AI</span>bility
        </div>
        <div className="profile">
          <div className="avatar">JD</div>
          <button onClick={handleLogout} className="logoutBtn">
            Sign Out
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="mainContent">
        <section className="welcomeSection">
          <h2>Welcome back, John!</h2>
          <p>Here's what's happening with your projects today.</p>
        </section>

        {/* Stats Grid */}
        <section className="statsGrid">
          <div className="statCard">
            <div className="statIcon blue">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <div className="statValue">1,248</div>
            <div className="statLabel">Total Users</div>
          </div>

          <div className="statCard">
            <div className="statIcon purple">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
            </div>
            <div className="statValue">32</div>
            <div className="statLabel">Active Posts</div>
          </div>

          <div className="statCard">
            <div className="statIcon green">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            </div>
            <div className="statValue">98.5%</div>
            <div className="statLabel">System Uptime</div>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="recentActivity">
          <h3>Recent Activity</h3>
          <ul className="activityList">
            <li className="activityItem">
              <div className="activityIndicator"></div>
              <div className="activityText">New user <strong>Sarah M.</strong> just registered.</div>
              <div className="activityTime">2 mins ago</div>
            </li>
            <li className="activityItem">
              <div className="activityIndicator" style={{background: '#c084fc', boxShadow: '0 0 10px rgba(192, 132, 252, 0.5)'}}></div>
              <div className="activityText">Post <strong>"Introduction to AI"</strong> was published by Admin.</div>
              <div className="activityTime">1 hour ago</div>
            </li>
            <li className="activityItem">
              <div className="activityIndicator" style={{background: '#34d399', boxShadow: '0 0 10px rgba(52, 211, 153, 0.5)'}}></div>
              <div className="activityText">System successfully backed up database.</div>
              <div className="activityTime">5 hours ago</div>
            </li>
          </ul>
        </section>
      </main>
    </div>
  );
}
