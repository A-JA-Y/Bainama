import "./admin.css";

export const metadata = {
  title: { default: "Admin", template: "%s | Bainama admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return <div className="a-root">{children}</div>;
}
