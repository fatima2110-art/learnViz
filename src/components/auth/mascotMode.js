import { createContext, useContext } from 'react';

// Lets a deeply-nested password field tell the auth-page mascot to cover/peek
// its eyes. Defaults to a no-op so the signup forms still work when rendered
// standalone (e.g. /signup/institute) outside any mascot provider.
export const MascotModeContext = createContext(() => {});

export const useMascotMode = () => useContext(MascotModeContext);

export default MascotModeContext;
