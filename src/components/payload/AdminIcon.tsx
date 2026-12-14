import React from "react";

export const AdminIcon: React.FC = () => {
  return (
    <span className="nsp-admin-icon">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/admin-favicon.png"
        alt="NSproduce Admin"
        className="nsp-admin-icon__img"
      />
    </span>
  );
};

export default AdminIcon;
