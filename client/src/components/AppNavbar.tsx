import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, LogOut, Home, User } from "lucide-react";

export default function AppNavbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === "/";

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/20 bg-(--color-prussian-blue) text-white">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link to="/" className="text-base font-semibold text-white">
          AreTheyReady
        </Link>

        <nav className="hidden items-center gap-6 underline underline-offset-4 md:flex">
          {isHome ? (
            <>
              <a href="#how-it-works" className="text-sm font-medium text-white/85 transition-colors hover:text-white">How it works</a>
              <a href="#features" className="text-sm font-medium text-white/85 transition-colors hover:text-white">Features</a>
            </>
          ) : (
            <>
              <Link to="/" className="inline-flex items-center gap-1 text-sm font-medium text-white/85 transition-colors hover:text-white">
                <Home className="size-4" /> Home
              </Link>
              <Link to="/dashboard" className="inline-flex items-center gap-1 text-sm font-medium text-white/85 transition-colors hover:text-white">
                <LayoutDashboard className="size-4" /> Dashboard
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <>
              <div className="hidden items-center gap-1 rounded-md border border-white/35 bg-white/12 px-2 py-1 text-xs text-white sm:inline-flex">
                <User className="size-3.5" /> {user.username}
              </div>
              {location.pathname !== "/dashboard" && (
                <Button size="sm" variant="outline" className="border-white/40 bg-white text-(--color-prussian-blue) hover:bg-white/90" asChild>
                  <Link to="/dashboard">Dashboard</Link>
                </Button>
              )}
              <Button size="sm" variant="outline" className="border-white/45 bg-transparent text-white hover:bg-white/12" onClick={handleLogout}>
                <LogOut className="size-4" /> Logout
              </Button>
            </>
          ) : (
            <>
              <Button size="sm" variant="ghost" className="text-white hover:bg-white/12" asChild>
                <Link to="/login">Sign in</Link>
              </Button>
              <Button size="sm" className="bg-white text-(--color-prussian-blue) hover:bg-white/90" asChild>
                <Link to="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}