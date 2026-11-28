import { useCallback, useState, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { LogoutTransition } from "./components/auth/LogoutTransition";
import UseAnimations from "react-useanimations";
import animatedChevronDown from "react-useanimations/lib/chevronDown";
import animatedSidebar from "react-useanimations/lib/sidebar";
import animatedUser from "react-useanimations/lib/user";
import animatedSettings from "react-useanimations/lib/settings";
import animatedLogOut from "react-useanimations/lib/logOut";
import animatedArrowRight from "react-useanimations/lib/arrowRight";
import { useToast } from "./hooks/useToast";
import ToastViewport from "./components/ui/ToastViewport";
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  LayoutDashboard,
  Menu,
  Moon,
  Ellipsis,
  MoreHorizontal,
  Plus,
  Search,
  Sprout,
  Tractor,
  Wheat,
  X,
  MapPinned,
  ClipboardList,
  PackageCheck,
  SlidersHorizontal,
  CircleUserRound,
  Settings,
  LogOut,
  Sun,
  Wallet,
  Eye,
  LogIn,
} from "lucide-react";
import "./App.css";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { Brand } from "./components/layout/Brand";
import { useAuth } from "./context/AuthContext";
import { AuthModal } from "./components/AuthModal";
import LandingPage from "./components/LandingPage";
import FarmsFieldsPage from "./components/FarmsFieldsPage";
import CropManagementPage from "./components/CropManagementPage";
import ExpenseHarvestPage from "./components/ExpenseHarvestPage";
import OverviewPage from "./components/OverviewPage";
import ProfilePage from "./components/ProfilePage";
import WorkspaceSearch from "./components/WorkspaceSearch";
import { CalendarPage, NotificationsPage, SettingsPage } from "./components/CalendarNotificationsPage";
import {
  farmApi,
  notificationApi,
} from "./api/client";
import {
  ExpenseCategory,
  HarvestUnit,
} from "./types/enums";

const navigation = [
  {
    section: "WORKSPACE",
    items: [
      { label: "Overview", icon: LayoutDashboard },
      { label: "Farms", icon: Tractor },
      { label: "Fields", icon: MapPinned },
      { label: "Crop management", icon: Sprout },
      { label: "Activities", icon: ClipboardList },
      { label: "Calendar", icon: CalendarDays },
    ],
  },
  {
    section: "INSIGHTS",
    items: [
      { label: "Expenses", icon: Wallet },
      { label: "Harvest records", icon: PackageCheck },
      { label: "Notifications", icon: Bell, badge: true },
    ],
  },
];
function Avatar({ small = false, name = "Ravi Kumar" }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase() || "IF";
  return <div className={small ? "avatar avatar-small" : "avatar"}>{initials}</div>;
}
function formatNotificationMilestoneDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T)/.exec(value);
  if (!match) return value;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}
