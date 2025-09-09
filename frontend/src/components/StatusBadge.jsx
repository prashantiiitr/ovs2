export default function StatusBadge({ status }) {
  const map = {
    uploaded: "badge badge-uploaded",
    annotated: "badge badge-annotated",
    reported: "badge badge-reported",
  };
  return <span className={map[status] || "badge"}>{status?.toUpperCase()}</span>;
}
