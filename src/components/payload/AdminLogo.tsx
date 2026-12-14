import React from "react";

export const AdminLogo: React.FC = () => {
  return (
    <div className="nsp-admin-logo">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/logo.svg"
        alt="NSproduce"
        className="nsp-admin-logo__img"
      />
      <span className="nsp-admin-logo__badge">ADMIN</span>
    </div>
  );
};

export default AdminLogo;
