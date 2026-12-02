import React, { useState, useCallback, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { IoMenuSharp } from "react-icons/io5";
import { FaXmark } from "react-icons/fa6";

import {
  ROUTES,
  buildConversionUrl,
  buildDefaultHistoryUrl,
  buildRatesUrl,
} from "../../utils/routes";

const NAV_MENU_ID = "main-navigation";

const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
  `flex w-full md:w-auto items-center py-5 px-10 md:py-2 md:px-6 text-lg rounded-sm border-b-4 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
    isActive
      ? "border-red-600 text-red-700 font-semibold"
      : "border-transparent text-gray-800 hover:text-red-600"
  }`;

const Navigation: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const location = useLocation();

  const today = new Date();

  const openMenu = useCallback(() => setMenuOpen(true), []);

  const closeMenu = useCallback((returnFocus = false) => {
    setMenuOpen(false);
    if (returnFocus) menuButtonRef.current?.focus();
  }, []);

  const handleBackdropClick = useCallback(
    (event: React.MouseEvent<HTMLElement>) => {
      if (event.target === event.currentTarget) closeMenu(true);
    },
    [closeMenu],
  );

  useEffect(() => {
    closeMenu();
  }, [location.pathname, location.search, closeMenu]);

  useEffect(() => {
    if (!menuOpen) return;

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu(true);
    };

    const { overflow } = document.body.style;
    const background = [
      document.getElementById("main"),
      document.querySelector("footer"),
    ];

    document.body.style.overflow = "hidden";
    background.forEach((element) => element?.setAttribute("inert", ""));
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = overflow;
      background.forEach((element) => element?.removeAttribute("inert"));
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, closeMenu]);

  const headerClasses = `md:py-3 py-5 px-3 shadow-lg flex justify-center items-center top-0 w-full z-40 bg-white ${location.pathname === ROUTES.home ? "fixed" : "sticky"}`;

  const navClasses = `flex justify-end left-0 fixed md:static bg-black/40 md:bg-transparent w-full bottom-0 top-0 transition-opacity ${
    menuOpen ? "opacity-100 visible" : "opacity-0 invisible"
  } md:opacity-100 md:visible`;

  return (
    <header className={headerClasses}>
      <div className="w-full md:max-w-screen-2xl flex justify-between items-center">
        <Link
          to={ROUTES.home}
          className="flex items-center gap-2 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          <img
            src="/favicon.svg"
            alt=""
            width={64}
            height={64}
            className="w-10 md:w-16 h-auto"
          />
          <span className="flex flex-col items-center">
            <span className="font-bold text-red-600 text-3xl md:text-5xl">
              HNB
            </span>
            <span className="text-[.6rem] text-red-600 hidden md:flex">
              Hrvatska Narodna Banka
            </span>
            <span className="sr-only"> – početna stranica</span>
          </span>
        </Link>

        <nav aria-label="Glavna" className={navClasses}>
          <div
            className="absolute inset-0 md:hidden"
            aria-hidden="true"
            onClick={handleBackdropClick}
          />
          <div
            id={NAV_MENU_ID}
            className="relative flex flex-col md:flex-row bg-white h-dvh md:h-auto w-fit min-w-64 md:min-w-0 p-3 md:p-0 gap-1"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => closeMenu(true)}
              className="md:hidden ml-auto mb-5 p-2 text-red-600 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              aria-label="Zatvori izbornik"
            >
              <FaXmark className="text-4xl" aria-hidden="true" />
            </button>

            <NavLink to={ROUTES.home} end className={navLinkClasses}>
              Početna
            </NavLink>
            <NavLink to={buildRatesUrl(today)} className={navLinkClasses}>
              Provjera tečajeva
            </NavLink>
            <NavLink
              to={buildDefaultHistoryUrl(today)}
              className={navLinkClasses}
            >
              Povijest tečajeva
            </NavLink>
            <NavLink to={buildConversionUrl()} className={navLinkClasses}>
              Konverzija valuta
            </NavLink>
          </div>
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          className="md:hidden flex p-2 text-3xl text-red-600 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          onClick={openMenu}
          aria-label="Otvori izbornik"
          aria-expanded={menuOpen}
          aria-controls={NAV_MENU_ID}
        >
          <IoMenuSharp aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};

export default Navigation;
