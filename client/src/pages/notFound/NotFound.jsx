import React from "react";
import { useNavigate } from "react-router-dom";
import Button from "../../components/atoms/buttons/Button";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <main
      style={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "40px 20px",
        color: "#fff",
        gap: "14px",
      }}
    >
      <h1 style={{ fontSize: "64px", color: "var(--red)" }}>404</h1>
      <h2>Page Not Found</h2>
      <p style={{ color: "#99A1AF", maxWidth: "420px" }}>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Button text="Back to Home" clickHandler={() => navigate("/")} />
    </main>
  );
};

export default NotFound;
