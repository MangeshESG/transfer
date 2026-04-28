import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { uploadFile } from "../api";
import {
  CheckIcon,
  ClockIcon,
  CopyIcon,
  FileUploadIcon,
  FlashIcon,
  KeyIcon,
  LinkIcon,
  LockIcon,
  ShieldIcon,
  SparkleIcon,
} from "../components/TransferIcons";
import TransferPageLayout from "../components/TransferPageLayout";
import "./TransferTheme.css";

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;
const DEFAULT_EXPIRY_MINUTES = 1440;
const EXPIRY_OPTIONS = [
  { value: 10, label: "10 minutes" },
  { value: 60, label: "1 hour" },
  { value: 360, label: "6 hours" },
  { value: 720, label: "12 hours" },
  { value: 1440, label: "24 hours" },
];

function formatFileSize(size) {
  if (!size) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const unitIndex = Math.min(
    Math.floor(Math.log(size) / Math.log(1024)),
    units.length - 1
  );
  const value = size / 1024 ** unitIndex;

  return `${value >= 10 || unitIndex === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unitIndex]}`;
}

export default function Upload() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [expiry, setExpiry] = useState(DEFAULT_EXPIRY_MINUTES);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [popup, setPopup] = useState({
    open: false,
    title: "",
    message: "",
  });

  const selectedExpiryLabel =
    EXPIRY_OPTIONS.find((option) => option.value === expiry)?.label ||
    `${expiry} minutes`;

  const showPopup = (title, message) => {
    setPopup({ open: true, title, message });
  };

  const updateFile = (nextFile) => {
    if (!nextFile) {
      return;
    }

    setFile(nextFile);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    updateFile(event.dataTransfer.files?.[0] || null);
  };

  const handleUpload = async () => {
    if (!file) {
      return showPopup("No file selected", "Please choose a file.");
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return showPopup("File too large", "Max file size is 50MB.");
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("expiryMinutes", expiry);

      const res = await uploadFile(formData);
      setCode(res.code);
    } catch (err) {
      const message =
        err.error || err.response?.data?.error || "Upload failed. Please try again.";
      showPopup("Upload failed", message);
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    navigator.clipboard
      .writeText(code)
      .then(() => {
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 1500);
      })
      .catch(() => {
        showPopup("Copy failed", "Please copy manually.");
      });
  };

  const directLink = code ? `${window.location.origin}/d/${code}` : "";

  const copyLink = () => {
    navigator.clipboard
      .writeText(directLink)
      .then(() => {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1500);
      })
      .catch(() => {
        showPopup("Copy failed", "Please copy manually.");
      });
  };

  return (
    <TransferPageLayout>
      <div className="transfer-shell">
        <section className="transfer-hero">
          <div className="transfer-badge">
            <SparkleIcon size={18} />
            <span>Transfer Box</span>
          </div>

          <h1 className="transfer-title">
            Send files, <strong>privately &amp; fast</strong>
          </h1>

          <p className="transfer-subtitle">
            Upload once, share a secure code or direct link, and let every
            transfer auto-expire after 24 hours by default.
          </p>
        </section>

        <section className="transfer-panel">
          <div className="transfer-panel__header">
            <div className="transfer-panel__header-main">
              <div className="transfer-panel__icon">
                <FileUploadIcon size={24} />
              </div>

              <div>
                <h2 className="transfer-panel__eyebrow">Transfer Box</h2>
                <p className="transfer-panel__meta">Fast, private file handoff</p>
              </div>
            </div>

            <div className="transfer-panel__dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </div>

          <div className="transfer-panel__body">
            <label
              className={[
                "transfer-dropzone",
                file ? "is-selected" : "",
                isDragging ? "is-dragging" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              onDragOver={(event) => {
                event.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
            >
              <input
                type="file"
                hidden
                onChange={(event) => updateFile(event.target.files?.[0] || null)}
              />

              <div className="transfer-dropzone__icon">
                <FileUploadIcon size={30} />
              </div>

              <h3 className="transfer-dropzone__title">
                {file ? file.name : "Drop your file here"}
              </h3>

              <p className="transfer-dropzone__text">
                {file ? (
                  <>
                    <strong>{formatFileSize(file.size)}</strong> ready to upload
                  </>
                ) : (
                  <>
                    or <strong>browse from device</strong> · max 50MB
                  </>
                )}
              </p>
            </label>

            <div className="transfer-form-row">
              <div>
                <label className="transfer-field-label" htmlFor="expiry">
                  <ClockIcon size={18} />
                  <span>Expires in</span>
                </label>

                <select
                  id="expiry"
                  className="transfer-select"
                  value={expiry}
                  onChange={(event) => setExpiry(Number(event.target.value))}
                >
                  {EXPIRY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>

                <p className="transfer-field-hint">
                  Default expiry is set to 24 hours.
                </p>
              </div>

              <button
                className="transfer-primary"
                onClick={handleUpload}
                disabled={loading}
              >
                <FileUploadIcon size={20} />
                <span>{loading ? "Uploading..." : "Upload & Get Link"}</span>
              </button>
            </div>

            {code && (
              <div className="transfer-result">
                <div className="transfer-result__header">
                  <div>
                    <h3 className="transfer-result__heading">
                      Transfer ready to share
                    </h3>
                    <p className="transfer-result__hint">
                      Send the code for quick access or copy the direct link.
                    </p>
                  </div>

                  <div className="transfer-result__pill">{selectedExpiryLabel}</div>
                </div>

                <div className="transfer-result__stack">
                  <div className="transfer-result__block">
                    <div className="transfer-result__label">
                      <KeyIcon size={16} />
                      <span>Access code</span>
                    </div>

                    <div className="transfer-result__row">
                      <div className="transfer-result__value transfer-code">
                        {code}
                      </div>

                      <button className="transfer-inline-btn" onClick={copyCode}>
                        {copiedCode ? <CheckIcon size={18} /> : <CopyIcon size={18} />}
                        <span>{copiedCode ? "Copied" : "Copy code"}</span>
                      </button>
                    </div>
                  </div>

                  <div className="transfer-result__block">
                    <div className="transfer-result__label">
                      <LinkIcon size={16} />
                      <span>Direct link</span>
                    </div>

                    <div className="transfer-result__row">
                      <div className="transfer-result__value">{directLink}</div>

                      <button className="transfer-inline-btn" onClick={copyLink}>
                        {copiedLink ? <CheckIcon size={18} /> : <CopyIcon size={18} />}
                        <span>{copiedLink ? "Copied" : "Copy link"}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="transfer-form-row">
              <button
                className="transfer-secondary"
                onClick={() => navigate("/access")}
              >
                <KeyIcon size={20} />
                <span>Access a Shared File</span>
              </button>
            </div>
          </div>
        </section>

        <section className="transfer-features">
          <article className="transfer-feature">
            <div className="transfer-feature__icon">
              <ShieldIcon size={24} />
            </div>
            <h3>End-to-end secure</h3>
            <p>Your transfer stays private and easy to share.</p>
          </article>

          <article className="transfer-feature">
            <div className="transfer-feature__icon">
              <LockIcon size={24} />
            </div>
            <h3>Auto-expiring</h3>
            <p>24 hours is the default, with shorter options when needed.</p>
          </article>

          <article className="transfer-feature">
            <div className="transfer-feature__icon">
              <FlashIcon size={24} />
            </div>
            <h3>Fast handoff</h3>
            <p>Upload once and share by code or link in seconds.</p>
          </article>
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
