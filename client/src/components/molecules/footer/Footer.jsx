import React from "react";
import style from "./Footer.module.scss";
import logo from "../../../assets/logo.png";
import appStore from "../../../assets/appStore.png";
import playStore from "../../../assets/googlePlay.png";
import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();

  const goTo = (path) => {
    navigate(path);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className={style.footer}>
      {/* Top Row */}
      <div className={style.top}>
        <div className={style.column1}>
          <div
            className={style["footer-logo"]}
            onClick={() => goTo("/")}
            style={{ cursor: "pointer" }}
          >
            <img src={logo} alt="BookShow logo" />
          </div>
          <p>
            Your ultimate destination for booking movie tickets online.
            Experience the magic of cinema with seamless booking, exclusive
            deals, and the latest blockbusters at your fingertips.
          </p>
          <div className={style["app-install"]}>
            <img src={playStore} alt="Google Play" />
            <img src={appStore} alt="App Store" />
          </div>
        </div>
        <div className={style.column2}>
          <h3>Explore</h3>

          <div>
            <a onClick={() => goTo("/")}>Home</a>
            <a onClick={() => goTo("/movies")}>Movies</a>
            <a onClick={() => goTo("/theaters")}>Theaters</a>
            <a onClick={() => goTo("/movies?sort=newest")}>New Releases</a>
            <a onClick={() => goTo("/search")}>Search</a>
          </div>
        </div>
        <div className={style.column2}>
          <h3>Get in touch</h3>

          <div>
            <a href="tel:+1-212-456-7890">+1-212-456-7890</a>
            <a href="mailto:contact@bookshow.com">contact@bookshow.com</a>
          </div>
        </div>
      </div>
      <hr />
      {/* Bottom Row */}
      <div className={style.subFooter}>
        Copyright 2026 © BookShow. All Rights Reserved.
      </div>
    </footer>
  );
};

export default Footer;
