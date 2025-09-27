"use client";

import React, { useState } from "react";
import {
  Home,
  MessageCircle,
  BookOpen,
  Heart,
  Gamepad2,
  Headphones,
  Menu,
  PhoneCall,
  X,
} from "lucide-react";

const SOS_NUMBERS = [
  { label: "Mom", phone: "+911234567890" },
  { label: "Dad", phone: "+919876543210" },
  { label: "Psychologist", phone: "+911112223333" },
];

const navItems = [
  { name: "Dashboard", icon: <Home size={20} /> },
  { name: "Chatbot", icon: <MessageCircle size={20} /> },
  { name: "Mood Journal", icon: <BookOpen size={20} /> },
  { name: "Wellness", icon: <Heart size={20} /> },
  { name: "Rewards", icon: <Gamepad2 size={20} /> },
  { name: "Relaxation", icon: <Headphones size={20} /> },
];

export default function Sidebar({ active, setActive, darkMode }: any) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showSOS, setShowSOS] = useState(false);

  return (
    <>
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-40"
          onClick={() => setMobileOpen(false)}
        ></div>
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full z-50 flex flex-col justify-between transition-all duration-300
          ${collapsed ? "w-20" : "w-64"} 
          ${darkMode ? "bg-[#1e1e1e] text-gray-200" : "bg-white border-r text-gray-800"}
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Top Section */}
        <div>
          {/* Brand + Collapse Button */}
          <div className="flex items-center justify-between p-4">
            {!collapsed && <h1 className="text-2xl font-bold text-blue-600">Synapse</h1>}
            <button
              className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
              onClick={() => setCollapsed(!collapsed)}
            >
              {collapsed ? <Menu size={20} /> : <X size={20} />}
            </button>
          </div>

          {/* Nav Items */}
          <nav className="mt-6">
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li
                  key={item.name}
                  onClick={() => {
                    setActive(item.name);
                    setMobileOpen(false);
                  }}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer relative group transition-all
                    ${
                      active === item.name
                        ? "bg-blue-600 text-white"
                        : darkMode
                        ? "hover:bg-gray-800"
                        : "hover:bg-gray-100"
                    }
                  `}
                >
                  {/* Active Bar */}
                  {active === item.name && (
                    <span className="absolute left-0 top-0 h-full w-1 bg-blue-500 rounded-r"></span>
                  )}

                  {item.icon}
                  {!collapsed && <span>{item.name}</span>}

                  {/* Tooltip on Hover */}
                  {collapsed && (
                    <span className="absolute left-20 bg-gray-900 text-white px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition">
                      {item.name}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* SOS Button */}
        <div className="p-4">
          <button
            onClick={() => setShowSOS(!showSOS)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 transition"
          >
            <PhoneCall size={18} />
            {!collapsed && "SOS"}
          </button>

          {showSOS && (
            <div
              className={`mt-2 rounded-lg shadow-lg ${
                darkMode ? "bg-gray-800 text-white" : "bg-white text-gray-800"
              }`}
            >
              {SOS_NUMBERS.map((num) => (
                <a
                  key={num.label}
                  href={`tel:${num.phone}`}
                  className="block px-4 py-2 hover:bg-red-100 dark:hover:bg-red-900 rounded"
                >
                  Call {num.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Toggle Button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="absolute top-4 left-4 lg:hidden p-2 rounded-lg bg-blue-600 text-white z-50"
      >
        <Menu size={22} />
      </button>
    </>
  );
}
