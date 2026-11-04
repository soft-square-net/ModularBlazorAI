import React, { ReactNode } from 'react';

export const AuthLayout: React.FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <div className="shell-auth">
      <div className="card">{children}</div>
    </div>
  );
};
