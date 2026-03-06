import { useState, useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getCurrentUser } from "../lib/auth";

/**
 * Route guard that checks authentication via cookie-based session.
 * Renders child routes (<Outlet />) if authenticated, redirects to
 * the landing page otherwise.
 *
 * Used as a layout route in App.tsx to protect all authenticated-only pages.
 */
export default function ProtectedRoute() {
	const [status, setStatus] = useState<
		"loading" | "authenticated" | "unauthenticated"
	>("loading");

	useEffect(() => {
		let cancelled = false;
		getCurrentUser().then((user) => {
			if (!cancelled) {
				setStatus(user ? "authenticated" : "unauthenticated");
			}
		});
		return () => {
			cancelled = true;
		};
	}, []);

	if (status === "loading") return null;
	if (status === "unauthenticated") return <Navigate to="/" replace />;

	return <Outlet />;
}
