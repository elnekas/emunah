import React from 'react';
import { AlertTriangle } from 'lucide-react';

const UserNotRegisteredError = () => {
  return (
    <div className="emunah-shell flex flex-col items-center justify-center px-4">
      <div className="relative z-[1] w-full max-w-md">
        <div className="text-center mb-10">
          <AlertTriangle className="w-6 h-6 mx-auto mb-4 text-muted-foreground" aria-hidden="true" />
          <h1 className="font-display text-3xl font-light text-foreground tracking-tight">Access Restricted</h1>
          <p className="text-sm text-muted-foreground mt-2">
            You are not registered to use this application. Please contact the app administrator to request access.
          </p>
        </div>
        <div className="emunah-surface p-8">
          <div className="p-4 emunah-surface-muted text-sm text-muted-foreground">
            <p>If you believe this is an error, you can:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>Verify you are logged in with the correct account</li>
              <li>Contact the app administrator for access</li>
              <li>Try logging out and back in again</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserNotRegisteredError;