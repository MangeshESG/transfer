import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { downloadByCode } from "../api";
import TransferPageLayout from "../components/TransferPageLayout";
import {
  DownloadIcon,
  FileUploadIcon,
  KeyIcon,
  SparkleIcon,
} from "../components/TransferIcons";
import "./TransferTheme.css";

export default function Download() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [status, setStatus] = useState("preparing");
  const [fileName, setFileName] = useState("");
  const [manualUrl, setManualUrl] = useState("");
  const isValidCode = /^\d{6}$/.test(code || "");

  useEffect(() => {
    if (!isValidCode) {
      return;
    }

    let isActive = true;

    const beginDownload = async () => {
      try {
        setStatus("preparing");
        setError("");
        setFileName("");
        setManualUrl("");

        const result = await downloadByCode(code);
        if (!isActive) {
          window.URL.revokeObjectURL(result.downloadUrl);
          return;
        }

        setFileName(result.fileName);
        setManualUrl(result.downloadUrl);

        const link = document.createElement("a");
        link.href = result.downloadUrl;
        link.download = result.fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();

        setStatus("ready");
      } catch (err) {
        if (!isActive) {
          return;
        }

        setError(err.error || "Unable to download this file.");
        setStatus("error");
      }
    };

    beginDownload();

    return () => {
      isActive = false;
    };
  }, [code, isValidCode]);

  useEffect(() => {
    return () => {
      if (manualUrl) {
        window.URL.revokeObjectURL(manualUrl);
      }
    };
  }, [manualUrl]);

  if (!isValidCode || error) {
    const message = !isValidCode ? "Invalid access code" : error;

    return (
      <TransferPageLayout pageClassName="download-page">
        <div className="transfer-shell">
          <section className="transfer-hero">
            <div className="transfer-badge">
              <SparkleIcon size={18} />
              <span>Download Error</span>
            </div>

            <h1 className="transfer-title">
              This transfer <strong>isn&apos;t available</strong>
            </h1>

            <p className="transfer-subtitle">
              The code may be invalid, expired, or the file was already removed.
            </p>
          </section>

          <section className="transfer-panel transfer-panel--compact">
            <div className="transfer-panel__header">
              <div className="transfer-panel__header-main">
                <div className="transfer-panel__icon">
                  <KeyIcon size={24} />
                </div>

                <div>
                  <h2 className="transfer-panel__eyebrow">Transfer Unavailable</h2>
                  <p className="transfer-panel__meta">{message}</p>
                </div>
              </div>

              <div className="transfer-panel__dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            </div>

            <div className="transfer-panel__body">
              <div className="transfer-status">
                <div className="transfer-status__card">
                  <p className="transfer-status__kicker">Need another try?</p>
                  <h2 className="transfer-status__title">Use a fresh code</h2>
                  <p className="transfer-status__text">
                    Ask the sender for a new access code or start a brand-new
                    transfer from the upload screen.
                  </p>
                </div>

                <div className="transfer-status__actions">
                  <button
                    className="transfer-primary"
                    onClick={() => navigate("/access")}
                  >
                    <KeyIcon size={20} />
                    <span>Try Another Code</span>
                  </button>

                  <button
                    className="transfer-secondary"
                    onClick={() => navigate("/")}
                  >
                    <FileUploadIcon size={20} />
                    <span>Back to Upload</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </TransferPageLayout>
    );
  }

  return (
    <TransferPageLayout pageClassName="download-page">
      <div className="transfer-shell">
        <section className="transfer-hero">
          <div className="transfer-badge">
            <SparkleIcon size={18} />
            <span>Secure Download</span>
          </div>

          <h1 className="transfer-title">
            Preparing your <strong>download</strong>
          </h1>

          <p className="transfer-subtitle">
            We&apos;re fetching the file behind your secure code and starting the
            download automatically.
          </p>
        </section>

        <section className="transfer-panel transfer-panel--compact">
          <div className="transfer-panel__header">
            <div className="transfer-panel__header-main">
              <div className="transfer-panel__icon">
                <DownloadIcon size={24} />
              </div>

              <div>
                <h2 className="transfer-panel__eyebrow">Download Queue</h2>
                <p className="transfer-panel__meta">Code {code}</p>
              </div>
            </div>

            <div className="transfer-panel__dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          </div>

          <div className="transfer-panel__body">
            <div className="transfer-status">
              <div className="transfer-status__card">
                <p className="transfer-status__kicker">
                  {status === "ready" ? "Download started" : "One moment"}
                </p>
                <h2 className="transfer-status__title">
                  {status === "ready"
                    ? "Your file should be downloading now"
                    : "Preparing a secure file stream"}
                </h2>
                <p className="transfer-status__text">
                  {status === "ready"
                    ? "If your browser blocked the automatic download, use the manual button below."
                    : "This usually takes just a moment while the transfer is verified."}
                </p>
              </div>

              <div className="transfer-status__actions">
                {manualUrl && (
                  <a
                    className="transfer-primary"
                    href={manualUrl}
                    download={fileName}
                  >
                    <DownloadIcon size={20} />
                    <span>Download Manually</span>
                  </a>
                )}

                <button
                  className="transfer-secondary"
                  onClick={() => navigate("/access")}
                >
                  <KeyIcon size={20} />
                  <span>Use Another Code</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </TransferPageLayout>
  );
}
