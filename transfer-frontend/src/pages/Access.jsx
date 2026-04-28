import { useState } from "react";
import { useNavigate } from "react-router-dom";
import TransferPageLayout from "../components/TransferPageLayout";
import { ClockIcon, KeyIcon, SparkleIcon } from "../components/TransferIcons";
import "./TransferTheme.css";

export default function Access() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const [popup, setPopup] = useState({
    open: false,
    title: "",
    message: "",
  });

  const showPopup = (title, message) => {
    setPopup({ open: true, title, message });
  };

  const handleDownload = () => {
    if (!/^\d{6}$/.test(code)) {
      return showPopup(
        "Invalid code",
        "Please enter a valid 6-digit access code."
      );
    }

    navigate(`/d/${code}`);
  };

  return (
    <TransferPageLayout>
      <div className="transfer-shell">
        <section className="transfer-hero">
          <div className="transfer-badge">
            <SparkleIcon size={18} />
            <span>Shared Access</span>
          </div>

          <h1 className="transfer-title">
            Open your <strong>secure transfer</strong>
          </h1>

          <p className="transfer-subtitle">
            Enter the 6-digit access code you received to start the download in
            the same polished flow.
          </p>
        </section>

        <section className="transfer-panel transfer-panel--compact">
          <div className="transfer-panel__header">
            <div className="transfer-panel__header-main">
              <div className="transfer-panel__icon">
                <KeyIcon size={24} />
              </div>

              <div>
                <h2 className="transfer-panel__eyebrow">Private Access</h2>
                <p className="transfer-panel__meta">6-digit secure retrieval</p>
              </div>
            </div>

            <div className="transfer-panel__dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </div>

          <div className="transfer-panel__body">
            <div className="transfer-form-row">
              <div>
                <label className="transfer-field-label" htmlFor="access-code">
                  <KeyIcon size={18} />
                  <span>Access code</span>
                </label>

                <input
                  id="access-code"
                  className="transfer-input"
                  placeholder="123456"
                  value={code}
                  maxLength={6}
                  inputMode="numeric"
                  onChange={(event) =>
                    setCode(event.target.value.replace(/\D/g, ""))
                  }
                />

                <p className="transfer-field-hint">
                  Transfers now default to a 24-hour expiry window unless a
                  shorter option was chosen.
                </p>
              </div>

              <button className="transfer-primary" onClick={handleDownload}>
                <KeyIcon size={20} />
                <span>Access & Download</span>
              </button>

              <button
                className="transfer-secondary"
                onClick={() => navigate("/")}
              >
                <ClockIcon size={20} />
                <span>Back to Upload</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {popup.open && (
        <div className="transfer-popup">
          <div className="transfer-popup__card">
            <h3>{popup.title}</h3>
            <p>{popup.message}</p>

            <button
              className="transfer-primary"
              onClick={() => setPopup({ ...popup, open: false })}
            >
              OK
            </button>
          </div>
        </div>
      )}
    </TransferPageLayout>
  );
}
