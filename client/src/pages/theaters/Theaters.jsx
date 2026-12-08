import React from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import Button from "../../components/atoms/buttons/Button";

const THEATERS = [
  {
    name: "BookShow IMAX Flagship",
    location: "Downtown Multiplex, Screen 1–4",
    features: ["IMAX Laser", "Dolby Atmos", "VIP Recliner Rows A–B"],
    timings: ["09:30 AM", "12:30 PM", "04:30 PM", "08:30 PM"],
  },
  {
    name: "BookShow Premiere Lounge",
    location: "City Center Mall, Level 3",
    features: ["4K Projection", "Gourmet Snacks", "Reserved Seating"],
    timings: ["09:30 AM", "12:30 PM", "04:30 PM", "08:30 PM"],
  },
  {
    name: "BookShow Metro Cinemas",
    location: "Westside Plaza, Screens 1–6",
    features: ["Dolby 7.1", "Wheelchair Accessible", "Standard & VIP Tiers"],
    timings: ["09:30 AM", "12:30 PM", "04:30 PM", "08:30 PM"],
  },
];

const Theaters = () => {
  const navigate = useNavigate();

  return (
    <main style={{ padding: "48px 100px 80px", color: "#fff" }}>
      <h1 style={{ fontSize: "32px", marginBottom: "8px" }}>Partner Theaters</h1>
      <p style={{ color: "#99A1AF", marginBottom: "32px" }}>
        Daily showtimes across all BookShow venues — Morning (09:30), Afternoon (12:30), Evening (04:30), and Night (08:30).
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          gap: "20px",
        }}
      >
        {THEATERS.map((theater) => (
          <article
            key={theater.name}
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "14px",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <h2 style={{ fontSize: "20px" }}>{theater.name}</h2>
            <p style={{ color: "#99A1AF", display: "flex", alignItems: "center", gap: "6px" }}>
              <Icon icon="mdi:map-marker-outline" /> {theater.location}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {theater.features.map((feat) => (
                <span
                  key={feat}
                  style={{
                    background: "rgba(218,35,67,0.15)",
                    border: "1px solid rgba(218,35,67,0.35)",
                    color: "#fff",
                    padding: "4px 10px",
                    borderRadius: "999px",
                    fontSize: "12px",
                  }}
                >
                  {feat}
                </span>
              ))}
            </div>
            <p style={{ color: "#d1d5db", fontSize: "13px" }}>
              Showtimes: {theater.timings.join(" • ")}
            </p>
            <Button
              text="Browse Movies"
              clickHandler={() => navigate("/movies")}
            />
          </article>
        ))}
      </div>
    </main>
  );
};

export default Theaters;
