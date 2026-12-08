import React, { useEffect, useState } from "react";
import ReactPlayer from "react-player";
import Modal from "../Modal/Modal";
import { getTailers } from "../../../api/movies";
import fallbackTrailers from "../../../data/trailers.json";
import style from "./TrailerModal.module.scss";

const TrailerModal = ({ isOpen, onClose, movieId, movieTitle, trailerUrl }) => {
  const [src, setSrc] = useState(trailerUrl || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (trailerUrl) {
      setSrc(trailerUrl);
      return;
    }

    if (!movieId) {
      setSrc(fallbackTrailers[0]?.src || "");
      return;
    }

    let cancelled = false;
    setLoading(true);

    getTailers(movieId)
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data) ? res.data : [];
        const found = list[0]?.url || list[0]?.src;
        setSrc(found || fallbackTrailers[0]?.src || "");
      })
      .catch(() => {
        if (!cancelled) {
          setSrc(fallbackTrailers[0]?.src || "");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, movieId, trailerUrl]);

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className={style.wrapper}>
        <h3 className={style.title}>
          {movieTitle ? `${movieTitle} — Official Trailer` : "Movie Trailer"}
        </h3>
        <div className={style.playerBox}>
          {loading ? (
            <p className={style.loading}>Loading trailer...</p>
          ) : src ? (
            <ReactPlayer
              src={src}
              controls
              playing
              width="100%"
              height="100%"
            />
          ) : (
            <p className={style.loading}>Trailer unavailable.</p>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default TrailerModal;
