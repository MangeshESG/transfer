import PitchkraftHeader from "./PitchkraftHeader";

export default function TransferPageLayout({
  children,
  pageClassName = "transfer-page",
}) {
  return (
    <div className={pageClassName}>
      <div className="transfer-page__content">
        <PitchkraftHeader />
        {children}
      </div>
    </div>
  );
}
