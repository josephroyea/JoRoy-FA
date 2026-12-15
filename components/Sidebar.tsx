"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, Moon } from "lucide-react";
import { SECTIONS } from "@/lib/data";
export default function Sidebar() {
  const path = usePathname();
  const [open, setOpen] = useState(true);
  return (
    <aside className={`${open ? "w-64" : "w-14"} shrink-0 bg-navy text-white transition-all`}>
      <div className="flex items-center justify-between p-3">
        {open && <span className="font-extrabold text-gold" style={{ fontFamily: "Manrope" }}>JoRoy-FA</span>}
        <button aria-label="Toggle navigation" onClick={() => setOpen(!open)}><Menu size={20} /></button>
      </div>
      <nav aria-label="Main">
        {SECTIONS.map(([href, label]) => (
          <Link key={href} href={href} title={label}
            className={`block px-4 py-2 text-sm truncate ${path === href ? "bg-royal border-l-4 border-gold" : "hover:bg-royal/60"}`}>
            {open ? label : label[0]}
          </Link>
        ))}
      </nav>
      {open && (
        <button className="m-4 flex items-center gap-2 text-xs opacity-80"
          onClick={() => document.documentElement.classList.toggle("dark")}>
          <Moon size={14} /> Toggle theme
        </button>
      )}
    </aside>
  );
}