function formatNotificationPreviewTime(value) {
  if (!value) return "Recently received";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently received";
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}
function App() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("ifc-landing-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("ifc-landing-theme", theme);
    } catch {
      // Storage may be unavailable; the in-memory theme still applies.
    }
    document.documentElement.dataset.ifcTheme = theme;
  }, [theme]);

  const [sessionMinimumElapsed, setSessionMinimumElapsed] = useState(false);
  const [sessionWelcomeComplete, setSessionWelcomeComplete] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSessionMinimumElapsed(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (loading || !sessionMinimumElapsed || sessionWelcomeComplete) return undefined;
    const timer = window.setTimeout(() => setSessionWelcomeComplete(true), 2000);
    return () => window.clearTimeout(timer);
  }, [loading, sessionMinimumElapsed, sessionWelcomeComplete]);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [active, setActivePage] = useState("Overview");
  const [searchTarget, setSearchTarget] = useState(null);
  const [searchNavigationVersion, setSearchNavigationVersion] = useState(0);
  const clearSearchTarget = useCallback(() => setSearchTarget(null), []);
  const setActive = useCallback((page) => {
    setSearchTarget(null);
    setActivePage(page);
  }, []);
  const chooseWorkspaceResult = useCallback((item) => {
    setSearchTarget(item.kind ? { kind: item.kind, id: item.id, title: item.title, farmId: item.farmId, plantingId: item.plantingId } : null);
    setActivePage(item.page);
    setSearchNavigationVersion(value => value + 1);
    setMobileNav(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);
  const [mobileNav, setMobileNav] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem("ifc-sidebar-collapsed") === "true";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("ifc-sidebar-collapsed", String(sidebarCollapsed));
    } catch {
      // Retain the in-memory preference if browser storage is unavailable.
    }
  }, [sidebarCollapsed]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notificationPopoverRef = useRef(null);
  const notificationBellRef = useRef(null);

  useEffect(() => {
    if (!notificationsOpen) return;

    function handleOutsidePointerDown(event) {
      if (notificationPopoverRef.current && !notificationPopoverRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setNotificationsOpen(false);
        notificationBellRef.current?.focus();
      }
    }

    document.addEventListener("pointerdown", handleOutsidePointerDown, true);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown, true);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [notificationsOpen]);
  const [profileOpen, setProfileOpen] = useState(false);
  const [topProfileOpen, setTopProfileOpen] = useState(false);
  const { toast, notify, dismissToast } = useToast();
  const [logoutPhase, setLogoutPhase] = useState("idle");
  const logoutPending = useRef(false);
  const reduceLogoutMotion = useReducedMotion();
  const logoutTransitionActive = logoutPhase !== "idle";
  const showLogoutOverlay = logoutPhase !== "idle" && logoutPhase !== "reveal";

  const handleLogout = useCallback(async () => {
    if (logoutPending.current) return;
    logoutPending.current = true;
    setProfileOpen(false);
    setTopProfileOpen(false);
    setNotificationsOpen(false);
    setMobileNav(false);
    setAuthModalOpen(false);
    dismissToast();
    setLogoutPhase("pending");

    // Begin invalidation immediately; the visual hold must never delay the API.
    const minimum = new Promise((resolve) => window.setTimeout(resolve, reduceLogoutMotion ? 0 : 3000));
    try {
      const [confirmed] = await Promise.all([logout(), minimum]);
      setLogoutPhase(confirmed ? "success" : "unconfirmed");
      await new Promise((resolve) => window.setTimeout(resolve, reduceLogoutMotion ? 0 : confirmed ? 550 : 850));
      window.scrollTo({ top: 0, behavior: "instant" });
      setLogoutPhase("reveal");
      if (!confirmed) {
        notify("Local sign-out completed, but the server could not confirm session revocation. Your session may still be active.", "warning", { duration: 9000 });
      }
      await new Promise((resolve) => window.setTimeout(resolve, reduceLogoutMotion ? 0 : 400));
    } finally {
      setLogoutPhase("idle");
      logoutPending.current = false;
    }
  }, [logout, dismissToast, notify, reduceLogoutMotion]);
  const [notificationUnreadCount, setNotificationUnreadCount] = useState(0);
  const [notificationPreview, setNotificationPreview] = useState([]);
  const [notificationSummaryLoading, setNotificationSummaryLoading] = useState(false);
  const [notificationSummaryError, setNotificationSummaryError] = useState("");

  const refreshNotificationSummary = useCallback(async () => {
    if (!isAuthenticated) {
      setNotificationUnreadCount(0);
      setNotificationPreview([]);
      setNotificationSummaryError("");
      setNotificationSummaryLoading(false);
      return;
    }
    setNotificationSummaryLoading(true);
    try {
      const [count, response] = await Promise.all([
        notificationApi.getUnreadCount(),
        notificationApi.getAll(false, 0, 5),
      ]);
      setNotificationUnreadCount(Number(count) || 0);
      setNotificationPreview(Array.isArray(response) ? response : []);
      setNotificationSummaryError("");
    } catch (error) {
      setNotificationSummaryError(error.message || "Unable to load notifications.");
      throw error;
    } finally {
      setNotificationSummaryLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshNotificationSummary().catch(() => {});
  }, [refreshNotificationSummary]);

  // Live farms state from backend
  const [farms, setFarms] = useState([]);
  const [selectedFarm, setSelectedFarm] = useState(null);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [farmsLoading, setFarmsLoading] = useState(false);
  const [farmsError, setFarmsError] = useState("");

  const refreshFarms = useCallback(async (preferredFarmId) => {
    setFarmsLoading(true);
    try {
      const response = await farmApi.getOwnedFarms();
      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.data) ? response.data : [];
      setFarms(list);
      setSelectedFarm((current) =>
        list.find((farm) => farm.id === preferredFarmId) ||
        list.find((farm) => farm.id === current?.id) ||
        list[0] ||
        null
      );
      setIsLiveConnected(true);
      setFarmsError("");
      return list;
    } catch (error) {
      setFarmsError(error.message || "Unable to load your farms.");
      setIsLiveConnected(false);
      throw error;
    } finally {
      setFarmsLoading(false);
    }
  }, []);

  // Load real farm data for every authenticated account, including an empty farm list.
  useEffect(() => {
    let current = true;
    if (!isAuthenticated) {
      setFarms([]);
      setSearchTarget(null);
      setSelectedFarm(null);
      setFarmsError("");
      setFarmsLoading(false);
      setIsLiveConnected(false);
      return () => { current = false; };
    }

    setFarmsLoading(true);
    farmApi.getOwnedFarms()
      .then((response) => {
        if (!current) return;
        const list = Array.isArray(response)
          ? response
          : Array.isArray(response?.data) ? response.data : [];
        setFarms(list);
        setSelectedFarm((previous) =>
          list.find((farm) => farm.id === previous?.id) || list[0] || null
        );
        setIsLiveConnected(true);
        setFarmsError("");
      })
      .catch((error) => {
        if (!current) return;
        setFarms([]);
        setSelectedFarm(null);
        setFarmsError(error.message || "Unable to load your farms.");
        notify(error.message || "Unable to load your farms.", "error");
        setIsLiveConnected(false);
      })
      .finally(() => {
        if (current) setFarmsLoading(false);
      });

    return () => { current = false; };
  }, [isAuthenticated, notify]);

  if (loading || !sessionMinimumElapsed) {
    return (
      <div className="ifc-session-loading" role="status" aria-live="polite">
        <style>{`
          .ifc-session-loading {
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 24px;
            background: var(--ifc-cream, #EFEAD5);
            color: var(--ifc-dark-green, #224823);
          }
          .ifc-session-loading > span {
            display: inline-flex;
            align-items: center;
            gap: 12px;
            font-weight: 600;
          }
          .ifc-session-loading-icon {
            display: inline-flex;
            animation: ifc-session-sprout 1.1s ease-in-out infinite;
          }
          .ifc-session-welcome {
            font-size: clamp(1.8rem, 5vw, 3.5rem);
            font-weight: 750;
            letter-spacing: -0.045em;
            text-align: center;
            animation: ifc-session-welcome-reveal 2000ms cubic-bezier(.2,.7,.2,1) both;
          }
          .ifc-session-welcome em {
            color: var(--ifc-light-green, #67992D);
            font-style: normal;
          }
          @keyframes ifc-session-sprout {
            0%, 100% { transform: translateY(0) rotate(-5deg); opacity: .75; }
            50% { transform: translateY(-5px) rotate(5deg); opacity: 1; }
          }
          @keyframes ifc-session-welcome-reveal {
            0% { opacity: 0; transform: translateY(18px); filter: blur(8px); clip-path: inset(0 100% 0 0); }
            45% { opacity: 1; filter: blur(0); }
            100% { opacity: 1; transform: translateY(0); filter: blur(0); clip-path: inset(0 0 0 0); }
          }
          @media (prefers-reduced-motion: reduce) {
            .ifc-session-loading-icon, .ifc-session-welcome { animation: none; }
            .ifc-session-welcome { opacity: 1; transform: none; filter: none; clip-path: none; }
          }
        `}</style>
        <span><i className="ifc-session-loading-icon"><Sprout size={22} /></i> Checking your farm session…</span>
      </div>
    );
  }
  if (!sessionWelcomeComplete) {
    return (
      <div className="ifc-session-loading" role="status" aria-live="polite">
        <style>{`
          .ifc-session-loading { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: var(--ifc-cream, #EFEAD5); color: var(--ifc-dark-green, #224823); }
          .ifc-session-welcome { font-size: clamp(1.8rem, 5vw, 3.5rem); font-weight: 750; letter-spacing: -0.045em; text-align: center; animation: ifc-session-welcome-reveal 2000ms cubic-bezier(.2,.7,.2,1) both; }
          .ifc-session-welcome em { color: var(--ifc-light-green, #67992D); font-style: normal; }
          @keyframes ifc-session-welcome-reveal {
            0% { opacity: 0; transform: translateY(18px); filter: blur(8px); clip-path: inset(0 100% 0 0); }
            45% { opacity: 1; filter: blur(0); }
            100% { opacity: 1; transform: translateY(0); filter: blur(0); clip-path: inset(0 0 0 0); }
          }
          @media (prefers-reduced-motion: reduce) { .ifc-session-welcome { animation: none; opacity: 1; transform: none; filter: none; clip-path: none; } }
        `}</style>
        <h1 className="ifc-session-welcome">Welcome to <em>Infyro Farms</em></h1>
      </div>
    );
  }
  if (!isAuthenticated) {
    return (
      <>
        <motion.div
          className="ifc-logout-landing"
          initial={false}
          animate={{ opacity: showLogoutOverlay && !reduceLogoutMotion ? 0.35 : 1 }}
          transition={{ duration: reduceLogoutMotion ? 0 : 0.4, ease: "easeOut" }}
          inert={showLogoutOverlay}
        >
          <LandingPage theme={theme} setTheme={setTheme} />
          <ToastViewport toast={toast} onDismiss={dismissToast} />
        </motion.div>
        <LogoutTransition phase={logoutPhase} />
      </>
    );
  }
  return (
    <>
    <div className={"app-shell ifc-refined-shell" + (sidebarCollapsed ? " sidebar-collapsed" : "") + (logoutTransitionActive ? " ifc-logout-dashboard" : "")} inert={logoutTransitionActive}>
      {mobileNav && (
        <button
          className="mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileNav(false)}
        />
      )}
      <aside id="ifc-workspace-sidebar" className={"sidebar " + (mobileNav ? "sidebar-open" : "")}>
        <div className="sidebar-top">
          <Brand
            onHome={() => {
              setActive("Overview");
              setMobileNav(false);
            }}
          />
          <button
            type="button"
            className="icon-button ifc-sidebar-toggle"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            data-tooltip={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-controls="ifc-workspace-sidebar"
            aria-expanded={!sidebarCollapsed}
            onClick={() => {
              setSidebarCollapsed((value) => !value);
              setProfileOpen(false);
            }}
          >
            <UseAnimations animation={animatedSidebar} size={20} interaction="click-toggle" active={sidebarCollapsed} className="ifc-sidebar-toggle-icon" aria-hidden="true" />
          </button>
          <button
            className="icon-button mobile-close"
            aria-label="Close menu"
            onClick={() => setMobileNav(false)}
          >
            <X size={19} />
          </button>
        </div>
        <nav className="side-navigation" aria-label="Main navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.section}>
              <div className="nav-label">{group.section}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    data-tooltip={item.label}
                    aria-label={item.badge && notificationUnreadCount > 0 ? item.label + " (" + notificationUnreadCount + " unread)" : item.label}
                    aria-current={active === item.label ? "page" : undefined}
                    className={
                      "nav-item " + (active === item.label ? "nav-active" : "")
                    }
                    onClick={() => {
                      setActive(item.label);
                      setMobileNav(false);
                    }}
                  >
                    <Icon
                      size={18}
                      strokeWidth={active === item.label ? 2.2 : 1.8}
                    />
                    <span className="ifc-nav-item-label">{item.label}</span>
                    {item.badge && notificationUnreadCount > 0 && (
                      <span className="nav-badge">{notificationUnreadCount > 99 ? "99+" : notificationUnreadCount}</span>
                    )}
                    {item.dot && <span className="nav-notice-dot" />}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button
            type="button"
            className="sidebar-help"
            data-tooltip="Help & support"
            aria-label="Help & support"
            onClick={() => notify("Help centre is coming soon")}
          >
            <CircleHelp size={17} />
            <span>Help & support</span>
            <ArrowUpRight size={14} />
          </button>
          <div className="profile-area">
            {isAuthenticated ? (
              <button
                type="button"
                className="profile-button"
                data-tooltip="Account menu"
                aria-label="Account menu"
                onClick={() => {
                  setProfileOpen((open) => !open);
                  setTopProfileOpen(false);
                }}
                aria-expanded={profileOpen}
              >
                <Avatar name={user?.name || user?.username} />
                <span className="profile-copy">
                  <strong>{user?.name || user?.username}</strong>
                  <small>Account</small>
                </span>
                <Ellipsis size={19} />
              </button>
            ) : (
              <button
                className="profile-button auth-sign-btn"
                onClick={() => setAuthModalOpen(true)}
              >
                <div className="avatar avatar-auth"><LogIn size={15} /></div>
                <span className="profile-copy">
                  <strong>Sign in</strong>
                  <small>Connect with backend</small>
                </span>
              </button>
            )}
            {profileOpen && (
              <div className="profile-popover">
                <button
                  onClick={() => {
                    setActive("My Profile");
                    setProfileOpen(false);
                    setMobileNav(false);
                  }}
                >
                  <CircleUserRound size={16} /> My profile
                </button>
                <button
                  onClick={() => {
                    setActive("Settings");
                    setProfileOpen(false);
                    setMobileNav(false);
                  }}
                >
                  <Settings size={16} /> Settings
                </button>
                <button
                  disabled={logoutTransitionActive}
                  onClick={async () => {
                    setProfileOpen(false);
                    await handleLogout();
                  }}
                >
                  <LogOut size={16} /> Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button menu-toggle"
              aria-label="Open navigation"
              onClick={() => setMobileNav(true)}
            >
              <Menu size={21} />
            </button>
            <div className="breadcrumbs">
              <span>Farm workspace</span>
              <span className="crumb-slash">/</span>
              <strong>{active}</strong>
            </div>
          </div>
          <div className="topbar-right">
            <WorkspaceSearch farms={farms} farmsLoading={farmsLoading} farmsError={farmsError} onRetryFarms={refreshFarms} onChoose={chooseWorkspaceResult} onOpen={() => { setProfileOpen(false); setTopProfileOpen(false); setNotificationsOpen(false); }} />
            <div className="top-divider" />
            <button
              type="button"
              className={"theme-toggle-button" + (theme === "dark" ? " is-dark" : "")}
              onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
              role="switch"
              aria-label="Dark mode"
              aria-checked={theme === "dark"}
              data-tooltip={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            >
              <Sun className="theme-toggle-sun" size={12} aria-hidden="true" />
              <Moon className="theme-toggle-moon" size={12} aria-hidden="true" />
              <span className="theme-toggle-thumb" aria-hidden="true" />
            </button>
            <div className="popover-anchor" ref={notificationPopoverRef}>
              <button
                ref={notificationBellRef}
                className={
                  "icon-button top-icon " +
                  (notificationsOpen ? "icon-selected" : "")
                }
                aria-label="Notifications"
                aria-expanded={notificationsOpen}
                onClick={() => {
                  const nextOpen = !notificationsOpen;
                  setNotificationsOpen(nextOpen);
                  if (nextOpen) refreshNotificationSummary().catch(() => {});
                  setProfileOpen(false);
                  setTopProfileOpen(false);
                }}
              >
                <Bell size={19} />
                {notificationUnreadCount > 0 && <i className="notification-dot" />}
              </button>
              {notificationsOpen && (
                <div className="notification-popover">
                  <div className="popover-heading">
                    <strong>Notifications</strong>
                    <div className="ifc-notification-header-actions">
                      <span>{notificationUnreadCount > 0 ? notificationUnreadCount + " unread" : "All caught up"}</span>
                      <button
                        type="button"
                        className="ifc-notification-close"
                        aria-label="Close notifications"
                        data-tooltip="Close notifications"
                        onClick={() => {
                          setNotificationsOpen(false);
                          notificationBellRef.current?.focus();
                        }}
                      >
                        <X size={16} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {notificationSummaryError ? (
                    <div className="ifc-notification-preview-state">
                      <span>{notificationSummaryError}</span>
                      <button type="button" onClick={() => refreshNotificationSummary().catch(() => {})}>Retry</button>
                    </div>
                  ) : notificationSummaryLoading && notificationPreview.length === 0 ? (
                    <div className="ifc-notification-preview-state">Loading your notifications…</div>
                  ) : notificationPreview.length === 0 ? (
                    <div className="ifc-notification-preview-state">No notifications yet. New crop milestones will appear here.</div>
                  ) : (
                    notificationPreview.map((item) => (
                      <button
                        type="button"
                        className={"notification-row ifc-notification-preview-row" + (item.read ? " is-read" : "")}
                        key={item.id}
                        onClick={async () => {
                          try {
                            if (!item.read) await notificationApi.markRead(item.id);
                            await refreshNotificationSummary();
                          } catch (error) {
                            notify(error.message || "Could not update this notification.", "error");
                          }
                          setActive("Notifications");
                          setNotificationsOpen(false);
                        }}
                      >
                        <span className={"notification-symbol " + (item.eventType === "HARVEST" ? "gold" : "green")}>
                          {item.eventType === "HARVEST" ? <Wheat size={16} /> : <Sprout size={16} />}
                        </span>
                        <span>
                          <strong>{item.title}</strong>
                          <small>{item.eventDate ? "Milestone: " + formatNotificationMilestoneDate(item.eventDate) : formatNotificationPreviewTime(item.scheduledAt)}</small>
                        </span>
                        {!item.read && <i className="ifc-preview-unread-dot" />}
                      </button>
                    ))
                  )}
                  <button
                    className="popover-footer"
                    onClick={() => {
                      setActive("Notifications");
                      setNotificationsOpen(false);
                    }}
                  >
                    View all notifications <UseAnimations animation={animatedArrowRight} size={14} interaction="hover" strokeColor="currentColor" className="ifc-notification-footer-arrow" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
            {isAuthenticated ? (
              <DropdownMenu
                modal={false}
                open={topProfileOpen}
                onOpenChange={(open) => {
                  setTopProfileOpen(open);
                  if (open) {
                    setProfileOpen(false);
                    setNotificationsOpen(false);
                  }
                }}
              >
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={"top-profile" + (topProfileOpen ? " top-profile-open" : "")}
                    aria-label="Open profile menu"
                  >
                    <Avatar small name={user?.name || user?.username} />
                    <UseAnimations animation={animatedChevronDown} size={16} interaction="click-toggle" active={topProfileOpen} className="ifc-account-menu-animated-icon" aria-hidden="true" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={10} className="ifc-account-menu">
                  <DropdownMenuLabel className="ifc-account-menu-heading">
                    <div className="ifc-account-menu-user">
                      <Avatar name={user?.name || user?.username || "Farm user"} />
                      <span className="ifc-account-menu-copy">
                        <strong>{user?.name || user?.username || "Farm user"}</strong>
                        <small>{user?.email || user?.username || "Infyro Farms account"}</small>
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      setProfileOpen(false);
                      setActive("My Profile");
                      setMobileNav(false);
                    }}
                  >
                    <UseAnimations animation={animatedUser} size={16} interaction="hover" className="ifc-account-menu-animated-icon" aria-hidden="true" />
                    <span>My Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onSelect={() => {
                      setProfileOpen(false);
                      setActive("Settings");
                    }}
                  >
                    <UseAnimations animation={animatedSettings} size={16} interaction="hover" className="ifc-account-menu-animated-icon" aria-hidden="true" />
                    <span>Account Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    disabled={logoutTransitionActive}
                    onSelect={() => {
                      void handleLogout();
                    }}
                  >
                    <UseAnimations animation={animatedLogOut} size={16} interaction="hover" className="ifc-account-menu-animated-icon" aria-hidden="true" />
                    <span>Sign Out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <button
                className="button-primary top-auth-btn"
                onClick={() => setAuthModalOpen(true)}
              >
                <LogIn size={14} /> Sign in
              </button>
            )}
          </div>
        </header>
        <div className="page-content">
          {searchTarget && <div className="ifc-search-target-banner" role="status"><span><Search size={14} aria-hidden="true" /> Showing search result: <strong>{searchTarget.title}</strong></span><button type="button" className="button-secondary" onClick={clearSearchTarget}>Show all records <X size={13} /></button></div>}
          {active === "Overview" ? (
            <OverviewPage
              selectedFarm={selectedFarm}
              farmCount={farms.length}
              onAdd={() => setActive("Crop management")}
              onNavigate={setActive}
              notify={notify}
            />
          ) : active === "Farms" || active === "Fields" ? (
            <FarmsFieldsPage
              key={searchNavigationVersion}
              searchTarget={searchTarget}
              onClearSearchTarget={clearSearchTarget}
              active={active}
              farms={farms}
              setFarms={setFarms}
              farmsLoading={farmsLoading}
              farmsError={farmsError}
              selectedFarm={selectedFarm}
              setSelectedFarm={setSelectedFarm}
              refreshFarms={refreshFarms}
              onNavigate={setActive}
              notify={notify}
            />
          ) : active === "Crop management" || active === "Activities" ? (
            <CropManagementPage
              key={searchNavigationVersion}
              searchTarget={searchTarget}
              onClearSearchTarget={clearSearchTarget}
              active={active}
              farms={farms}
              selectedFarm={selectedFarm}
              setSelectedFarm={setSelectedFarm}
              farmsLoading={farmsLoading}
              farmsError={farmsError}
              refreshFarms={refreshFarms}
              onNavigate={setActive}
              notify={notify}
            />
          ) : active === "Expenses" || active === "Harvest records" ? (
            <ExpenseHarvestPage
              key={searchNavigationVersion}
              searchTarget={searchTarget}
              onClearSearchTarget={clearSearchTarget}
              active={active}
              farms={farms}
              selectedFarm={selectedFarm}
              setSelectedFarm={setSelectedFarm}
              onNavigate={setActive}
              notify={notify}
            />
          ) : active === "Calendar" ? (
            <CalendarPage notify={notify} />
          ) : active === "Notifications" ? (
            <NotificationsPage
              key={searchNavigationVersion}
              searchTarget={searchTarget}
              onClearSearchTarget={clearSearchTarget}
              unreadCount={notificationUnreadCount}
              onNotificationsChanged={refreshNotificationSummary}
              notify={notify}
            />
          ) : active === "My Profile" ? (
            <ProfilePage onNavigate={setActive} />
          ) : active === "Settings" ? (
            <SettingsPage theme={theme} setTheme={setTheme} onLogout={handleLogout} />
          ) : (
            <WorkspacePage
              active={active}
              onNavigate={setActive}
              notify={notify}
              onAdd={() => setActive("Crop management")}
              selectedFarm={selectedFarm}
              isLive={isLiveConnected}
            />
          )}
          <footer className="app-footer">
            <span>© 2026 Infyro Farms</span>
            <span className="footer-status">
              <i /> Your farm, growing with you
            </span>
            <button onClick={() => notify("Help centre is coming soon")}>
              Help centre <ArrowUpRight size={13} />
            </button>
          </footer>
        </div>
      </main>
      <ToastViewport toast={toast} onDismiss={dismissToast} />
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={() => notify("Signed in to IFC Backend!")}
      />
    </div>
    <LogoutTransition phase={logoutPhase} />
    </>
  );
}
const workspaceData = {
  Farms: {
    eyebrow: "YOUR LAND, AT A GLANCE",
    title: "Your farms",
    description: "Every growing space, gathered in one place.",
    stats: [
      ["Total farms", "02", "registered spaces"],
      ["Total land", "8.4 ac", "across all farms"],
      ["Active fields", "04", "being cultivated"],
      ["This season", "Kharif", "current cycle"],
    ],
    rows: [
      [
        "Green Valley Farm",
        "Tambaram, Tamil Nadu",
        "5.6 acres",
        "4 fields",
        "Active",
      ],
      [
        "Sunrise Plot",
        "Vandalur, Tamil Nadu",
        "2.8 acres",
        "2 fields",
        "Active",
      ],
    ],
  },
  Fields: {
    eyebrow: "EVERY PATCH HAS POTENTIAL",
    title: "Field directory",
    description: "Understand your land and what is growing in it.",
    stats: [
      ["Total fields", "06", "across your farms"],
      ["Cultivated", "4.9 ac", "currently in use"],
      ["Available", "3.5 ac", "ready to plan"],
      ["Soil checks", "02", "recently recorded"],
    ],
    rows: [
      ["North Field", "Green Valley Farm", "1.2 acres", "Tomato", "Growing"],
      ["Paddy Field A", "Green Valley Farm", "2.5 acres", "Rice", "Growing"],
      [
        "Kitchen Garden",
        "Green Valley Farm",
        "0.4 acres",
        "Spinach",
        "Ready soon",
      ],
      ["East Field", "Sunrise Plot", "0.8 acres", "Chilli", "Growing"],
      ["West Patch", "Sunrise Plot", "1.7 acres", "—", "Available"],
    ],
  },
  "Crop management": {
    eyebrow: "FROM SEED TO HARVEST",
    title: "Crop management",
    description: "Keep every planting on track through the growing season.",
    stats: [
      ["Total plantings", "04", "this season"],
      ["Growing", "02", "actively developing"],
      ["Ready soon", "01", "harvest approaching"],
      ["Planned", "01", "awaiting a start"],
    ],
    rows: [
      ["Tomato", "Arka Rakshak", "North Field", "72%", "Growing"],
      ["Rice", "Ponni", "Paddy Field A", "48%", "Growing"],
      ["Spinach", "Palak Green", "Kitchen Garden", "94%", "Ready soon"],
      ["Chilli", "Guntur Sannam", "East Field", "35%", "Growing"],
    ],
  },
  Activities: {
    eyebrow: "THE WORK BEHIND THE GROWTH",
    title: "Farm activities",
    description: "A clear view of the work happening across your fields.",
    stats: [
      ["Logged this week", "12", "farm activities"],
      ["Completed", "09", "tasks checked off"],
      ["Upcoming", "03", "planned tasks"],
      ["On schedule", "92%", "weekly completion"],
    ],
    rows: [
      [
        "Morning irrigation",
        "North Field · Tomato",
        "Today, 8:30 AM",
        "Ravi Kumar",
        "Completed",
      ],
      [
        "Fertilizer application",
        "Paddy Field A · Rice",
        "Yesterday, 4:15 PM",
        "Ravi Kumar",
        "Completed",
      ],
      [
        "Inspect leaf health",
        "East Field · Chilli",
        "Oct 28, 9:00 AM",
        "Ravi Kumar",
        "Upcoming",
      ],
      [
        "Harvest preparation",
        "Kitchen Garden · Spinach",
        "Oct 30, 7:30 AM",
        "Ravi Kumar",
        "Upcoming",
      ],
      [
        "Weed control",
        "North Field · Tomato",
        "Oct 25, 10:00 AM",
        "Ravi Kumar",
        "Completed",
      ],
    ],
  },
  Expenses: {
    eyebrow: "SPEND WITH CLARITY",
    title: "Farm expenses",
    description: "Track the cost of caring for your farm and plan ahead.",
    stats: [
      ["This month", "₹8,450", "total recorded"],
      ["Last month", "₹9,225", "previous total"],
      ["Biggest category", "Fertilizer", "₹2,600 this month"],
      ["Budget used", "56%", "of ₹15,000 plan"],
    ],
    rows: [
      [
        "Organic fertilizer",
        "FERTILIZER",
        "Paddy Field A",
        "₹2,600",
        "Oct 24, 2026",
      ],
      [
        "Seeds & seedlings",
        "SEEDS_AND_SEEDLINGS",
        "North Field",
        "₹1,850",
        "Oct 20, 2026",
      ],
      [
        "Irrigation supplies",
        "IRRIGATION",
        "Green Valley Farm",
        "₹1,500",
        "Oct 17, 2026",
      ],
      ["Farm labour", "LABOUR", "Multiple fields", "₹1,400", "Oct 14, 2026"],
      [
        "Fuel & transport",
        "FUEL_AND_TRANSPORT",
        "Green Valley Farm",
        "₹1,100",
        "Oct 08, 2026",
      ],
    ],
  },
  "Harvest records": {
    eyebrow: "EVERY HARVEST TELLS A STORY",
    title: "Harvest records",
    description: "Capture your yield and learn from every growing cycle.",
    stats: [
      ["Harvest entries", "08", "records this season"],
      ["Total yield", "426 kg", "recorded to date"],
      ["Best yield", "Rice", "210 kg recorded"],
      ["Recent harvest", "24 Oct", "Spinach · 18 kg"],
    ],
    rows: [
      ["Spinach", "Kitchen Garden", "18 kg", "Oct 24, 2026", "Grade A"],
      ["Tomato", "North Field", "42 kg", "Oct 18, 2026", "Grade A"],
      ["Rice", "Paddy Field A", "210 kg", "Oct 12, 2026", "Grade A"],
      ["Chilli", "East Field", "26 kg", "Oct 06, 2026", "Grade B"],
      ["Tomato", "North Field", "38 kg", "Sep 28, 2026", "Grade A"],
    ],
  },

};
const pageMeta = {
  Farms: {
    icon: Tractor,
    cta: "Add farm",
    columns: ["FARM NAME", "LOCATION", "LAND AREA", "FIELDS", "STATUS"],
    labels: ["Farm name", "Location", "Land area (acres)"],
  },
  Fields: {
    icon: MapPinned,
    cta: "Add field",
    columns: ["FIELD NAME", "FARM", "AREA", "CURRENT CROP", "STATUS"],
    labels: ["Field name", "Farm name", "Area (acres)"],
  },
  "Crop management": {
    icon: Sprout,
    cta: "Add crop",
    columns: ["CROP", "VARIETY", "FIELD", "PROGRESS", "STATUS"],
    labels: ["Crop name", "Variety", "Field"],
  },
  Activities: {
    icon: ClipboardList,
    cta: "Log activity",
    columns: [
      "ACTIVITY",
      "FIELD / CROP",
      "DATE & TIME",
      "ASSIGNED TO",
      "STATUS",
    ],
    labels: ["Activity name", "Field or crop", "Date"],
  },
  Expenses: {
    icon: Wallet,
    cta: "Add expense",
    columns: ["DESCRIPTION", "CATEGORY", "FARM / FIELD", "AMOUNT", "DATE"],
    labels: ["Expense description", "Category", "Amount (₹)"],
    categories: Object.values(ExpenseCategory),
  },
  "Harvest records": {
    icon: PackageCheck,
    cta: "Record harvest",
    columns: ["CROP", "FIELD", "QUANTITY", "UNIT", "HARVEST DATE"],
    labels: ["Crop name", "Field", "Quantity harvested", "Unit"],
    units: Object.values(HarvestUnit),
  },

};
function WorkspacePage({ active, onNavigate, notify, onAdd }) {
  const data = workspaceData[active] || workspaceData.Farms;
  const meta = pageMeta[active] || pageMeta.Farms;
  const Icon = meta.icon;
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [layout, setLayout] = useState("table");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [formValues, setFormValues] = useState({});
  const [editingRow, setEditingRow] = useState(null);
  const [items, setItems] = useState(data.rows);
  const [readAll, setReadAll] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const filtered = items.filter(
    (row) =>
      row.join(" ").toLowerCase().includes(query.toLowerCase()) &&
      (filter === "All" ||
        row[row.length - 1] === filter ||
        row.some((cell) => cell.toLowerCase() === filter.toLowerCase())),
  );
  function submit(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    const row =
      active === "Farms"
        ? [
            draft.trim(),
            formValues[1] || "Tambaram, Tamil Nadu",
            formValues[2] || "—",
            formValues[3] || "0",
            formValues[4] || "New",
          ]
        : active === "Fields"
          ? [
              draft.trim(),
              formValues[1] || "Green Valley Farm",
              formValues[2] || "—",
              formValues[3] || "—",
              formValues[4] || "Available",
            ]
          : active === "Crop management"
            ? [
                draft.trim(),
                formValues[1] || "Local variety",
                formValues[2] || "Unassigned field",
                formValues[3] || "0%",
                formValues[4] || "Planned",
              ]
            : active === "Activities"
              ? [
                  draft.trim(),
                  formValues[1] || "Unassigned field",
                  formValues[2] || "Today",
                  formValues[3] || "Ravi Kumar",
                  formValues[4] || "Planned",
                ]
              : active === "Expenses"
                ? [
                    draft.trim(),
                    formValues[1] || "OTHER",
                    formValues[2] || "Green Valley Farm",
                    formValues[3] || "₹0",
                    formValues[4] || "Today",
                  ]
                : active === "Harvest records"
                  ? [
                      draft.trim(),
                      formValues[1] || "Unassigned field",
                      formValues[2] || "0 kg",
                      formValues[3] || "Today",
                      formValues[4] || "Pending",
                    ]
                  : [
                      draft.trim(),
                      formValues[1] || "Today",
                      formValues[2] || "Green Valley Farm",
                      formValues[3] || "Ravi Kumar",
                      formValues[4] || "Planned",
                    ];
    if (editingRow) {
      setItems(items.map((item) => (item === editingRow ? row : item)));
      notify("Demo record updated");
    } else {
      setItems([row, ...items]);
      notify("Added to your demo workspace");
    }
    setDraft("");
    setFormValues({});
    setEditingRow(null);
    setDialogOpen(false);
  }
  function primaryAction() {
    if (active === "Notifications") {
      setReadAll(true);
      notify("All notifications marked as read");
      return;
    }
    if (active === "Settings") {
      notify("Your demo preferences are saved");
      return;
    }
    setDraft("");
    setFormValues({});
    setEditingRow(null);
    setDialogOpen(true);
  }
  const statusOptions = [
    ...new Set(data.rows.map((row) => row[row.length - 1])),
  ].filter((v) =>
    [
      "Growing",
      "Ready soon",
      "Planned",
      "Completed",
      "Upcoming",
      "Unread",
      "Read",
      "Active",
      "Available",
      "Grade A",
      "Grade B",
      "Important",
    ].includes(v),
  );
  return (
    <section className="workspace-page">
      <div className="page-eyebrow">
        <span className="eyebrow-pip" />
        {data.eyebrow}
      </div>
      <div className="workspace-title-row">
        <div className="workspace-title-icon">
          <Icon size={23} />
        </div>
        <div className="workspace-title-copy">
          <h1>{data.title}</h1>
          <p>{data.description}</p>
        </div>
        <div className="workspace-title-actions">
          <button
            className="button-secondary desktop-secondary"
            onClick={() => notify("Your demo report is ready to explore")}
          >
            <ArrowDownRight size={15} /> Export report
          </button>
          <button className="button-primary" onClick={primaryAction}>
            {active === "Notifications" ? (
              <Check size={16} />
            ) : active === "Settings" ? (
              <Check size={16} />
            ) : (
              <Plus size={16} />
            )}{" "}
            {meta.cta}
          </button>
        </div>
      </div>
      <div className="workspace-stats">
        {data.stats.map((stat, i) => (
          <article className="workspace-stat surface-card" key={stat[0]}>
            <div className="workspace-stat-label">
              {stat[0]}
              <span className={"workspace-stat-icon ws-tone-" + i}>
                <Icon size={15} />
              </span>
            </div>
            <strong>{stat[1]}</strong>
            <small>{stat[2]}</small>
            <span className="workspace-stat-accent" />
          </article>
        ))}
      </div>
        <div className="workspace-data-card surface-card">
          <div className="workspace-data-heading">
            <div>
              <h2>
                {active === "Notifications"
                  ? "All updates"
                  : active === "Activities"
                    ? "Activity log"
                    : active === "Expenses"
                      ? "Expense ledger"
                      : active === "Harvest records"
                        ? "Harvest history"
                        : active === "Calendar"
                          ? "Upcoming events"
                          : "All " + active.toLowerCase()}
              </h2>
              <p>Explore, search, and manage your farm information.</p>
            </div>
            <div className="view-toggle">
              <button
                className={layout === "table" ? "selected" : ""}
                onClick={() => setLayout("table")}
                aria-label="Table view"
              >
                <ClipboardList size={15} />
              </button>
              <button
                className={layout === "cards" ? "selected" : ""}
                onClick={() => setLayout("cards")}
                aria-label="Card view"
              >
                <LayoutDashboard size={15} />
              </button>
            </div>
          </div>
          <div className="workspace-toolbar">
            <label className="table-search">
              <Search size={15} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={"Search " + active.toLowerCase() + "..."}
              />
              {query && (
                <button aria-label="Clear search" onClick={() => setQuery("")}>
                  <X size={14} />
                </button>
              )}
            </label>
            <label className="workspace-filter">
              <SlidersHorizontal size={15} />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="All">All statuses</option>
                {statusOptions.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <ChevronDown size={13} />
            </label>
            <span className="result-count">{filtered.length} records</span>
          </div>
          {layout === "table" ? (
            <div className="workspace-table-wrap">
              <table className="workspace-table">
                <thead>
                  <tr>
                    {meta.columns.map((c) => (
                      <th key={c}>{c}</th>
                    ))}
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row, i) => (
                    <tr key={row[0] + i}>
                      {row.map((cell, j) => (
                        <td key={j}>
                          {j === row.length - 1 ? (
                            <span className={"status-pill " + statusTone(cell)}>
                              <i />
                              {active === "Notifications" && readAll
                                ? "Read"
                                : cell}
                            </span>
                          ) : j === 0 ? (
                            <strong className="workspace-cell-title">
                              {cell}
                            </strong>
                          ) : (
                            <span
                              className={
                                cell.startsWith("₹") ? "money-cell" : ""
                              }
                            >
                              {cell}
                            </span>
                          )}
                        </td>
                      ))}
                      <td>
                        <button
                          className="row-action"
                          aria-label={"More actions for " + row[0]}
                          onClick={() => setSelectedRecord(row)}
                        >
                          <MoreHorizontal size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="empty-state">
                  <Search size={23} />
                  <strong>No matching records</strong>
                  <span>Try changing your search or status filter.</span>
                  <button
                    className="button-secondary"
                    onClick={() => {
                      setQuery("");
                      setFilter("All");
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="workspace-record-grid">
              {filtered.map((row, i) => (
                <article className="workspace-record-card" key={row[0] + i}>
                  <div className="record-card-icon">
                    <Icon size={19} />
                  </div>
                  <span className="record-card-kicker">
                    {active === "Expenses"
                      ? "EXPENSE ENTRY"
                      : active === "Harvest records"
                        ? "HARVEST RECORD"
                        : active === "Notifications"
                          ? "FARM UPDATE"
                          : active === "Calendar"
                            ? "SCHEDULED EVENT"
                            : "FARM RECORD"}
                  </span>
                  <h3>{row[0]}</h3>
                  <p>{row.slice(1, 3).join(" · ")}</p>
                  <div className="record-card-bottom">
                    <span
                      className={
                        "status-pill " + statusTone(row[row.length - 1])
                      }
                    >
                      <i />
                      {row[row.length - 1]}
                    </span>
                    <button
                      className="row-action"
                      onClick={() => setSelectedRecord(row)}
                      aria-label="Open record details"
                    >
                      <Eye size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="workspace-data-footer">
            <span>
              Showing <strong>{filtered.length}</strong> of{" "}
              <strong>{items.length}</strong> records
            </span>
            <span>Demo workspace · Sample data</span>
          </div>
        </div>
      {selectedRecord && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelectedRecord(null);
          }}
        >
          <section
            className="dialog-card record-detail-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-detail-title"
          >
            <div className="dialog-heading">
              <div>
                <span className="section-kicker">
                  {active.toUpperCase()} · RECORD DETAIL
                </span>
                <h2 id="record-detail-title">{selectedRecord[0]}</h2>
                <p>
                  Review the information currently available in this demo
                  workspace.
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Close details"
                onClick={() => setSelectedRecord(null)}
              >
                <X size={19} />
              </button>
            </div>
            <div className="record-detail-grid">
              {meta.columns.map((label, index) => (
                <div className="record-detail-field" key={label}>
                  <span>{label}</span>
                  <strong>
                    {active === "Notifications" && index === 4 && readAll
                      ? "Read"
                      : selectedRecord[index] || "—"}
                  </strong>
                </div>
              ))}
            </div>
            <div className="dialog-note">
              <Sprout size={17} />
              <span>Sample data only — changes are not sent to a backend.</span>
            </div>
            <div className="dialog-actions">
              <button
                className="button-secondary"
                onClick={() => setSelectedRecord(null)}
              >
                Close details
              </button>
              <button
                className="button-primary"
                onClick={() => {
                  setEditingRow(selectedRecord);
                  setFormValues(
                    Object.fromEntries(
                      selectedRecord
                        .slice(1)
                        .map((value, index) => [index + 1, value]),
                    ),
                  );
                  setDraft(selectedRecord[0]);
                  setSelectedRecord(null);
                  setDialogOpen(true);
                }}
              >
                Edit record <ArrowRight size={15} />
              </button>
            </div>
          </section>
        </div>
      )}
      {dialogOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDialogOpen(false);
          }}
        >
          <form className="dialog-card" onSubmit={submit}>
            <div className="dialog-heading">
              <div>
                <span className="section-kicker">FARM WORKSPACE</span>
                <h2>{editingRow ? "Edit record" : meta.cta}</h2>
                <p>
                  {editingRow
                    ? "Update the details for this demo record."
                    : "Add a new entry to this demo screen."}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Close dialog"
                onClick={() => setDialogOpen(false)}
              >
                <X size={19} />
              </button>
            </div>
            <label className="form-label">
              {meta.labels[0] || "Name"}
              <input
                autoFocus
                required
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  "Enter " + (meta.labels[0] || "name").toLowerCase()
                }
              />
            </label>
            {meta.labels.slice(1).map((label, index) => (
              <label className="form-label" key={label}>
                {label}
                {label === "Category" && meta.categories ? (
                  <select
                    className="form-select"
                    value={formValues[index + 1] ?? meta.categories[0]}
                    onChange={(e) =>
                      setFormValues({
                        ...formValues,
                        [index + 1]: e.target.value,
                      })
                    }
                  >
                    {meta.categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                ) : label === "Unit" && meta.units ? (
                  <select
                    className="form-select"
                    value={formValues[index + 1] ?? meta.units[0]}
                    onChange={(e) =>
                      setFormValues({
                        ...formValues,
                        [index + 1]: e.target.value,
                      })
                    }
                  >
                    {meta.units.map((unit) => (
                      <option key={unit} value={unit}>
                        {unit}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={formValues[index + 1] ?? ""}
                    onChange={(e) =>
                      setFormValues({
                        ...formValues,
                        [index + 1]: e.target.value,
                      })
                    }
                    placeholder={"Enter " + label.toLowerCase()}
                  />
                )}
              </label>
            ))}
            <div className="dialog-note">
              <Sprout size={17} />
              <span>
                This entry is stored only in the current browser session.
              </span>
            </div>
            <div className="dialog-actions">
              <button
                type="button"
                className="button-secondary"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="button-primary">
                <Plus size={16} />
                Create entry
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
function statusTone(status) {
  const s = status.toLowerCase();
  if (["active", "growing", "completed", "read", "grade a"].includes(s))
    return "status-growing";
  if (["ready soon", "important", "unread", "upcoming"].includes(s))
    return "status-ready";
  if (["planned", "available", "pending", "new"].includes(s))
    return "status-planned";
  return "status-planned";
}
export default App;
