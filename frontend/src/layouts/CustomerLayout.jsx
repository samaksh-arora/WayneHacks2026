import { Outlet } from "react-router-dom";
import Navbar from "../components/shared/Navbar";

export default function CustomerLayout() {
  return (
    <div style={{ background: "#0a0a0a", minHeight: "100dvh", color: "#f0f0f0" }}>
      <Navbar />
      <Outlet />
    </div>
  );
}
